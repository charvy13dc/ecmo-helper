export interface CatecholaminePreset {
  id: string;
  name: string;
  drugMg: number;
  syringeMl: number;
  unit: 'mcg/kg/min';
  typicalRange: string;
  color: string;
}

// Standardní ředění pro 50ml perfuzor (lze upravit dle lokálního SOP)
export const CATECHOLAMINES: CatecholaminePreset[] = [
  {
    id: 'noradrenalin',
    name: 'Noradrenalin',
    drugMg: 10,
    syringeMl: 50, // 200 mcg/ml
    unit: 'mcg/kg/min',
    typicalRange: '0.05 – 0.50 µg/kg/min',
    color: 'border-amber-500/50 bg-amber-950/20',
  },
  {
    id: 'adrenalin',
    name: 'Adrenalin',
    drugMg: 10,
    syringeMl: 50, // 200 mcg/ml
    unit: 'mcg/kg/min',
    typicalRange: '0.02 – 0.30 µg/kg/min',
    color: 'border-rose-500/50 bg-rose-950/20',
  },
  {
    id: 'dobutamin',
    name: 'Dobutamin',
    drugMg: 250,
    syringeMl: 50, // 5000 mcg/ml
    unit: 'mcg/kg/min',
    typicalRange: '2.5 – 15.0 µg/kg/min',
    color: 'border-sky-500/50 bg-sky-950/20',
  },
  {
    id: 'milrinon',
    name: 'Milrinon (Corotrop)',
    drugMg: 10,
    syringeMl: 50, // 200 mcg/ml
    unit: 'mcg/kg/min',
    typicalRange: '0.25 – 0.75 µg/kg/min',
    color: 'border-purple-500/50 bg-purple-950/20',
  },
];
