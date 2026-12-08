// Układ pod T-Rex 3 Pro 48 mm (ekran okrągły 480 x 480).
// Wszystkie liczby w jednym miejscu, żeby łatwo je dostrajać w symulatorze.

export const SCREEN = 480

export const COLORS = {
  text: 0xb8b59f, // khaki jak na referencji
  dim: 0x6e6c5d, // pierścienie i linie
  accent: 0xf2481b // łuk postępu
}

// Kąt 0 łuku. Jeśli na symulatorze łuk zaczyna się nie od godziny 12,
// przesuń tę wartość (np. -90 albo 90).
export const ARC_ORIGIN = 0
// Maksymalny zakres łuku (stopnie). Na referencji ok. 150.
export const ARC_SPAN = 150

export const RINGS = [
  { x: 6, y: 6, w: 468, h: 468, line_width: 2 }, // zewnętrzny
  { x: 75, y: 75, w: 330, h: 330, line_width: 2 } // wewnętrzny
]

export const ARC_BOX = { x: 14, y: 14, w: 452, h: 452, line_width: 10 }

export const LINES = [
  { x: 88, y: 152, w: 304, h: 2 },
  { x: 88, y: 318, w: 304, h: 2 }
]

// align: 'left' | 'center' | 'right'
export const SLOT_BOX = {
  top:     { x: 60,  y: 40,  w: 360, h: 44, size: 34, align: 'center' },
  weather: { x: 90,  y: 108, w: 300, h: 40, size: 26, align: 'center' },
  bottom:  { x: 70,  y: 394, w: 340, h: 36, size: 26, align: 'center' },
  left1:   { x: 26,  y: 180, w: 56,  h: 44, size: 26, align: 'left' },
  left2:   { x: 26,  y: 262, w: 56,  h: 44, size: 26, align: 'left' },
  right1:  { x: 398, y: 180, w: 56,  h: 44, size: 26, align: 'right' },
  right2:  { x: 398, y: 262, w: 56,  h: 44, size: 26, align: 'right' }
}

export const TIME_BOX = { x: 90, y: 152, w: 300, h: 164, size: 100 }
export const WEEKDAY_BOX = { x: 90, y: 322, w: 300, h: 34, size: 30 }
export const DAY_BOX = { x: 90, y: 354, w: 300, h: 36, size: 34 }
