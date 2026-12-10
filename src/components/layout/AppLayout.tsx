import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { confirmAction } from '../../utils/alert';
import {
  LayoutDashboard,
  Users,
  Coins,
  CalendarDays,
  FileSpreadsheet,
  BadgeDollarSign,
  Printer,
  FileBarChart2,
  Layers,
  Settings,
  LogOut,
  UserCheck,
} from 'lucide-react';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const confirmed = await confirmAction({
      title: 'Konfirmasi Keluar',
      text: 'Apakah Anda yakin ingin keluar dari sistem Aplikasi Slipz?',
      confirmButtonText: 'Ya, Keluar',
      cancelButtonText: 'Batal',
      icon: 'warning',
    });
    if (confirmed) {
      logout();
      navigate('/login');
    }
  };

  const navItems = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard',
      roles: ['ADMIN', 'JURU_BAYAR'],
    },
    {
      title: 'Master Personel',
      icon: Users,
      path: '/personel',
      roles: ['ADMIN', 'JURU_BAYAR'],
    },
    {
      title: 'Data Potongan',
      icon: Coins,
      path: '/potongan',
      roles: ['ADMIN', 'JURU_BAYAR'],
    },
    {
      title: 'Periode Penggajian',
      icon: CalendarDays,
      path: '/periode',
      roles: ['ADMIN', 'JURU_BAYAR'],
    },
    {
      title: 'Potongan Gaji',
      icon: FileSpreadsheet,
      path: '/potongan-gaji',
      roles: ['ADMIN', 'JURU_BAYAR'],
    },
    {
      title: 'Potongan Tunkin',
      icon: BadgeDollarSign,
      path: '/potongan-tunkin',
      roles: ['ADMIN', 'JURU_BAYAR'],
    },
    {
      title: 'Cetak Slip Gaji & Tunkin',
      icon: Printer,
      path: '/laporan/slip',
      roles: ['ADMIN', 'JURU_BAYAR'],
    },
    {
      title: 'Rekapitulasi Potongan',
      icon: FileBarChart2,
      path: '/laporan/rekap',
      roles: ['ADMIN', 'JURU_BAYAR'],
    },
    {
      title: 'Rekap Gaji & Tunkin',
      icon: Layers,
      path: '/laporan/rekap-gabungan',
      roles: ['ADMIN', 'JURU_BAYAR'],
    },
    {
      title: 'Pengaturan Instansi',
      icon: Settings,
      path: '/settings',
      roles: ['ADMIN'],
    },
    {
      title: 'Slip Saya',
      icon: UserCheck,
      path: '/slip-saya',
      roles: ['PERSONEL'],
    },
  ];

  const visibleNavItems = navItems.filter(
    (item) => user?.role === 'ADMIN' || item.roles.includes(user?.role || ''),
  );

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans print:block print:min-h-0 print:h-auto print:bg-white print:overflow-visible">
      {/* Sidebar Nav (Disembunyikan saat cetak) - 60% White Primary */}
      <aside className="no-print w-64 bg-white text-slate-700 flex flex-col shrink-0 border-r border-slate-200/90 shadow-xs">
        {/* App Brand Header */}
        <div className="p-5 border-b border-slate-100 flex items-center gap-3 bg-white">
          <div className="h-10 w-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-black text-xl shadow-md">
            S
          </div>
          <div>
            <h1 className="text-base font-black text-slate-800 tracking-wide">SLIPZ APP</h1>
            <p className="text-[11px] font-bold text-emerald-600">Penggajian Kedinasan</p>
          </div>
        </div>

        {/* Menu Navigasi */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 shadow-xs border-r-4 border-emerald-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/80">
          <div className="flex items-center justify-between">
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-800 truncate">
                {(() => {
                  const rawUsername = user?.username || '';
                  const isNumericNrp =
                    rawUsername === user?.personel?.nrp || /^\d+$/.test(rawUsername);
                  if (!isNumericNrp && rawUsername) return rawUsername;
                  if (user?.personel?.nama) {
                    return user.personel.nama.trim().split(/\s+/)[0];
                  }
                  return rawUsername || '-';
                })()}
              </p>
              <span className="inline-block px-2 py-0.5 text-[9px] font-black uppercase rounded bg-amber-100 text-amber-800 border border-amber-300">
                {user?.role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              title="Keluar dari sistem"
              className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 print:block print:overflow-visible">
        {/* Top Navbar Header (Disembunyikan saat cetak) */}
        <header className="no-print h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Aplikasi Slip Gaji & Tunkin
            </span>
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold rounded-full">
              Kedinasan
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[11px] font-medium text-slate-500">Masuk sebagai</p>
              <p className="text-xs font-bold text-slate-800 capitalize">
                {user?.personel?.nama || user?.username}
              </p>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto bg-slate-50/60 print:p-0 print:overflow-visible print:h-auto print:bg-white print:block">
          {children}
        </main>
      </div>
    </div>
  );
};
