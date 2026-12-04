// -----------------------------------------------------------------------------
// Entry point of the Click & Grow integration: SDK wiring only. Handlers are
// registered BEFORE connect(); the logic lives in src/.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { createSync } from './src/sync.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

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

gladys.on('connected', async () => {
  config = normalizeConfig(await gladys.getConfig());
  await refreshAndReport();
  startPolling();
});

gladys.on('disconnected', stopPolling);

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  stopPolling();
});

logger.info('Starting the Click & Grow integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
