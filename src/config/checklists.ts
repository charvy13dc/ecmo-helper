export interface CheatSheetSection {
  id: string;
  title: string;
  severity: 'info' | 'warning' | 'critical';
  items: string[];
}

export const CHEAT_SHEETS: CheatSheetSection[] = [
  {
    id: 'pre-ecmo',
    title: '1. Checklist před spuštěním okruhu',
    severity: 'info',
    items: [
      'Okruh kompletně odvzdušněn, bez mikrobublin v hlavici pumpy a oxygenátoru.',
      'Heparin podán (obvykle 50–100 IU/kg) a zkontrolováno ACT (> 200–220 s).',
      'Přívod plynů (Sweep Gas – O2/vzduch) připojen a nastaven na výchozí průtok (cca 1:1 s průtokem krve).',
      'Ohřívač (Heater-Cooler) zapnut a nastaven na cílovou teplotu (36.5–37.0 °C).',
      'Záložní ruční klika (Hand Crank) a 4× peán na ECMO přímo na vozíku.',
      'Otáčky pumpy zvýšit před sejmutím svorek (překonání arteriálního tlaku, prevence retrográdního toku!).',
    ],
  },
  {
    id: 'chattering',
    title: '2. Chattering (Chvění / kopání hadic)',
    severity: 'warning',
    items: [
      'Příčina: Kolaps žilní stěny kolem sací kanyly (hypovolémie, tamponáda, tenzní PNO, vysoký nitrobřišní tlak nebo příliš vysoké otáčky).',
      'OKAMŽITĚ sniž otáčky pumpy (RPM), dokud chvění neustane.',
      'Doplň intravaskulární objem (krystaloidy / koloidy / EBR dle Hb).',
      'Zkontroluj polohu venózní kanyly (ECHO / RTG) a vyluč srdeční tamponádu či tenzní pneumotorax.',
    ],
  },
  {
    id: 'air-embolism',
    title: '3. Masivní vzduch v okruhu (Krizový stav)',
    severity: 'critical',
    items: [
      'OKAMŽITĚ zasvorkuj arteriální i venózní linku co nejblíže pacientovi!',
      'Zastav čerpadlo (RPM na 0) a informuj vedoucího lékaře.',
      'Uveď pacienta do Trendelenburgovy polohy (hlavou dolů).',
      'Odvzdušni okruh recirkulací přes boční porty / odváděcí hadičky.',
      'Zkontroluj těsnost všech konektorů před kanylou (místo přisátí vzduchu v podtlakové části!).',
    ],
  },
  {
    id: 'harlequin',
    title: '4. Harlekýnův syndrom (North-South) u VA-ECMO',
    severity: 'warning',
    items: [
      'Mechanismus: Zotavující se levá komora vypuzuje špatně okysličenou krev z nemocných plic do oblouku aorty (koronární tepny a mozek).',
      'SpO2 a krevní plyny (ABR) měřit VŽDY z pravé radiální tepny (a. radialis dx.)!',
      'Řešení 1: Optimalizace umělé plicní ventilace (zvýšit FiO2 a PEEP).',
      'Řešení 2: Zvýšit průtok VA-ECMO (posun rozhraní blíže k srdci).',
      'Řešení 3: Konverze na V-AV ECMO (přidání návratné kanyly do v. jugularis interna).',
    ],
  },
  {
    id: 'pump-failure',
    title: '5. Výpadek konzole / Zastavení pumpy',
    severity: 'critical',
    items: [
      'Zkontroluj napájení ze sítě a stav interní baterie konzole.',
      'Zasvorkuj arteriální linku (prevence masivního retrográdního zkratu z aorty do žíly u VA-ECMO!).',
      'Vyjmi hlavici pumpy z motorové jednotky a nasaď ji na ruční kliku (Hand Crank).',
      'Sejmi svorku a toč ruční klikou plynule ve směru šipky (cca 60–90 ot./min dle průtokoměru).',
      'Připrav záložní konzoli k výměně.',
    ],
  },
];
