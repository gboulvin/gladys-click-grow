// -----------------------------------------------------------------------------
// Scene actions. `refresh_gardens` re-reads the cloud now and returns scalar
// outputs, declared in the manifest. Throwing fails this action only.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async refresh_gardens(_gladys, { sync, config }) {
    logger.info('Scene action refresh_gardens');
    const gardens = await sync.refresh();
    return {
      gardens: gardens.length,
      low_water: gardens.filter((g) => g.waterLevel <= config.low_water_threshold).length,
    };
  },
};
