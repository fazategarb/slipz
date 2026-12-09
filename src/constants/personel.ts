export const PANGKAT_TNI_OPTIONS: readonly string[] = [
  'Kolonel',
  'Letkol',
  'Mayor',
  'Kapten',
  'Lettu',
  'Letda',
  'Peltu',
  'Pelda',
  'Serma',
  'Serka',
  'Sertu',
  'Serda',
  'Kopka',
  'Koptu',
  'Kopda',
  'Praka',
  'Pratu',
  'Prada',
];

export const PANGKAT_PNS_OPTIONS: readonly string[] = [
  'PNS IV/e',
  'PNS IV/d',
  'PNS IV/c',
  'PNS IV/b',
  'PNS IV/a',
  'PNS III/d',
  'PNS III/c',
  'PNS III/b',
  'PNS III/a',
  'PNS II/d',
  'PNS II/c',
  'PNS II/b',
  'PNS II/a',
];

export const ALL_PANGKAT_OPTIONS: readonly string[] = [
  ...PANGKAT_TNI_OPTIONS,
  ...PANGKAT_PNS_OPTIONS,
];

export const KORP_OPTIONS: readonly string[] = [
  'Inf',
  'Arm',
  'Arh',
  'Cpl',
  'Cba',
  'Cke',
  'Chk',
  'Ckm',
  'Cku',
  'Caj',
  'Czi',
  'Kav'
];

export function normalizeCanonicalOption(value: string, list: readonly string[]): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const match = list.find((item) => item.toLowerCase() === trimmed.toLowerCase());
  return match || trimmed;
}
