import React, { useState, useMemo, useEffect } from 'react';
import {
  Activity,
  Calculator,
  Syringe,
  PhoneCall,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  HeartPulse,
  ShieldAlert,
  CalendarClock,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Share2,
  RotateCcw,
  WifiOff,
} from 'lucide-react';
import {
  Sex,
  calculatePatientMetrics,
  calculateEcmoParameters,
} from './utils/calculations';
import { CATECHOLAMINES } from './config/drugs';
import { EMERGENCY_CONTACTS } from './config/contacts';
import { CHEAT_SHEETS } from './config/checklists';
import { DEFAULT_EXPIRATIONS, ExpirationItem } from './config/expirations';

type Tab = 'ecmo' | 'drugs' | 'cheatsheets' | 'expirations' | 'contacts';

const STORAGE_KEY = 'ecmo_expirations_v1';

export default function App() {
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('ecmo');
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const [sex, setSex] = useState<Sex>('male');
  const [weightKg, setWeightKg] = useState<string>('80');
  const [heightCm, setHeightCm] = useState<string>('178');

  const [currentHct, setCurrentHct] = useState<string>('34');
  const [primingVol, setPrimingVol] = useState<string>('600');

  const [heparinDosePerKg, setHeparinDosePerKg] = useState<number>(75);
  const [heparinConcentration, setHeparinConcentration] = useState<number>(5000);
  const [heparinInfusionRate, setHeparinInfusionRate] = useState<string>('15');

  const [drugDoses, setDrugDoses] = useState<Record<string, string>>({
    noradrenalin: '0.10',
    adrenalin: '0.05',
    dobutamin: '5.0',
    milrinon: '0.35',
  });

  const [openSheetId, setOpenSheetId] = useState<string | null>('pre-ecmo');

  const [expirations, setExpirations] = useState<ExpirationItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_EXPIRATIONS;
    } catch {
      return DEFAULT_EXPIRATIONS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expirations));
  }, [expirations]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<ExpirationItem>({
    id: '',
    name: '',
    location: '',
    quantity: '',
    expiryDate: '',
  });
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const numWeight = parseFloat(weightKg) || 0;
  const numHeight = parseFloat(heightCm) || 0;

  const isInputOutOfBounds =
    numWeight < 2 || numWeight > 300 || numHeight < 40 || numHeight > 240;

  const metrics = useMemo(
    () => calculatePatientMetrics(numWeight, numHeight, sex),
    [numWeight, numHeight, sex]
  );

  const ecmoParams = useMemo(
    () =>
      calculateEcmoParameters(
        metrics,
        parseFloat(currentHct) || null,
        parseFloat(primingVol) || 600
      ),
    [metrics, currentHct, primingVol]
  );

  const totalHeparinBolusIU = Math.round(numWeight * heparinDosePerKg);
  const totalHeparinBolusMl = (
    totalHeparinBolusIU / heparinConcentration
  ).toFixed(2);
  const heparinInfusionMlHr = (
    ((parseFloat(heparinInfusionRate) || 0) * numWeight) /
    heparinConcentration
  ).toFixed(2);

  const getDaysUntilExpiry = (dateStr: string): number => {
    if (!dateStr) return 999;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(dateStr);
    exp.setHours(0, 0, 0, 0);
    const diffTime = exp.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const sortedExpirations = useMemo(() => {
    return [...expirations].sort((a, b) =>
      a.expiryDate.localeCompare(b.expiryDate)
    );
  }, [expirations]);

  const warningExpirationsCount = useMemo(() => {
    return expirations.filter((item) => getDaysUntilExpiry(item.expiryDate) <= 30)
      .length;
  }, [expirations]);

  const startEditing = (item: ExpirationItem) => {
    setIsAddingNew(false);
    setEditingId(item.id);
    setEditForm({ ...item });
  };

  const saveEdit = () => {
    if (!editForm.name.trim() || !editForm.expiryDate) return;
    if (isAddingNew) {
      setExpirations([
        ...expirations,
        { ...editForm, id: Date.now().toString() },
      ]);
      setIsAddingNew(false);
    } else {
      setExpirations(
        expirations.map((item) => (item.id === editForm.id ? editForm : item))
      );
      setEditingId(null);
    }
  };

  const deleteExpiration = (id: string) => {
    setExpirations(expirations.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const startAdding = () => {
    setEditingId(null);
    setIsAddingNew(true);
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 6);
    setEditForm({
      id: '',
      name: '',
      location: 'ECMO vozík',
      quantity: '1 ks',
      expiryDate: nextMonth.toISOString().split('T')[0],
    });
  };

  const copyExpirationsSummary = () => {
    const lines = sortedExpirations.map((item) => {
      const days = getDaysUntilExpiry(item.expiryDate);
      const status =
        days < 0
          ? 'EXPIROVANO'
          : days <= 30
          ? 'zbyva ' + days + ' dni'
          : 'OK';
      return status + ' | ' + item.expiryDate + ' | ' + item.name + ' (' + item.quantity + ') - ' + item.location;
    });
    const header = 'Kontrola expiraci ECMO (' + new Date().toLocaleDateString('cs-CZ') + '):\n\n';
    navigator.clipboard.writeText(header + lines.join('\n'));
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2500);
  };

  const resetDefaultExpirations = () => {
    if (window.confirm('Obnovit výchozí seznam položek?')) {
      setExpirations(DEFAULT_EXPIRATIONS);
    }
  };

  if (!disclaimerAccepted) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center gap-3 text-rose-500 mb-4">
            <ShieldAlert className="w-8 h-8 shrink-0" />
            <h1 className="text-xl font-bold text-white">
              Klinické upozornění
            </h1>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed mb-4">
            Tato aplikace slouží výhradně jako{' '}
            <strong className="text-white">
              orientační a edukační pomůcka
            </strong>{' '}
            pro zdravotnické pracovníky a perfuzionisty.
          </p>
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            Nenahrazuje odborný klinický úsudek, validované zdravotnické
            prostředky ani platné standardní operační postupy (SOP) vašeho
            pracoviště. Veškeré výpočty vždy ověřte před aplikací léčiva nebo
            spuštěním mimotělního oběhu.
          </p>
          <button
            onClick={() => setDisclaimerAccepted(true)}
            className="w-full py-3.5 px-4 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-rose-950/50"
          >
            <CheckCircle2 className="w-5 h-5" />
            Rozumím a vstupuji do aplikace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-3 shadow-lg">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <HeartPulse className="w-6 h-6 text-rose-500" />
              <span className="font-bold tracking-tight text-base sm:text-lg">
                ECMO <span className="text-rose-500">Perfuzionista</span>
              </span>
              {isOffline && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-950 text-amber-400 border border-amber-700/50">
                  <WifiOff className="w-3 h-3" /> Offline
                </span>
              )}
            </div>

            <div className="flex bg-slate-800 p-1 rounded-lg">
              <button
                onClick={() => setSex('male')}
                className={
                  sex === 'male'
                    ? 'px-3 py-1 text-xs font-semibold rounded-md transition bg-sky-600 text-white'
                    : 'px-3 py-1 text-xs font-semibold rounded-md transition text-slate-400 hover:text-white'
                }
              >
                Muž
              </button>
              <button
                onClick={() => setSex('female')}
                className={
                  sex === 'female'
                    ? 'px-3 py-1 text-xs font-semibold rounded-md transition bg-rose-600 text-white'
                    : 'px-3 py-1 text-xs font-semibold rounded-md transition text-slate-400 hover:text-white'
                }
              >
                Žena
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between">
              <label className="text-xs text-slate-400 font-medium">
                Hmotnost (kg)
              </label>
              <input
                type="number"
                inputMode="decimal"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-20 text-right bg-transparent text-lg font-bold text-white focus:outline-none"
              />
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between">
              <label className="text-xs text-slate-400 font-medium">
                Výška (cm)
              </label>
              <input
                type="number"
                inputMode="decimal"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-20 text-right bg-transparent text-lg font-bold text-white focus:outline-none"
              />
            </div>
          </div>

          {isInputOutOfBounds && (
            <div className="mb-2 px-3 py-1.5 bg-red-950/80 border border-red-600 rounded-lg text-xs text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              Zkontrolujte zadanou výšku nebo hmotnost pacienta!
            </div>
          )}

          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="bg-slate-800/70 rounded-lg py-1.5 px-1">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                BSA
              </div>
              <div className="text-sm sm:text-base font-bold text-emerald-400">
                {metrics.bsa} <span className="text-xs font-normal">m²</span>
              </div>
            </div>

            <div className="bg-slate-800/70 rounded-lg py-1.5 px-1">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                IBW
              </div>
              <div className="text-sm sm:text-base font-bold text-sky-400">
                {metrics.ibw} <span className="text-xs font-normal">kg</span>
              </div>
            </div>

            <div className="bg-slate-800/70 rounded-lg py-1.5 px-1">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                {metrics.isObese ? 'ABW (Obézní)' : 'Váha výp.'}
              </div>
              <div
                className={
                  metrics.isObese
                    ? 'text-sm sm:text-base font-bold text-amber-400'
                    : 'text-sm sm:text-base font-bold text-slate-200'
                }
              >
                {metrics.dosingWeight}{' '}
                <span className="text-xs font-normal">kg</span>
              </div>
            </div>

            <div className="bg-slate-800/70 rounded-lg py-1.5 px-1">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                EBV (Krev)
              </div>
              <div className="text-sm sm:text-base font-bold text-rose-400">
                {metrics.ebv} <span className="text-xs font-normal">ml</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 space-y-4">
        {activeTab === 'ecmo' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-rose-500" />
                Cílové průtoky krve (Blood Flow)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-slate-950 border border-rose-500/30 rounded-xl p-3.5">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-rose-400">VA-ECMO</span>
                    <span className="text-xs text-slate-400">
                      2.2 – 2.5 L/min/m²
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold text-white">
                    {ecmoParams.vaFlowMin} – {ecmoParams.vaFlowMax}{' '}
                    <span className="text-sm font-normal text-slate-400">
                      L/min
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Výchozí Sweep Gas: ~{ecmoParams.vaFlowMin} L/min
                  </div>
                </div>

                <div className="bg-slate-950 border border-sky-500/30 rounded-xl p-3.5">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-sky-400">VV-ECMO</span>
                    <span className="text-xs text-slate-400">
                      60 – 80 ml/kg ({metrics.dosingWeight} kg)
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold text-white">
                    {ecmoParams.vvFlowMin} – {ecmoParams.vvFlowMax}{' '}
                    <span className="text-sm font-normal text-slate-400">
                      L/min
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Výchozí Sweep Gas: ~{ecmoParams.vvFlowMin} L/min
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Orientační velikost kanyl (Dospělý)
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950 rounded-xl p-3 border border-slate-800">
                  <div className="text-xs text-rose-400 font-medium">
                    Arteriální (Návratná)
                  </div>
                  <div className="text-xl font-bold text-white mt-0.5">
                    {ecmoParams.recommendedArterialFr}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    + zvážit distální perfuzi 6–8 Fr
                  </div>
                </div>

                <div className="bg-slate-950 rounded-xl p-3 border border-slate-800">
                  <div className="text-xs text-sky-400 font-medium">
                    Venózní (Sací)
                  </div>
                  <div className="text-xl font-bold text-white mt-0.5">
                    {ecmoParams.recommendedVenousFr}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Multi-stage (v. femoralis)
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-sky-400" />
                Odhad hemodiluce po napojení
              </h2>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                  <label className="block text-xs text-slate-400 mb-1">
                    Vstupní Hct pacienta (%)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={currentHct}
                    onChange={(e) => setCurrentHct(e.target.value)}
                    className="w-full bg-transparent text-lg font-bold text-white focus:outline-none"
                  />
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                  <label className="block text-xs text-slate-400 mb-1">
                    Objem okruhu (ml)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={primingVol}
                    onChange={(e) => setPrimingVol(e.target.value)}
                    className="w-full bg-transparent text-lg font-bold text-white focus:outline-none"
                  />
                </div>
              </div>

              {ecmoParams.postDilutionHct !== null && (
                <div
                  className={
                    ecmoParams.postDilutionHct < 25
                      ? 'p-3 rounded-xl border flex items-center justify-between bg-amber-950/40 border-amber-500/50 text-amber-200'
                      : 'p-3 rounded-xl border flex items-center justify-between bg-slate-950 border-slate-800 text-slate-200'
                  }
                >
                  <div>
                    <div className="text-xs opacity-80">
                      Výsledný Hct po smíchání (krystaloidní priming)
                    </div>
                    {ecmoParams.postDilutionHct < 25 && (
                      <div className="text-xs font-semibold text-amber-400 mt-0.5">
                        Nízký Hct – zvažte priming s EBR!
                      </div>
                    )}
                  </div>
                  <div className="text-2xl font-extrabold">
                    {ecmoParams.postDilutionHct} %
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'drugs' && (
          <div className="space-y-4">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-rose-400 mb-3 flex items-center gap-2">
                <Syringe className="w-4 h-4" />
                Heparin (UFH) – Bolus & Infuze
              </h2>

              <div className="mb-3">
                <label className="block text-xs text-slate-400 mb-1.5">
                  Koncentrace v ampuli / stříkačce
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[5000, 1000].map((conc) => (
                    <button
                      key={conc}
                      onClick={() => setHeparinConcentration(conc)}
                      className={
                        heparinConcentration === conc
                          ? 'py-2 px-3 rounded-xl text-xs font-semibold border transition bg-rose-600 border-rose-500 text-white'
                          : 'py-2 px-3 rounded-xl text-xs font-semibold border transition bg-slate-950 border-slate-800 text-slate-400'
                      }
                    >
                      {conc} IU / ml
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <label className="block text-xs text-slate-400 mb-1.5">
                  Kanylační bolus (IU / kg)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[50, 75, 100].map((dose) => (
                    <button
                      key={dose}
                      onClick={() => setHeparinDosePerKg(dose)}
                      className={
                        heparinDosePerKg === dose
                          ? 'py-2 rounded-xl text-sm font-bold border transition bg-slate-800 border-rose-500 text-rose-400'
                          : 'py-2 rounded-xl text-sm font-bold border transition bg-slate-950 border-slate-800 text-slate-400'
                      }
                    >
                      {dose} IU/kg
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950 border border-rose-500/40 rounded-xl p-3.5 flex items-center justify-between mb-4">
                <div>
                  <div className="text-xs text-slate-400">
                    Celkový bolus ({numWeight} kg)
                  </div>
                  <div className="text-xl font-extrabold text-white">
                    {totalHeparinBolusIU.toLocaleString('cs-CZ')} IU
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-rose-400">Objem k podání</div>
                  <div className="text-2xl font-extrabold text-rose-400">
                    {totalHeparinBolusMl} ml
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                <div className="flex-1">
                  <label className="block text-xs text-slate-400 mb-1">
                    Kontinuální infuze (IU/kg/hod)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={heparinInfusionRate}
                    onChange={(e) => setHeparinInfusionRate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-base font-bold text-white"
                  />
                </div>
                <div className="text-right bg-slate-950 border border-slate-800 rounded-xl px-4 py-2">
                  <div className="text-xs text-slate-400">Rychlost</div>
                  <div className="text-lg font-bold text-emerald-400">
                    {heparinInfusionMlHr} ml/h
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 px-1">
                Vazoaktivní látky (Perfuzor 50 ml)
              </h2>

              {CATECHOLAMINES.map((drug) => {
                const doseMcgKgMin = parseFloat(drugDoses[drug.id]) || 0;
                const concMcgMl = (drug.drugMg * 1000) / drug.syringeMl;
                const mlPerHour =
                  concMcgMl > 0
                    ? ((doseMcgKgMin * numWeight * 60) / concMcgMl).toFixed(2)
                    : '0.00';

                return (
                  <div
                    key={drug.id}
                    className={'bg-slate-900 border rounded-2xl p-4 ' + drug.color}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-white text-base">
                          {drug.name}
                        </h3>
                        <p className="text-xs text-slate-400">
                          Ředění: {drug.drugMg} mg / {drug.syringeMl} ml (
                          {concMcgMl} µg/ml)
                        </p>
                      </div>
                      <span className="text-[11px] bg-slate-950 px-2 py-1 rounded-md text-slate-400">
                        {drug.typicalRange}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-3 items-center">
                      <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
                        <label className="block text-[11px] text-slate-400">
                          Cílová dávka (µg/kg/min)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          inputMode="decimal"
                          value={drugDoses[drug.id]}
                          onChange={(e) =>
                            setDrugDoses({
                              ...drugDoses,
                              [drug.id]: e.target.value,
                            })
                          }
                          className="w-full bg-transparent text-lg font-bold text-white focus:outline-none"
                        />
                      </div>

                      <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-right">
                        <div className="text-[11px] text-slate-400">
                          Rychlost perfuzoru
                        </div>
                        <div className="text-xl font-extrabold text-emerald-400">
                          {mlPerHour}{' '}
                          <span className="text-xs font-normal text-slate-400">
                            ml/h
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {activeTab === 'cheatsheets' && (
          <div className="space-y-3">
            {CHEAT_SHEETS.map((sheet) => {
              const isOpen = openSheetId === sheet.id;
              const borderStyle =
                sheet.severity === 'critical'
                  ? 'border-rose-500/50'
                  : sheet.severity === 'warning'
                  ? 'border-amber-500/50'
                  : 'border-slate-800';

              return (
                <div
                  key={sheet.id}
                  className={'bg-slate-900 border rounded-2xl overflow-hidden ' + borderStyle}
                >
                  <button
                    onClick={() => setOpenSheetId(isOpen ? null : sheet.id)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3"
                  >
                    <span className="font-bold text-sm sm:text-base text-white">
                      {sheet.title}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 border-t border-slate-800/80">
                      <ul className="space-y-2.5 text-sm text-slate-300">
                        {sheet.items.map((item, idx) => (
                          <li key={idx} className="flex gap-2.5 leading-snug">
                            <span className="text-rose-500 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'expirations' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-2xl p-3">
              <button
                onClick={startAdding}
                className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-1.5 transition"
              >
                <Plus className="w-4 h-4" />
                Přidat položku
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={copyExpirationsSummary}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl flex items-center gap-1.5 transition"
                >
                  <Share2 className="w-4 h-4 text-sky-400" />
                  {copiedNotice ? 'Zkopírováno!' : 'Kopírovat seznam'}
                </button>

                <button
                  onClick={resetDefaultExpirations}
                  title="Obnovit výchozí seznam"
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {isAddingNew && (
              <div className="bg-slate-900 border border-rose-500/60 rounded-2xl p-4 space-y-3">
                <div className="text-sm font-bold text-rose-400">
                  Nový lék nebo spotřební materiál
                </div>
                <input
                  type="text"
                  placeholder="Název (např. Heparin 5000 IU)"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Umístění (např. Kufr)"
                    value={editForm.location}
                    onChange={(e) =>
                      setEditForm({ ...editForm, location: e.target.value })
                    }
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Množství (např. 2 bal.)"
                    value={editForm.quantity}
                    onChange={(e) =>
                      setEditForm({ ...editForm, quantity: e.target.value })
                    }
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Datum expirace
                  </label>
                  <input
                    type="date"
                    value={editForm.expiryDate}
                    onChange={(e) =>
                      setEditForm({ ...editForm, expiryDate: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    onClick={() => setIsAddingNew(false)}
                    className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold"
                  >
                    Zrušit
                  </button>
                  <button
                    onClick={saveEdit}
                    className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                  >
                    <Check className="w-4 h-4" /> Uložit
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {sortedExpirations.map((item) => {
                const daysLeft = getDaysUntilExpiry(item.expiryDate);
                const isExpired = daysLeft < 0;
                const isExpiringSoon = daysLeft >= 0 && daysLeft <= 30;
                const isEditingThis = editingId === item.id;

                let cardStyle = 'border-slate-800 bg-slate-900';
                let badgeStyle = 'bg-emerald-950 text-emerald-400 border-emerald-700/50';
                let statusText = 'Zbývá ' + daysLeft + ' dní';

                if (isExpired) {
                  cardStyle = 'border-rose-500/70 bg-rose-950/20';
                  badgeStyle = 'bg-rose-950 text-rose-300 border-rose-500';
                  statusText = 'Expirováno (' + Math.abs(daysLeft) + ' d)';
                } else if (isExpiringSoon) {
                  cardStyle = 'border-amber-500/70 bg-amber-950/20';
                  badgeStyle = 'bg-amber-950 text-amber-300 border-amber-500';
                  statusText =
                    daysLeft === 0 ? 'Expiruje DNES' : 'Zbývá ' + daysLeft + ' dní';
                }

                if (isEditingThis) {
                  return (
                    <div
                      key={item.id}
                      className="bg-slate-900 border border-sky-500 rounded-2xl p-4 space-y-3"
                    >
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) =>
                          setEditForm({ ...editForm, name: e.target.value })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editForm.location}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              location: e.target.value,
                            })
                          }
                          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={editForm.quantity}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              quantity: e.target.value,
                            })
                          }
                          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="date"
                          value={editForm.expiryDate}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              expiryDate: e.target.value,
                            })
                          }
                          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingId(null)}
                            className="p-2 bg-slate-800 text-slate-300 rounded-xl"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <button
                            onClick={saveEdit}
                            className="px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1"
                          >
                            <Check className="w-4 h-4" /> Uložit
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={item.id}
                    className={'border rounded-2xl p-4 flex items-center justify-between gap-3 ' + cardStyle}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={'text-[11px] font-bold px-2 py-0.5 rounded-md border ' + badgeStyle}
                        >
                          {statusText}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          EXP:{' '}
                          <strong className="text-slate-200">
                            {new Date(item.expiryDate).toLocaleDateString(
                              'cs-CZ'
                            )}
                          </strong>
                        </span>
                      </div>
                      <h3 className="font-bold text-white text-sm sm:text-base">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {item.location} •{' '}
                        <span className="text-slate-300">{item.quantity}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => startEditing(item)}
                        title="Upravit datum / počet"
                        className="p-2.5 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded-xl transition"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteExpiration(item.id)}
                        title="Smazat položku"
                        className="p-2.5 bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 rounded-xl transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'contacts' && (
          <div className="space-y-3">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 text-xs text-slate-400">
              Klepnutím na tlačítko zavoláte přímo na klapku / mobil (upravte v
              souboru{' '}
              <code className="text-slate-200">src/config/contacts.ts</code>).
            </div>

            {EMERGENCY_CONTACTS.map((contact, idx) => (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <h3 className="font-bold text-white text-base">
                    {contact.role}
                  </h3>
                  <p className="text-xs text-slate-400">{contact.department}</p>
                  {contact.note && (
                    <p className="text-xs text-emerald-400 mt-1">
                      {contact.note}
                    </p>
                  )}
                </div>

                <a
                  href={'tel:' + contact.phone}
                  className="shrink-0 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white p-3.5 rounded-xl flex items-center gap-2 font-semibold text-sm shadow-lg"
                >
                  <PhoneCall className="w-5 h-5" />
                  <span className="hidden sm:inline">Volat</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-900/95 backdrop-blur border-t border-slate-800">
        <div className="max-w-3xl mx-auto grid grid-cols-5">
          <button
            onClick={() => setActiveTab('ecmo')}
            className={
              activeTab === 'ecmo'
                ? 'py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition text-rose-500'
                : 'py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition text-slate-400 hover:text-slate-200'
            }
          >
            <Calculator className="w-5 h-5" />
            <span>ECMO</span>
          </button>

          <button
            onClick={() => setActiveTab('drugs')}
            className={
              activeTab === 'drugs'
                ? 'py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition text-rose-500'
                : 'py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition text-slate-400 hover:text-slate-200'
            }
          >
            <Syringe className="w-5 h-5" />
            <span>Léky</span>
          </button>

          <button
            onClick={() => setActiveTab('cheatsheets')}
            className={
              activeTab === 'cheatsheets'
                ? 'py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition text-rose-500'
                : 'py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition text-slate-400 hover:text-slate-200'
            }
          >
            <BookOpen className="w-5 h-5" />
            <span>Taháky</span>
          </button>

          <button
            onClick={() => setActiveTab('expirations')}
            className={
              activeTab === 'expirations'
                ? 'relative py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition text-rose-500'
                : 'relative py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition text-slate-400 hover:text-slate-200'
            }
          >
            <div className="relative">
              <CalendarClock className="w-5 h-5" />
              {warningExpirationsCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-amber-500 text-slate-950 text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                  {warningExpirationsCount}
                </span>
              )}
            </div>
            <span>Expirace</span>
          </button>

          <button
            onClick={() => setActiveTab('contacts')}
            className={
              activeTab === 'contacts'
                ? 'py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition text-rose-500'
                : 'py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium transition text-slate-400 hover:text-slate-200'
            }
          >
            <PhoneCall className="w-5 h-5" />
            <span>Kontakty</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
