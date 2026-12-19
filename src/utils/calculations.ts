export type Sex = 'male' | 'female';

export interface PatientMetrics {
  bsa: number;          // Body Surface Area (Mosteller, m²)
  bmi: number;          // Body Mass Index (kg/m²)
  ibw: number;          // Ideal Body Weight (Devine, kg)
  abw: number;          // Adjusted Body Weight (kg) - pro obézní pacienty
  ebv: number;          // Estimated Blood Volume (ml)
  isObese: boolean;     // BMI >= 30
  dosingWeight: number; // Doporučená váha pro výpočet průtoku VV-ECMO
}

export function calculatePatientMetrics(
  weightKg: number,
  heightCm: number,
  sex: Sex
): PatientMetrics {
  const safeWeight = Math.max(1, weightKg);
  const safeHeight = Math.max(30, heightCm);
  const heightM = safeHeight / 100;

  // 1. BSA (Mostellerův vzorec)
  const bsa = Math.sqrt((safeHeight * safeWeight) / 3600);

  // 2. BMI
  const bmi = safeWeight / (heightM * heightM);

  // 3. IBW (Devine vzorec)
  const heightInches = safeHeight / 2.54;
  const inchesOver60 = Math.max(0, heightInches - 60);
  const baseIbw = sex === 'male' ? 50 : 45.5;
  const ibw = baseIbw + 2.3 * inchesOver60;

  // 4. ABW (Adjusted Body Weight = IBW + 0.4 * (Actual - IBW))
  const isObese = bmi >= 30 && safeWeight > ibw;
  const abw = isObese ? ibw + 0.4 * (safeWeight - ibw) : safeWeight;

  // 5. Odhadovaný objem krve (EBV): muži ~70 ml/kg, ženy ~65 ml/kg (u obézních dle ABW)
  const weightForEbv = isObese ? abw : safeWeight;
  const ebv = weightForEbv * (sex === 'male' ? 70 : 65);

  return {
    bsa: Number(bsa.toFixed(2)),
    bmi: Number(bmi.toFixed(1)),
    ibw: Number(ibw.toFixed(1)),
    abw: Number(abw.toFixed(1)),
    ebv: Math.round(ebv),
    isObese,
    dosingWeight: Number(abw.toFixed(1)),
  };
}

export interface EcmoFlowEstimate {
  vaFlowMin: number; // 2.2 L/min/m²
  vaFlowMax: number; // 2.5 L/min/m²
  vvFlowMin: number; // 60 ml/kg/min
  vvFlowMax: number; // 80 ml/kg/min
  recommendedArterialFr: string;
  recommendedVenousFr: string;
  postDilutionHct: number | null;
}

export function calculateEcmoParameters(
  metrics: PatientMetrics,
  currentHctPercent: number | null,
  primingVolumeMl: number
): EcmoFlowEstimate {
  const vaFlowMin = Number((metrics.bsa * 2.2).toFixed(2));
  const vaFlowMax = Number((metrics.bsa * 2.5).toFixed(2));

  const vvFlowMin = Number(((metrics.dosingWeight * 60) / 1000).toFixed(2));
  const vvFlowMax = Number(((metrics.dosingWeight * 80) / 1000).toFixed(2));

  // Orientační doporučení velikosti kanyl dle cílového průtoku VA
  let recommendedArterialFr = '15 Fr';
  let recommendedVenousFr = '21–23 Fr';

  if (vaFlowMax >= 5.2) {
    recommendedArterialFr = '19–21 Fr';
    recommendedVenousFr = '25–29 Fr';
  } else if (vaFlowMax >= 4.0) {
    recommendedArterialFr = '17–19 Fr';
    recommendedVenousFr = '23–25 Fr';
  }

  // Hemodiluce po spuštění okruhu (pokud je zadán vstupní Hct)
  let postDilutionHct: number | null = null;
  if (currentHctPercent && currentHctPercent > 0 && currentHctPercent < 80) {
    const totalVolume = metrics.ebv + primingVolumeMl;
    const redCellVolume = metrics.ebv * (currentHctPercent / 100);
    postDilutionHct = Number(((redCellVolume / totalVolume) * 100).toFixed(1));
  }

  return {
    vaFlowMin,
    vaFlowMax,
    vvFlowMin,
    vvFlowMax,
    recommendedArterialFr,
    recommendedVenousFr,
    postDilutionHct,
  };
}
