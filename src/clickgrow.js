// -----------------------------------------------------------------------------
// Click & Grow cloud client.
//
// The service has no public, documented API: the endpoints below follow the
// REST shape the mobile app uses as far as we know it, and are the ONLY place
// to adjust if the cloud differs. Everything else (devices, scenes, widgets)
// consumes the normalized garden shape returned by `listGardens`:
//   { id, name, plant, waterLevel (0-100), lightOn (boolean) }
//
// The token lives in memory only; the password is never logged.
// -----------------------------------------------------------------------------

export const API_URL = 'https://api.clickandgrow.com/v1';
const REQUEST_TIMEOUT_MS = 15_000;

export class ClickGrowError extends Error {
  constructor(message, { status } = {}) {
    super(message);
    this.name = 'ClickGrowError';
    this.status = status;
  }
}

const clampPercent = (value) => Math.min(100, Math.max(0, Math.round(Number(value))));

/** Normalize one garden of the cloud answer; undefined when it has no id. */
export function normalizeGarden(raw) {
  const id = raw?.id ?? raw?.garden_id;
  if (id === undefined || id === null || id === '') {
    return undefined;
  }
  const level = Number(raw.water_level ?? raw.waterLevel);
  return {
    id: String(id),
    name: String(raw.name ?? `Garden ${id}`),
    plant: raw.plant_name ? String(raw.plant_name) : '',
    waterLevel: Number.isFinite(level) ? clampPercent(level) : 0,
    lightOn: Boolean(raw.light_on ?? raw.lightOn),
  };
}

/**
 * @param {{ email: string, password: string }} credentials
 * @param {{ fetch?: typeof fetch, baseUrl?: string }} [options] `fetch` is
 *   injectable: the tests never touch the network.
 */
export function createClient(
  { email, password },
  { fetch = globalThis.fetch, baseUrl = API_URL } = {},
) {
  let token;

  async function request(path, init = {}) {
    let response;
    try {
      response = await fetch(`${baseUrl}${path}`, {
        ...init,
        headers: {
          'content-type': 'application/json',
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (err) {
      throw new ClickGrowError(`Click & Grow unreachable: ${err.message}`);
    }
    if (!response.ok) {
      throw new ClickGrowError(`Click & Grow answered HTTP ${response.status}`, {
        status: response.status,
      });
    }
    return response.json();
  }

  async function login() {
    if (!email || !password) {
      throw new ClickGrowError('Email and password are required');
    }
    const body = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (!body?.token) {
      throw new ClickGrowError('Click & Grow did not return a session token');
    }
    token = body.token;
  }

  return {
    login,
    /** List the gardens of the account, logging in (again) when needed. */
    async listGardens() {
      if (!token) {
        await login();
      }
      let body;
      try {
        body = await request('/gardens');
      } catch (err) {
        if (err.status !== 401) {
          throw err;
        }
        // Expired session: one fresh login, then one retry.
        await login();
        body = await request('/gardens');
      }
      return (body?.gardens ?? []).map(normalizeGarden).filter(Boolean);
    },
  };
}
