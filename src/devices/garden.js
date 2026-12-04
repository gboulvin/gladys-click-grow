// -----------------------------------------------------------------------------
// Device type: SMART GARDEN. One Gladys device per garden of the account.
//
// The external id is built from the garden id the cloud gives (never from its
// name, which the user can change): ids are forever.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'garden';

export const FEATURE = { WATER_LEVEL: 'water-level', LIGHT: 'light' };

// Scene trigger keys, as declared in the manifest (forever: scenes store them).
export const WATER_LOW_TRIGGER = 'water_low';
export const WATER_REFILLED_TRIGGER = 'water_refilled';
export const SCENE_TRIGGER_KEYS = [WATER_LOW_TRIGGER, WATER_REFILLED_TRIGGER];

export function featureIds(gladys, garden) {
  const ids = gladys.externalIds(DEVICE_TYPE, garden.id);
  return {
    device: ids.device,
    waterLevel: ids.feature(FEATURE.WATER_LEVEL),
    light: ids.feature(FEATURE.LIGHT),
  };
}

/** Discovery payload of one garden. No poll: the whole account is refreshed at once. */
export function buildDevice(gladys, garden) {
  const ids = featureIds(gladys, garden);
  return {
    name: garden.name,
    external_id: ids.device,
    should_poll: false,
    features: [
      {
        name: 'Water level',
        external_id: ids.waterLevel,
        category: DEVICE_FEATURE_CATEGORIES.LEVEL_SENSOR,
        type: DEVICE_FEATURE_TYPES.LEVEL_SENSOR.LIQUID_LEVEL_PERCENT,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Grow light',
        external_id: ids.light,
        category: DEVICE_FEATURE_CATEGORIES.LIGHT,
        type: DEVICE_FEATURE_TYPES.LIGHT.BINARY,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}
