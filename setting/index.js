/* global AppSettingsPage, Section, Select, Text */
// Strona ustawień w aplikacji Zepp na telefonie.
// Zapisuje wybór do settingsStorage pod kluczami slot_<id>; resztą zajmuje się
// app-side/index.js (Side Service), które wysyła konfigurację na zegarek.
import { SLOTS, ARC_SLOT, ARC_AUTO, FIELDS } from '../shared/catalog'

AppSettingsPage({
  build(props) {
    const store = props.settingsStorage

    const picker = (slot, fields) =>
      Select({
        label: slot.label,
        options: fields.map((f) => ({ name: f.label, value: f.id })),
        selectedValue: store.getItem('slot_' + slot.id) || slot.def,
        onChange: (v) => store.setItem('slot_' + slot.id, Array.isArray(v) ? v[0] : v)
      })

    return Section({}, [
      Text({ label: 'Pola tarczy', bold: true }),
      ...SLOTS.map((slot) => picker(slot, FIELDS)),
      picker(ARC_SLOT, [ARC_AUTO].concat(FIELDS.filter((f) => f.arc)))
    ])
  }
})
