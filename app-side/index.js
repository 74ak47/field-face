/* global AppSideService, settings */
// Side Service działa w aplikacji Zepp na telefonie. Pilnuje zmian w ustawieniach
// i wysyła je na zegarek przez Bluetooth (ZML).
//
// UWAGA: strona zegarka (odbiór wiadomości CONFIG i wywołanie applyRemote z
// utils/config.js) NIE jest jeszcze podłączona. Do sprawdzenia, jak ZML działa
// dla tarcz. Do tego czasu pola zmienia się dotykiem na tarczy.
import { BaseSideService } from '@zeppos/zml/base-side'
import { SLOTS, ARC_SLOT } from '../shared/catalog'

const IDS = SLOTS.map((s) => s.id).concat(ARC_SLOT.id)

function collect() {
  const out = {}
  IDS.forEach((id) => {
    const v = settings.settingsStorage.getItem('slot_' + id)
    if (v) out[id] = v
  })
  return out
}

AppSideService(
  BaseSideService({
    onInit() {
      settings.settingsStorage.addListener('change', () => {
        this.call({ method: 'CONFIG', params: collect() })
      })
    },

    // Zegarek może sam zapytać o konfigurację (np. po starcie)
    onRequest(req, res) {
      if (req.method === 'GET_CONFIG') {
        res(null, { result: collect() })
      } else {
        res(null, { result: {} })
      }
    },

    onRun() {},
    onDestroy() {}
  })
)
