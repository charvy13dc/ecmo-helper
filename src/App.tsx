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

  // Sledování stavu připojení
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

  // Základní parametry pacienta
  const [sex, setSex] = useState<Sex>('male');
  const [weightKg, setWeightKg] = useState<string>('80');
  const [heightCm, setHeightCm] = useState<string>('178');

  // ECMO specifické vstupy
  const [currentHct, setCurrentHct] = useState<string>('34');
  const [primingVol, setPrimingVol] = useState<string>('600');

  // Heparin kalkulačka
  const [heparinDosePerKg, setHeparinDosePerKg] = useState<number>(75);
  const [heparinConcentration, setHeparinConcentration] = useState<number>(5000);
  const [heparinInfusionRate, setHeparinInfusionRate] = useState<string>('15');

  // Katecholaminy vstup
  const [drugDoses, setDrugDoses] = useState<Record<string, string>>({
    noradrenalin: '0.10',
    adrenalin: '0.05',
    dobutamin: '5.0',
    milrinon: '0.35',
  });

  // Rozbalené taháky
  const [openSheetId, setOpenSheetId] = useState<string | null>('pre-ecmo');

  // Stav expirací uložený v localStorage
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

  // Editace / přidávání položky expirace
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

  // Heparin výpočty
  const totalHeparinBolusIU = Math.round(numWeight * heparinDosePerKg);
  const totalHeparinBolusMl = (
    totalHeparinBolusIU / heparinConcentration
  ).toFixed(2);
  const heparinInfusionMlHr = (
    ((parseFloat(heparinInfusionRate) || 0) * numWeight) /
    heparinConcentration
  ).toFixed(2);

  // Pomocná funkce pro výpočet dnů do expirace
  const getDaysUntilExpiry = (dateStr: string): number => {
    if (!dateStr) return 999;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(dateStr);
    exp.setHours(0, 0, 0, 0);
    const diffTime = exp.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Seřazené expirace od nejbližší
  const sortedExpirations = useMemo(() => {
    return [...expirations].sort((a, b) =>
      a.expiryDate.localeCompare(b.expiryDate)
    );
  }, [expirations]);

  // Počet kritických položek (< 30 dní) pro odznak v navigaci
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
          ? '❗ EXPIROVÁNO'
          : days <= 30
          ? `⚠️ zbývá ${days} dní` : '✅ OK'; return `${status} | ${item.expiryDate} \vert{}${item.name} (${item.quantity}) –${item.location}`;
    });
    const text = `📋 Kontrola expirací ECMO (${new Date().toLocaleDateString('cs-CZ')}):\n\n${lines.join('\n')}`;
    navigator.clipboard.writeText(text);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2500);
  };

  const resetDefaultExpirations = () => {
    if (window.confirm('Obnovit výchozí seznam položek?')) {
      setExpirations(DEFAULT_EXPIRATIONS);
    }
  };

  // Bezpečnostní úvodní obrazovka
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
      {/* HORNÍ FIXNÍ LIŠTA PACIENTA */}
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

            {/* Přepínač pohlaví */}
            <div className="flex bg-slate-800 p-1 rounded-lg">
              <button
                onClick={() => setSex('male')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                  sex === 'male'
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Muž
              </button>
              <button
                onClick={() => setSex('female')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                  sex === 'female'
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Žena
              </button>
            </div>
          </div>

          {/* Vstupy Výška / Váha */}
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

          {/* Výsledné indexy BSA / IBW / ABW / EBV */}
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
                className={`text-sm sm:text-base font-bold ${
                  metrics.isObese ? 'text-amber-400' : 'text-slate-200'
                }`}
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

      {/* HLAVNÍ OBSAH DLE ZÁLOŽKY */}
      <main className="max-w-3xl mx-auto p-4 space-y-4">
        {/* 1. ZÁLOŽKA: ECMO VÝPOČTY */}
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
                  className={`p-3 rounded
