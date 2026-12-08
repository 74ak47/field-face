import * as hmUI from '@zos/ui'
import { Time } from '@zos/sensor'
import { SLOTS, WEEKDAYS } from '../shared/catalog'
import { createField, discoverSensors } from '../utils/registry'
import { loadConfig, saveConfig, nextField, resolveArcField } from '../utils/config'
import {
  COLORS,
  RINGS,
  ARC_BOX,
  ARC_ORIGIN,
  ARC_SPAN,
  LINES,
  SLOT_BOX,
  TIME_BOX,
  WEEKDAY_BOX,
  DAY_BOX
} from '../utils/layout'
 
// true -> przy starcie wypisuje do logu wszystko, co eksportuje @zos/sensor.
// To najprostszy sposób sprawdzenia, czy HybridCharge i inne dane są dostępne.
const DEBUG = false
 
const ALIGN = {
  left: hmUI.align.LEFT,
  center: hmUI.align.CENTER_H,
  right: hmUI.align.RIGHT
}
 
let cfg = null
let time = null
let timeText = null
let weekdayText = null
let dayText = null
let arcWidget = null
const slotWidgets = {} // slotId -> widget tekstowy
const bound = {} // slotId -> { field, refresh }
let arcBound = null // { field, fieldId }
 
const pad = (n) => (n < 10 ? '0' + n : String(n))
 
function renderSlot(slot, field) {
  const v = field.text()
  if (field.id === 'none') return ''
  return slot.labeled && field.short ? field.short + ': ' + v : v
}
 
function bindSlot(slot) {
  if (bound[slot.id]) bound[slot.id].field.dispose()
  const field = createField(cfg[slot.id])
  const refresh = () => {
    slotWidgets[slot.id].setProperty(hmUI.prop.TEXT, renderSlot(slot, field))
  }
  field.subscribe(refresh)
  bound[slot.id] = { field, refresh }
  refresh()
}
 
function refreshArc() {
  if (!arcBound || !arcWidget) return
  const p = arcBound.field.progress()
  arcWidget.setProperty(hmUI.prop.MORE, {
    start_angle: ARC_ORIGIN,
    end_angle: ARC_ORIGIN + Math.round(ARC_SPAN * p)
  })
}
 
function bindArc() {
  if (arcBound) arcBound.field.dispose()
  const fieldId = resolveArcField(cfg)
  const field = createField(fieldId)
  field.subscribe(refreshArc)
  arcBound = { field, fieldId }
  refreshArc()
}
 
function updateTime() {
  const d = new Date()
  timeText.setProperty(hmUI.prop.TEXT, pad(d.getHours()) + ':' + pad(d.getMinutes()))
  weekdayText.setProperty(hmUI.prop.TEXT, WEEKDAYS[d.getDay()])
  dayText.setProperty(hmUI.prop.TEXT, String(d.getDate()))
}
 
// Co minutę: czas, odświeżenie pól i sprawdzenie, czy konfiguracja się zmieniła
// (np. przyszła z telefonu i została zapisana w LocalStorage).
function tick() {
  updateTime()
  const fresh = loadConfig()
  SLOTS.forEach((slot) => {
    if (fresh[slot.id] !== cfg[slot.id]) {
      cfg[slot.id] = fresh[slot.id]
      bindSlot(slot)
    } else {
      bound[slot.id].refresh()
    }
  })
  if (fresh.arc !== cfg.arc || resolveArcField(fresh) !== arcBound.fieldId) {
    cfg.arc = fresh.arc
    bindArc()
  } else {
    refreshArc()
  }
}
 
function drawStatic() {
  RINGS.forEach((r) =>
    hmUI.createWidget(hmUI.widget.ARC, {
      x: r.x,
      y: r.y,
      w: r.w,
      h: r.h,
      start_angle: 0,
      end_angle: 360,
      line_width: r.line_width,
      color: COLORS.dim
    })
  )
  LINES.forEach((l) =>
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: l.x,
      y: l.y,
      w: l.w,
      h: l.h,
      color: COLORS.dim
    })
  )
  arcWidget = hmUI.createWidget(hmUI.widget.ARC, {
    x: ARC_BOX.x,
    y: ARC_BOX.y,
    w: ARC_BOX.w,
    h: ARC_BOX.h,
    start_angle: ARC_ORIGIN,
    end_angle: ARC_ORIGIN,
    line_width: ARC_BOX.line_width,
    color: COLORS.accent
  })
}
 
function textWidget(box, align) {
  return hmUI.createWidget(hmUI.widget.TEXT, {
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
    text: '',
    text_size: box.size,
    color: COLORS.text,
    align_h: align,
    align_v: hmUI.align.CENTER_V,
    text_style: hmUI.text_style.NONE
  })
}
 
WatchFace({
  onInit() {
    if (DEBUG) {
      // Konsola symulatora ucina długie linie, więc wypisujemy po 6 nazw naraz.
      const names = discoverSensors()
      for (let i = 0; i < names.length; i += 6) {
        console.log('[exports] ' + names.slice(i, i + 6).join(', '))
      }
    }
  },
 
  build() {
    cfg = loadConfig()
    drawStatic()
 
    timeText = textWidget(TIME_BOX, hmUI.align.CENTER_H)
    weekdayText = textWidget(WEEKDAY_BOX, hmUI.align.CENTER_H)
    dayText = textWidget(DAY_BOX, hmUI.align.CENTER_H)
 
    SLOTS.forEach((slot) => {
      const box = SLOT_BOX[slot.id]
      const w = textWidget(box, ALIGN[box.align])
      slotWidgets[slot.id] = w
      // Dotknięcie pola = następny typ danych z listy (działa bez telefonu).
      w.addEventListener(hmUI.event.CLICK_UP, () => {
        cfg[slot.id] = nextField(slot.id, cfg[slot.id])
        saveConfig(cfg)
        bindSlot(slot)
        if (slot.id === 'top') bindArc() // łuk w trybie "auto" idzie za polem górnym
      })
      bindSlot(slot)
    })
 
    bindArc()
    updateTime()
 
    time = new Time()
    time.onPerMinute(tick)
  },
 
  onDestroy() {
    if (time) time.offPerMinute(tick)
    SLOTS.forEach((slot) => bound[slot.id] && bound[slot.id].field.dispose())
    if (arcBound) arcBound.field.dispose()
  }
})
 