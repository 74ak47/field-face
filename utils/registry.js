// Rejestr pól danych. Każde pole = klasa czujnika z @zos/sensor + sposób odczytu
// + formatowanie. Dodanie nowego typu danych to jeden wpis w PROVIDERS
// (oraz jedna linijka w shared/catalog.js, żeby pojawił się w ustawieniach).
//
// Import "* as sensors" jest celowy: jeśli klasa czujnika nie istnieje na tym
// zegarku/API, pole pokaże "N/A" zamiast wywalić całą tarczę.
import * as sensors from '@zos/sensor'
 
const clamp01 = (x) =>
  typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(1, x)) : 0
 
// Wyciąga liczbę z wyniku, który bywa liczbą albo obiektem {value|score|current}
const val = (r) => {
  if (r && typeof r === 'object') {
    if (r.value !== undefined) return r.value
    if (r.score !== undefined) return r.score
    if (r.current !== undefined) return r.current
    return null
  }
  return r
}
 
function instantiate(names) {
  for (const n of names) {
    const C = sensors[n]
    if (typeof C === 'function') {
      try {
        return new C()
      } catch (e) {
        console.log('[field] ' + n + ' constructor error: ' + e)
      }
    } else {
      console.log('[field] ' + n + ' not exported (typeof ' + typeof C + ')')
    }
  }
  return null
}
 
// Lista wszystkiego, co faktycznie eksportuje @zos/sensor na tym zegarku.
// Wołana przy starcie tarczy (patrz DEBUG w watchface/index.js).
export function discoverSensors() {
  try {
    return Object.keys(sensors)
  } catch (e) {
    return []
  }
}
 
const PROVIDERS = {
  steps: {
    short: 'KROKI',
    sensors: ['Step'],
    events: ['onChange'],
    read: (s) => s.getCurrent(),
    fmt: (v) => String(v),
    progress: (s) => s.getCurrent() / (s.getTarget() || 10000)
  },
  heart: {
    short: 'PULS',
    sensors: ['HeartRate'],
    events: ['onCurrentChange'],
    read: (s) => s.getCurrent(),
    fmt: (v) => (v > 0 ? String(v) : '--'),
    progress: (s) => s.getCurrent() / 200
  },
  battery: {
    short: 'BATERIA',
    sensors: ['Battery'],
    events: ['onChange'],
    read: (s) => s.getCurrent(),
    fmt: (v) => v + '%',
    progress: (s) => s.getCurrent() / 100
  },
  calories: {
    short: 'KCAL',
    sensors: ['Calorie'],
    events: ['onChange'],
    read: (s) => s.getCurrent(),
    fmt: (v) => String(v),
    progress: (s) => s.getCurrent() / (s.getTarget() || 500)
  },
  distance: {
    short: 'KM',
    sensors: ['Distance'],
    events: ['onChange'],
    read: (s) => s.getCurrent(), // metry
    fmt: (v) => (v / 1000).toFixed(1)
  },
  stand: {
    short: 'STANIE',
    sensors: ['Stand'],
    events: ['onChange'],
    read: (s) => s.getCurrent(),
    fmt: (v) => String(v),
    progress: (s) => s.getCurrent() / (s.getTarget() || 12)
  },
  // --- poniżej: nazwy klas/metod do potwierdzenia w symulatorze (patrz log DEBUG) ---
  pai: {
    short: 'PAI',
    sensors: ['Pai'],
    events: ['onChange'],
    read: (s) => s.getTotal(),
    fmt: (v) => String(Math.round(v)),
    progress: (s) => s.getTotal() / 100
  },
  spo2: {
    short: 'SPO2',
    sensors: ['BloodOxygen'],
    events: ['onChange'],
    read: (s) => val(s.getCurrent()),
    fmt: (v) => (v > 0 ? v + '%' : '--')
  },
  stress: {
    short: 'STRES',
    sensors: ['Stress'],
    events: ['onChange'],
    read: (s) => val(s.getCurrent()),
    fmt: (v) => String(v)
  },
  // HybridCharge: nie wiem, jak API nazywa tę klasę, więc próbuję kilku nazw.
  // "N/A" na tarczy = żadna z nich nie istnieje (sprawdź log discoverSensors).
  hybridcharge: {
    short: 'HYBRIDCHARGE',
    sensors: ['HybridCharge', 'BioCharge', 'Readiness'],
    events: ['onChange'],
    read: (s) => val(typeof s.getCurrent === 'function' ? s.getCurrent() : s.getValue()),
    fmt: (v) => String(Math.round(v)),
    progress: (s) =>
      val(typeof s.getCurrent === 'function' ? s.getCurrent() : s.getValue()) / 100
  },
  // Workout.getStatus() -> { vo2Max, trainingLoad, fullRecoveryTime } (API 3.0+).
  // Jednostki w dokumentacji nie są podane, więc pokazujemy surową liczbę.
  recovery: {
    short: 'REGEN.',
    sensors: ['Workout'],
    events: [],
    read: (s) => {
      const st = s.getStatus()
      return st ? st.fullRecoveryTime : null
    },
    fmt: (v) => String(v)
  },
  trainload: {
    short: 'OBCIĄŻ.',
    sensors: ['Workout'],
    events: [],
    read: (s) => {
      const st = s.getStatus()
      return st ? st.trainingLoad : null
    },
    fmt: (v) => String(Math.round(v))
  },
  vo2max: {
    short: 'VO2MAX',
    sensors: ['Workout'],
    events: [],
    read: (s) => {
      const st = s.getStatus()
      return st ? st.vo2Max : null
    },
    fmt: (v) => String(Math.round(v))
  },
  // Sleep.getInfo() -> { score, deepTime, totalTime, ... }
  sleep: {
    short: 'SEN',
    sensors: ['Sleep'],
    events: [],
    read: (s) => {
      const i = s.getInfo()
      return i ? i.score : null
    },
    fmt: (v) => String(v),
    progress: (s) => {
      const i = s.getInfo()
      return i ? i.score / 100 : 0
    }
  },
  weather: {
    short: 'POGODA',
    sensors: ['Weather'],
    events: [],
    read: (s) => {
      const w = s.getForecastWeather()
      const d = w && w.forecastData && w.forecastData.data && w.forecastData.data[0]
      return d ? 'H ' + d.high + '°/L ' + d.low + '°' : null
    },
    fmt: (v) => v
  }
}
 
const EMPTY = {
  id: 'none',
  short: '',
  text: () => '',
  progress: () => 0,
  subscribe: () => {},
  dispose: () => {}
}
 
export function createField(id) {
  const p = PROVIDERS[id]
  if (!p) return EMPTY
 
  const inst = instantiate(p.sensors)
  const subs = [] // {evt, cb}
 
  return {
    id,
    short: p.short,
    available: !!inst,
 
    text() {
      if (!inst) return 'N/A'
      try {
        const v = p.read(inst)
        if (v === null || v === undefined || (typeof v === 'number' && isNaN(v))) return '--'
        return p.fmt(v)
      } catch (e) {
        return '--'
      }
    },
 
    progress() {
      if (!inst || !p.progress) return 0
      try {
        return clamp01(p.progress(inst))
      } catch (e) {
        return 0
      }
    },
 
    // Reaguje na zdarzenia czujnika (natychmiastowa aktualizacja).
    // Dodatkowo tarcza odświeża wszystko co minutę.
    subscribe(cb) {
      if (!inst) return
      for (const evt of p.events) {
        if (typeof inst[evt] === 'function') {
          try {
            inst[evt](cb)
            subs.push({ evt, cb })
          } catch (e) {
            // czujnik bez tego zdarzenia, pomijamy
          }
        }
      }
    },
 
    dispose() {
      if (!inst) return
      for (const { evt, cb } of subs) {
        const off = 'off' + evt.slice(2)
        if (typeof inst[off] === 'function') {
          try {
            inst[off](cb)
          } catch (e) {
            // ignoruj
          }
        }
      }
      subs.length = 0
    }
  }
}
 