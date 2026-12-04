import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import { createSync } from '../src/sync.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { GARDENS_WIDGET, WIDGETS, WIDGET_ACTIONS } from '../src/widgets.js';
import { buildDevice, featureIds } from '../src/devices/garden.js';

const config = normalizeConfig({ email: 'a@b.c', password: 'pw' });

function setup(initial) {
  const gladys = createFakeGladys();
  let gardens = initial;
  const sync = createSync(gladys, {
    getConfig: () => config,
    createClient: () => ({ listGardens: async () => gardens }),
  });
  return { gladys, sync, set: (g) => (gardens = g) };
}

const garden = (over = {}) => ({
  id: 'g1',
  name: 'Kitchen',
  plant: '',
  waterLevel: 80,
  lightOn: true,
  ...over,
});

test('Gladys accepts the discovery payload and every feature has its columns', async () => {
  const gladys = createFakeGladys();
  const device = buildDevice(gladys, garden());
  await gladys.publishDiscoveredDevices([device]);
  for (const f of device.features) {
    assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
    assert.equal(typeof f.read_only, 'boolean');
    assert.equal(typeof f.has_feedback, 'boolean');
  }
});

test('the external id comes from the garden id, not its name', () => {
  const gladys = createFakeGladys();
  assert.equal(
    featureIds(gladys, garden({ name: 'A' })).device,
    featureIds(gladys, garden({ name: 'B' })).device,
  );
});

test('refresh publishes devices once and states each time', async () => {
  const { gladys, sync } = setup([garden()]);
  await sync.refresh();
  await sync.refresh();
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  const f = featureIds(gladys, garden());
  assert.equal(gladys.fake.lastState(f.waterLevel), 80);
  assert.equal(gladys.fake.lastState(f.light), 1);
});

test('water_low and water_refilled fire on the edge only, never at the first read', async () => {
  const { gladys, sync, set } = setup([garden({ waterLevel: 10 })]);
  await sync.refresh();
  assert.equal(gladys.fake.sceneEvents.length, 0, 'baseline: no event');
  set([garden({ waterLevel: 90 })]);
  await sync.refresh();
  set([garden({ waterLevel: 15 })]);
  await sync.refresh();
  set([garden({ waterLevel: 12 })]);
  await sync.refresh();
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    ['water_refilled', 'water_low'],
  );
  assert.deepEqual(gladys.fake.sceneEvents[1].data, {
    device: featureIds(gladys, garden()).device,
    garden: 'Kitchen',
    water_level: 15,
  });
});

test('refresh_gardens returns the declared outputs', async () => {
  const { sync } = setup([garden(), garden({ id: 'g2', waterLevel: 5 })]);
  const out = await SCENE_ACTIONS.refresh_gardens(undefined, { sync, config });
  assert.deepEqual(out, { gardens: 2, low_water: 1 });
});

test('the gardens widget content is valid and bound to published features', async () => {
  const { gladys, sync } = setup([garden()]);
  await sync.refresh();
  const content = await WIDGETS[GARDENS_WIDGET].get(gladys, { sync, config });
  assert.deepEqual(validateWidgetContent(content), []);
  const ids = new Set(Object.values(featureIds(gladys, garden())));
  for (const c of content.components.filter((x) => x.device_feature)) {
    assert.ok(ids.has(c.device_feature));
  }
});

test('the empty widget explains itself, and its refresh button answers a toast', async () => {
  const { gladys, sync } = setup([]);
  const content = await WIDGETS[GARDENS_WIDGET].get(gladys, { sync, config });
  assert.deepEqual(validateWidgetContent(content), []);
  const message = await WIDGETS[GARDENS_WIDGET].action(gladys, {
    actionKey: WIDGET_ACTIONS.REFRESH,
    sync,
  });
  assert.ok(message.en && message.fr && message.de && message.es);
  await assert.rejects(WIDGETS[GARDENS_WIDGET].action(gladys, { actionKey: 'x', sync }), /Unknown/);
});
