export interface ContactItem {
  role: string;
  department: string;
  phone: string;
  note?: string;
}

export const EMERGENCY_CONTACTS: ContactItem[] = [
  {
    role: 'Služba Perfuzionista',
    department: 'Mimotělní oběh / Sály',
    phone: '+420000000001',
    note: '24/7 příslužba ECMO',
  },
  {
    role: 'Kardiochirurg – Příslužba',
    department: 'Kardiochirurgická klinika',
    phone: '+420000000002',
    note: 'Kanylace / Chirurgická revize',
  },
  {
    role: 'Intervenční kardiolog',
    department: 'Katetrizační sál (Angio)',
    phone: '+420000000003',
    note: 'ECPR / PCI / Distální perfuze',
  },
  {
    role: 'Vedoucí ECMO JIP',
    department: 'ARO / Kardiologická JIP',
    phone: '+420000000004',
  },
  {
    role: 'Krevní banka – Statim',
    department: 'Transfuzní oddělení',
    phone: '+420000000005',
    note: 'Objednávka EBR, ČMP, Trombo',
  },
  {
    role: 'Biomedicínský technik',
    department: 'Servis přístrojů',
    phone: '+420000000006',
    note: 'Porucha konzole / ohřívače',
  },
];
