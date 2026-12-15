export type BmiTone = 'neutral' | 'success' | 'warning' | 'error';

export function formatShortDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return iso;
  const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  return `${day} ${months[month - 1] ?? month}`;
}

export function formatLongDate(iso: string) {
  return `${formatShortDate(iso)}, ${iso.slice(0, 4)}`;
}

export function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function kgToLbs(weightKg: number) {
  return weightKg * 2.20462;
}

export function lbsToKg(weightLbs: number) {
  return weightLbs * 0.453592;
}

export function getBmiCategory(bmi: number): { label: string; tone: BmiTone } {
  if (bmi < 18.5) return { label: 'Abaixo do peso', tone: 'neutral' };
  if (bmi < 25) return { label: 'Saudável', tone: 'success' };
  if (bmi < 30) return { label: 'Sobrepeso', tone: 'warning' };
  return { label: 'Obesidade', tone: 'error' };
}
