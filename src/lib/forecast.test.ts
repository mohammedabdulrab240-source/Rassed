import test from 'node:test';
import assert from 'node:assert/strict';
import { buildForecastData } from './forecast';
import { MONTHLY_BILLS } from '../data/mockData';

test('forecast model is deterministic and produces expected horizons and beta', () => {
  const fixedDate = new Date(2026, 6, 15); // Wed Jul 15 2026
  const res1 = buildForecastData(fixedDate);
  const res2 = buildForecastData(fixedDate);

  assert.equal(res1.temps.length, 90);
  assert.equal(res1.temps[60], 46); // Tomorrow simulated weather
  assert.equal(res1.temps[89], 42);
  assert.equal(res1.electricity.history.length, 60);
  assert.equal(res1.electricity.forecast.length, 30);
  assert.equal(res1.water.forecast.length, 30);

  // Deterministic across calls
  assert.deepEqual(res1.electricity.forecast, res2.electricity.forecast);
  assert.deepEqual(res1.water.forecast, res2.water.forecast);

  // Electricity beta should be around 3.2
  assert.ok(res1.electricity.beta > 2.0 && res1.electricity.beta < 4.5, `Unexpected beta: ${res1.electricity.beta}`);

  // Parts sum equals forecast[h]
  for (let h = 0; h < 30; h++) {
    const p = res1.electricity.parts[h];
    const sum = p.base + p.wk + p.tr + p.te;
    assert.ok(Math.abs(sum - res1.electricity.forecast[h]) < 1e-9);
  }
});

test('May to July monthly bill comparison matches +289 AED (+40%) and top drivers', () => {
  const may = MONTHLY_BILLS[3];
  const jul = MONTHLY_BILLS[5];
  const diff = jul.totalAed - may.totalAed;
  const pct = Math.round((Math.abs(diff) / may.totalAed) * 100);

  assert.equal(may.totalAed, 721);
  assert.equal(jul.totalAed, 1010);
  assert.equal(diff, 289);
  assert.equal(pct, 40);

  assert.equal(jul.parts.leak - may.parts.leak, 125);
  assert.equal(jul.parts.ac - may.parts.ac, 79);
  assert.equal(jul.parts.base - may.parts.base, 35);
});
