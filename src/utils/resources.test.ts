import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampCountingNumber,
  describeQuantityEs,
  getRoutineProgress,
  toggleRoutineStep,
} from './resources';

test('toggleRoutineStep adds and removes steps while keeping order', () => {
  let completed: number[] = [];
  completed = toggleRoutineStep(completed, 3);
  completed = toggleRoutineStep(completed, 1);
  assert.deepEqual(completed, [1, 3]);

  completed = toggleRoutineStep(completed, 1);
  assert.deepEqual(completed, [3]);
});

test('getRoutineProgress reports accurate counts, percentage, and completion flag', () => {
  const partial = getRoutineProgress([1, 2, 4], 5);
  assert.equal(partial.completedCount, 3);
  assert.equal(partial.percentage, 60);
  assert.equal(partial.isComplete, false);

  const complete = getRoutineProgress([1, 2, 3, 4, 5], 5);
  assert.equal(complete.completedCount, 5);
  assert.equal(complete.percentage, 100);
  assert.equal(complete.isComplete, true);
});

test('clampCountingNumber and describeQuantityEs handle boundaries and Spanish pluralization', () => {
  assert.equal(clampCountingNumber(0), 1);
  assert.equal(clampCountingNumber(15), 10);
  assert.equal(clampCountingNumber(7), 7);

  const one = describeQuantityEs(1);
  assert.equal(one.word, 'Uno');
  assert.equal(one.objectsLabel, '1 objeto');

  const seven = describeQuantityEs(7);
  assert.equal(seven.word, 'Siete');
  assert.equal(seven.objectsLabel, '7 objetos');
});
