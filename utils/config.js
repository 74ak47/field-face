// Konfiguracja pól: co jest w którym slocie. Trzymana w LocalStorage zegarka.
import { LocalStorage } from '@zos/storage'
import { SLOTS, ARC_SLOT, ARC_AUTO, FIELDS } from '../shared/catalog'
 
const KEY = 'slots_v2' // zmiana numeru kasuje zapisane wcześniej ustawienia
 
let storage = null
try {
  storage = new LocalStorage()
} catch (e) {
  storage = null
}
let memory = null // awaryjnie, gdyby storage nie działał
 
export function defaults() {
  const d = {}
  SLOTS.forEach((s) => (d[s.id] = s.def))
  d[ARC_SLOT.id] = ARC_SLOT.def
  return d
}
 
export function loadConfig() {
  const cfg = defaults()
  try {
    const raw = storage ? storage.getItem(KEY) : memory
    if (raw) {
      const saved = JSON.parse(raw)
      Object.keys(cfg).forEach((k) => {
        if (saved[k]) cfg[k] = saved[k]
      })
    }
  } catch (e) {
    // uszkodzony zapis -> zostają domyślne
  }
  return cfg
}
 
export function saveConfig(cfg) {
  const raw = JSON.stringify(cfg)
  memory = raw
  try {
    if (storage) storage.setItem(KEY, raw)
  } catch (e) {
    // ignoruj
  }
}
 
// Dozwolone pola dla slotu (łuk: tylko pola z postępem + "auto")
export function optionsFor(slotId) {
  if (slotId === ARC_SLOT.id) {
    return [ARC_AUTO.id].concat(FIELDS.filter((f) => f.arc).map((f) => f.id))
  }
  return FIELDS.map((f) => f.id)
}
 
// Dotknięcie slotu na tarczy przełącza na następne pole z listy
export function nextField(slotId, current) {
  const opts = optionsFor(slotId)
  const i = opts.indexOf(current)
  return opts[(i + 1) % opts.length]
}
 
// Które pole faktycznie steruje łukiem
export function resolveArcField(cfg) {
  if (cfg.arc !== ARC_AUTO.id) return cfg.arc
  const top = FIELDS.find((f) => f.id === cfg.top)
  return top && top.arc ? top.id : 'steps'
}
 
// Wołane, gdy z telefonu (ustawienia -> Side Service) przyjdzie nowa konfiguracja.
// Przyjmuje {top:'heart', bottom:'steps', ...}; nieznane klucze są ignorowane.
export function applyRemote(partial) {
  const cfg = loadConfig()
  Object.keys(partial || {}).forEach((k) => {
    if (k in cfg) cfg[k] = partial[k]
  })
  saveConfig(cfg)
  return cfg
}
 