import assert from 'node:assert/strict';
import { test } from 'node:test';
import { consentChoice } from '../lib/consent.mjs';

const pressed = (...labels) => labels[consentChoice(labels)];

test('a consent banner is refused, whatever its wording', () => {
  assert.equal(pressed('Accept all', 'Reject all', 'Manage'), 'Reject all');
  assert.equal(pressed('Allow analytics', 'Essential only'), 'Essential only');
  assert.equal(pressed('Customize', 'Only necessary', 'Allow all'), 'Only necessary');
  assert.equal(pressed('Privacy policy', 'ACCEPT', 'DECLINE'), 'DECLINE');
  assert.equal(pressed('Continue without accepting', 'Agree'), 'Continue without accepting');
});

test('with no refusal it is closed, and it is never accepted', () => {
  assert.equal(pressed('Learn more', 'Got it'), 'Got it');
  assert.equal(consentChoice(['Accept', 'Privacy policy']), -1);
  assert.equal(consentChoice(['Accept necessary and analytics cookies']), -1);
});

test('a floating box that asks for no consent is left alone', () => {
  assert.equal(consentChoice(['What cookies are used for', 'Creating, removing, and updating cookies', 'Security']), null);
  assert.equal(consentChoice(['Sign in', 'Cookie settings']), null);
});
