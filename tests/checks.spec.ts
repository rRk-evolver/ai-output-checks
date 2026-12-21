import { test, expect } from '@playwright/test';
import { groundingCheck, formatCheck, overconfidenceCheck } from '../src/checks';

const facts = ['The order shipped on 12 March from Chennai.', 'Delivery takes 3 days.'];

test('grounded answer passes', () => {
  const r = groundingCheck('The order shipped on 12 March.', facts);
  expect(r.passed).toBe(true);
});

test('invented number is flagged', () => {
  const r = groundingCheck('The order shipped on 14 March.', facts);
  expect(r.passed).toBe(false);
  expect(r.reason).toContain('14');
});

test('valid JSON with required keys passes', () => {
  const r = formatCheck('{"city":"Chennai","days":3}', { city: 'string', days: 'number' });
  expect(r.passed).toBe(true);
});

test('invalid JSON fails format check', () => {
  const r = formatCheck('Chennai, 3 days', { city: 'string' });
  expect(r.passed).toBe(false);
});

test('absolute-certainty language is flagged', () => {
  expect(overconfidenceCheck('This is definitely correct.').passed).toBe(false);
});
