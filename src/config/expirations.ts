export interface ExpirationItem {
  id: string;
  name: string;
  location: string;
  quantity: string;
  expiryDate: string; // formát YYYY-MM-DD
}

export const DEFAULT_EXPIRATIONS: ExpirationItem[] = [
  {
    id: '1',
    name: 'Heparin Léčiva 5000 IU/ml (5×1 ml)',
    location: 'ECMO kufr – šuplík 1',
    quantity: '2 balení',
    expiryDate: '2027-06-30',
  },
  {
    id: '2',
    name: 'Noradrenalin Léčiva 1 mg/ml (5×1 ml)',
    location: 'ECMO kufr – šuplík 1',
    quantity: '3 balení',
    expiryDate: '2027-01-15',
  },
  {
    id: '3',
    name: 'Oxygenátor + Pumpa (HLS / Cardiohelp set)',
    location: 'ECMO vozík – spodní police',
    quantity: '2 sety',
    expiryDate: '2027-09-01',
  },
  {
    id: '4',
    name: 'Arteriální kanyla 17 Fr + 19 Fr',
    location: 'ECMO vozík – boční koš',
    quantity: '1 + 1 ks',
    expiryDate: '2027-03-20',
  },
  {
    id: '5',
    name: 'Venózní kanyla 23 Fr + 25 Fr',
    location: 'ECMO vozík – boční koš',
    quantity: '1 + 1 ks',
    expiryDate: '2027-04-10',
  },
];
