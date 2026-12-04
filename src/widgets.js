// -----------------------------------------------------------------------------
// Dashboard widget `gardens`: live water level and light of every garden, plus
// a refresh button. Gauges and values are bound to device features, so they
// follow the published states in real time.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { featureIds } from './devices/garden.js';

const logger = createLogger({ name: 'widgets' });

export const GARDENS_WIDGET = 'gardens';
export const WIDGET_ACTIONS = { REFRESH: 'refresh' };

// The core keeps a limited number of components per widget: show 3 gardens.
const MAX_GARDENS = 3;

export const WIDGETS = {
  [GARDENS_WIDGET]: {
    async get(gladys, { sync, config }) {
      logger.debug('onWidgetGet <- gardens');
      const gardens = sync.getGardens().slice(0, MAX_GARDENS);
      const components = [];
      if (gardens.length === 0) {
        components.push({
          type: 'text',
          variant: 'body',
          text: {
            en: 'No garden yet: check the account in the integration settings.',
            fr: "Aucun jardin pour l'instant : vérifiez le compte dans la configuration.",
            de: 'Noch kein Garten: Konto in den Einstellungen prüfen.',
            es: 'Aún no hay jardín: revisa la cuenta en los ajustes.',
          },
        });
      }
      for (const garden of gardens) {
        const f = featureIds(gladys, garden);
        const low = garden.waterLevel <= config.low_water_threshold;
        components.push(
          {
            type: 'gauge',
            label: garden.name,
            icon: 'droplet',
            device_feature: f.waterLevel,
            color: low ? WIDGET_COLORS.DANGER : WIDGET_COLORS.INFO,
          },
          {
            type: 'value',
            label: {
              en: 'Grow light',
              fr: 'Lampe de culture',
              de: 'Pflanzenlicht',
              es: 'Luz de cultivo',
            },
            icon: 'sun',
            device_feature: f.light,
          },
        );
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: WIDGET_ACTIONS.REFRESH },
      });
      // Tiles are live; the TTL only covers the garden list and the low color.
      return { ttl_seconds: 300, components };
    },

    async action(_gladys, { actionKey, sync }) {
      logger.info(`onWidgetAction <- gardens.${actionKey}`);
      if (actionKey === WIDGET_ACTIONS.REFRESH) {
        const gardens = await sync.refresh();
        return {
          en: `${gardens.length} garden(s) refreshed.`,
          fr: `${gardens.length} jardin(s) actualisé(s).`,
          de: `${gardens.length} Garten/Gärten aktualisiert.`,
          es: `${gardens.length} jardín(es) actualizado(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull the widgets now (fire-and-forget). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
