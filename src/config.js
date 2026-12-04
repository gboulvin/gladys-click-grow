// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// the manifest. DEFAULT_CONFIG mirrors the manifest defaults (checked by
// test/manifest.test.js); normalizeConfig spares the rest of the code any
// `undefined`.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  // Seconds between two refreshes of the gardens (the cloud is polled, never
  // hammered: one minute minimum).
  poll_frequency: 300,
  // Water level (%) under which the `water_low` scene trigger fires.
  low_water_threshold: 20,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const number = (key) => {
    const value = Number(raw[key] ?? DEFAULT_CONFIG[key]);
    return Number.isFinite(value) ? value : DEFAULT_CONFIG[key];
  };
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: typeof raw.email === 'string' ? raw.email.trim() : '',
    password: typeof raw.password === 'string' ? raw.password : '',
    poll_frequency: Math.max(60, number('poll_frequency')),
    low_water_threshold: Math.min(100, Math.max(0, number('low_water_threshold'))),
  };
}
