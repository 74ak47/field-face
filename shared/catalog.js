// Lista pól i slotów. Używana zarówno przez tarczę (zegarek), jak i przez
// stronę ustawień (telefon), więc nie może importować nic z @zos/*.
 
// Sloty tekstowe. labeled=true -> pokazuje "ETYKIETA: wartość", false -> samą wartość.
export const SLOTS = [
  { id: 'top',     label: 'Pole górne',        def: 'steps',        labeled: true },
  { id: 'weather', label: 'Linia nad zegarem', def: 'weather',      labeled: true },
  { id: 'bottom',  label: 'Pole dolne',        def: 'recovery',     labeled: true },
  { id: 'left1',   label: 'Lewe górne',        def: 'battery',      labeled: false },
  { id: 'left2',   label: 'Lewe dolne',        def: 'distance',     labeled: false },
  { id: 'right1',  label: 'Prawe górne',       def: 'heart',        labeled: false },
  { id: 'right2',  label: 'Prawe dolne',       def: 'calories',     labeled: false }
]
 
// Łuk postępu to osobny slot: pokazuje tylko pola z flagą arc.
export const ARC_SLOT = { id: 'arc', label: 'Łuk postępu', def: 'auto' }
export const ARC_AUTO = { id: 'auto', label: 'Jak pole górne' }
 
// arc: true -> pole potrafi podać postęp 0..1 do łuku
export const FIELDS = [
  { id: 'steps',        label: 'Kroki',            arc: true },
  { id: 'heart',        label: 'Tętno',            arc: true },
  { id: 'battery',      label: 'Bateria',          arc: true },
  { id: 'hybridcharge', label: 'HybridCharge (może być niedostępny)', arc: true },
  { id: 'calories',     label: 'Kalorie',          arc: true },
  { id: 'distance',     label: 'Dystans (km)' },
  { id: 'stand',        label: 'Wstawanie',        arc: true },
  { id: 'pai',          label: 'PAI',              arc: true },
  { id: 'spo2',         label: 'SpO2' },
  { id: 'stress',       label: 'Stres' },
  { id: 'recovery',     label: 'Czas regeneracji' },
  { id: 'trainload',    label: 'Obciążenie treningowe' },
  { id: 'vo2max',       label: 'VO2 Max' },
  { id: 'sleep',        label: 'Wynik snu',        arc: true },
  { id: 'weather',      label: 'Pogoda (max/min)' },
  { id: 'none',         label: '(puste)' }
]
 
export const WEEKDAYS = [
  'Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'
]
 