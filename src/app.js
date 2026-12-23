// -----------------------------------------------------------------------------
// SDK wiring of the Click & Grow integration: every handler, registered BEFORE
// connect(). Kept apart from index.js so the tests can run it against the
// SDK's fake Gladys.
// -----------------------------------------------------------------------------

import { logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './config.js';
import { createSync } from './sync.js';
import { SCENE_ACTIONS } from './scenes.js';
import { WIDGETS, refreshWidgets } from './widgets.js';

/**
 * @param {import('@gladysassistant/integration-sdk').GladysIntegration} gladys
 */
export function registerHandlers(gladys) {
  let config = normalizeConfig();
  const sync = createSync(gladys, { getConfig: () => config });

  let timer;

  function stopPolling() {
    clearInterval(timer);
    timer = undefined;
  }

  // Refresh now, report the cloud status, and nudge the dashboards.
  async function refreshAndReport() {
    try {
      await sync.refresh();
      await gladys.setConnectionStatus(true);
      refreshWidgets(gladys);
    } catch (err) {
      logger.error('Refresh failed', err.message);
      await gladys
        .setConnectionStatus(false, {
          en: 'Click & Grow is unreachable or the account is refused.',
          fr: 'Click & Grow est injoignable ou le compte est refusé.',
          de: 'Click & Grow ist nicht erreichbar oder das Konto wird abgelehnt.',
          es: 'Click & Grow no responde o la cuenta es rechazada.',
        })
        .catch(() => {});
    }
  }

  function startPolling() {
    stopPolling();
    timer = setInterval(refreshAndReport, config.poll_frequency * 1000);
  }

  // Discovery: read the cloud and publish the gardens.
  gladys.onScanRequest(async () => {
    await sync.refresh();
  });

  // Manifest action: button of the Configuration screen.
  gladys.onAction('test_connection', async () => {
    const gardens = await sync.refresh();
    return {
      en: `Connected: ${gardens.length} garden(s) found.`,
      fr: `Connecté : ${gardens.length} jardin(s) trouvé(s).`,
      de: `Verbunden: ${gardens.length} Garten/Gärten gefunden.`,
      es: `Conectado: ${gardens.length} jardín(es) encontrado(s).`,
    };
  });

  for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
    gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config, sync }));
  }

  for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
    gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config, sync }));
    gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, config, sync }),
    );
  }

  gladys.onConfigUpdated(async (newConfig) => {
    config = normalizeConfig(newConfig);
    sync.reset();
    await refreshAndReport();
    startPolling();
  });

  // Nobody awaits this listener: an error escaping it would stop the container.
  // When Gladys refuses the read, the SDK still holds the configuration it read
  // just before emitting 'connected'.
  const onConnected = async () => {
    config = normalizeConfig(await gladys.getConfig().catch(() => gladys.config));
    await refreshAndReport();
    startPolling();
  };
  gladys.on('connected', () =>
    onConnected().catch((err) => logger.error(`Start failed: ${err.message}`)),
  );

  gladys.on('disconnected', stopPolling);

  gladys.handleShutdown((signal) => {
    logger.info(`Received ${signal} -> graceful shutdown`);
    stopPolling();
  });
}
