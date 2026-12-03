import React, { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth, LAST_ACTIVITY_KEY, MAX_SESSION_INACTIVE_MS } from '../../contexts/AuthContext';
import { showToast } from '../../utils/alert';

// Batas idle 30 menit sebelum muncul konfirmasi lanjut sesi
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
// Masa tunggu respons pada popup konfirmasi (20 detik)
const WARNING_COUNTDOWN_SECONDS = 20;
// Throttle penulisan timestamp aktivitas ke localStorage
const ACTIVITY_STORAGE_THROTTLE_MS = 10 * 1000;

export const SessionTimeoutWatcher: React.FC = () => {
  const { user, token, logout, refreshSession, recordActivity } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const lastActivityRef = useRef<number>(Date.now());
  const lastStorageSyncRef = useRef<number>(Date.now());
  const isWarningOpenRef = useRef<boolean>(false);

  useEffect(() => {
    if (!user || !token) {
      isWarningOpenRef.current = false;
      return;
    }

    const storedTs = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || 0);
    if (storedTs > 0) {
      if (Date.now() - storedTs >= MAX_SESSION_INACTIVE_MS) {
        logout();
        if (location.pathname !== '/login') {
          navigate('/login', { replace: true });
        }
        Swal.fire({
          title: 'Sesi Kedaluwarsa',
          text: 'Anda tidak melakukan aktivitas login selama 1 hari (24 jam). Silakan masuk kembali.',
          icon: 'info',
          iconColor: '#f59e0b',
          confirmButtonText: 'Mengerti',
          buttonsStyling: false,
          customClass: {
            popup: 'rounded-2xl border border-slate-200 shadow-2xl p-6 font-sans bg-white',
            title: 'text-lg font-black text-slate-800 tracking-tight',
            htmlContainer: 'text-xs text-slate-600 leading-relaxed mt-2',
            confirmButton:
              'px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer transition-all',
          },
        });
        return;
      }
      lastActivityRef.current = Math.max(lastActivityRef.current, storedTs);
    } else {
      lastActivityRef.current = Date.now();
      recordActivity();
    }

    const handleUserActivity = () => {
      // Jangan reset otomatis ketika dialog peringatan idle sedang terbuka
      if (isWarningOpenRef.current) return;

      const now = Date.now();
      lastActivityRef.current = now;

      if (now - lastStorageSyncRef.current >= ACTIVITY_STORAGE_THROTTLE_MS) {
        lastStorageSyncRef.current = now;
        recordActivity();
      }
    };

    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === LAST_ACTIVITY_KEY) {
        if (!e.newValue) {
          // Tab lain melakukan logout
          logout();
          if (location.pathname !== '/login') {
            navigate('/login', { replace: true });
          }
          return;
        }
        const synced = Number(e.newValue);
        if (!Number.isNaN(synced) && synced > lastActivityRef.current) {
          lastActivityRef.current = synced;
        }
      }
    };

    const showIdleWarningModal = async () => {
      if (isWarningOpenRef.current) return;
      isWarningOpenRef.current = true;

      let countdownInterval: ReturnType<typeof setInterval> | null = null;

      const result = await Swal.fire({
        title: 'Sesi Anda Akan Berakhir',
        html: `
          <div class="text-xs text-slate-600 space-y-2">
            <p>Anda tidak melakukan aktivitas selama <b>30 menit</b>. Apakah Anda ingin melanjutkan sesi?</p>
            <p class="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl py-2 px-3 inline-block">
              Keluar otomatis dalam <span id="slipz-idle-countdown" class="font-mono text-sm font-black">${WARNING_COUNTDOWN_SECONDS}</span> detik
            </p>
          </div>
        `,
        icon: 'warning',
        iconColor: '#f59e0b',
        timer: WARNING_COUNTDOWN_SECONDS * 1000,
        timerProgressBar: true,
        showCancelButton: true,
        confirmButtonText: 'Ya, Lanjutkan Sesi',
        cancelButtonText: 'Keluar Sekarang',
        reverseButtons: true,
        allowOutsideClick: false,
        allowEscapeKey: false,
        buttonsStyling: false,
        customClass: {
          popup: 'rounded-2xl border border-slate-200 shadow-2xl p-6 font-sans bg-white',
          title: 'text-lg font-black text-slate-800 tracking-tight',
          htmlContainer: 'mt-2',
          confirmButton:
            'px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer mx-1.5 transition-all',
          cancelButton:
            'px-5 py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm cursor-pointer mx-1.5 transition-all',
        },
        didOpen: () => {
          const el = document.getElementById('slipz-idle-countdown');
          countdownInterval = setInterval(() => {
            const leftMs = Swal.getTimerLeft() ?? 0;
            if (el) {
              el.textContent = String(Math.max(0, Math.ceil(leftMs / 1000)));
            }
          }, 250);
        },
        willClose: () => {
          if (countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
          }
        },
      });

      isWarningOpenRef.current = false;

      if (result.isConfirmed) {
        try {
          await refreshSession();
          const now = Date.now();
          lastActivityRef.current = now;
          lastStorageSyncRef.current = now;
          showToast('Sesi berhasil diperpanjang', 'success');
        } catch {
          logout();
          navigate('/login', { replace: true });
        }
      } else {
        logout();
        navigate('/login', { replace: true });
        if (result.dismiss === Swal.DismissReason.timer) {
          Swal.fire({
            title: 'Sesi Berakhir Otomatis',
            text: 'Anda telah keluar karena tidak ada respons dalam 20 detik.',
            icon: 'info',
            iconColor: '#f59e0b',
            confirmButtonText: 'Mengerti',
            buttonsStyling: false,
            customClass: {
              popup: 'rounded-2xl border border-slate-200 shadow-2xl p-6 font-sans bg-white',
              title: 'text-lg font-black text-slate-800 tracking-tight',
              htmlContainer: 'text-xs text-slate-600 leading-relaxed mt-2',
              confirmButton:
                'px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer transition-all',
            },
          });
        }
      }
    };

    const checkSessionStatus = () => {
      const stored = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || 0);
      const latestActivity = Math.max(lastActivityRef.current, stored);
      const elapsed = Date.now() - latestActivity;

      if (elapsed >= MAX_SESSION_INACTIVE_MS) {
        if (isWarningOpenRef.current) {
          Swal.close();
          isWarningOpenRef.current = false;
        }
        logout();
        if (location.pathname !== '/login') {
          navigate('/login', { replace: true });
        }
        return;
      }

      if (!isWarningOpenRef.current && elapsed >= IDLE_TIMEOUT_MS) {
        void showIdleWarningModal();
      }
    };

    const activityEvents: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
      'click',
    ];

    activityEvents.forEach((evt) => window.addEventListener(evt, handleUserActivity, { passive: true }));
    window.addEventListener('storage', handleStorageSync);
    document.addEventListener('visibilitychange', checkSessionStatus);

    const checkInterval = setInterval(checkSessionStatus, 1000);

    return () => {
      activityEvents.forEach((evt) => window.removeEventListener(evt, handleUserActivity));
      window.removeEventListener('storage', handleStorageSync);
      document.removeEventListener('visibilitychange', checkSessionStatus);
      clearInterval(checkInterval);
    };
  }, [user, token, logout, refreshSession, recordActivity, navigate, location.pathname]);

  return null;
};
