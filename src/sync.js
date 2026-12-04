// -----------------------------------------------------------------------------
// Garden synchronisation: read the cloud, publish devices and states, fire the
// scene triggers. The last gardens read are kept in memory for the widget and
// the scene action.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { createClient } from './clickgrow.js';
import {
  WATER_LOW_TRIGGER,
  WATER_REFILLED_TRIGGER,
  buildDevice,
  featureIds,
} from './devices/garden.js';

const logger = createLogger({ name: 'sync' });
const HEARTBEAT_MS = 30 * 60 * 1000;

/**
 * @param {import('@gladysassistant/integration-sdk').GladysIntegration} gladys
 * @param {{ getConfig: () => object, createClient?: typeof createClient }} deps
 */
export function createSync(gladys, { getConfig, createClient: makeClient = createClient }) {
  let client;
  let clientKey;
  let gardens = [];
  // Last "is the tank low" verdict per garden: a trigger fires on the EDGE only.
  const lowState = new Map();
  let knownIds = '';

  function clientFor(config) {
    const key = `${config.email}\n${config.password}`;
    if (!client || key !== clientKey) {
      client = makeClient({ email: config.email, password: config.password });
      clientKey = key;
    }
    return client;
  }

  async function refresh() {
    const config = getConfig();
    const fetched = await clientFor(config).listGardens();
    gardens = fetched;

    const ids = fetched
      .map((g) => g.id)
      .sort()
      .join(',');
    if (ids !== knownIds) {
      await gladys.publishDiscoveredDevices(fetched.map((g) => buildDevice(gladys, g)));
      knownIds = ids;
    }

    await gladys.publishChangedStates(
      fetched.flatMap((garden) => {
        const f = featureIds(gladys, garden);
        return [
          { device_feature_external_id: f.waterLevel, state: garden.waterLevel },
          { device_feature_external_id: f.light, state: garden.lightOn ? 1 : 0 },
        ];
      }),
      { heartbeat: HEARTBEAT_MS },
    );

    for (const garden of fetched) {
      const low = garden.waterLevel <= config.low_water_threshold;
      const before = lowState.get(garden.id);
      lowState.set(garden.id, low);
      // First sighting sets the baseline: a restart must not fire a trigger.
      if (before === undefined || before === low) {
        continue;
      }
      await gladys.publishSceneEvent(low ? WATER_LOW_TRIGGER : WATER_REFILLED_TRIGGER, {
        device: featureIds(gladys, garden).device,
        garden: garden.name,
        water_level: garden.waterLevel,
      });
    }
    logger.info(`Refreshed ${fetched.length} garden(s)`);
    return fetched;
  }

  return {
    refresh,
    getGardens: () => gardens,
    /** Forget the session and the baselines (credentials changed). */
    reset() {
      client = undefined;
      clientKey = undefined;
      knownIds = '';
      lowState.clear();
    },
  };
}
