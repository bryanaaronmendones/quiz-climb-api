const { pointsFor } = require('../../src/services/gameplay.service');

const question = { time_limit_seconds: 20 };

test('a correct answer at 0 ms earns the maximum score', () => {
  expect(pointsFor(question, true, 0)).toBe(1000);
});

test('a correct answer at half the limit earns 750 points', () => {
  expect(pointsFor(question, true, 10000)).toBe(750);
});

test('a correct answer at the time limit earns 500 points', () => {
  expect(pointsFor(question, true, 20000)).toBe(500);
});

test('wrong and late answers earn no points', () => {
  expect(pointsFor(question, false, 0)).toBe(0);
  expect(pointsFor(question, true, 20001)).toBe(0);
});
