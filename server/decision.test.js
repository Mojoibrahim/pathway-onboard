import test from 'node:test';
import assert from 'node:assert/strict';
import { recommend } from './decision.js';

test('pending renewal is always escalated before starting work', () => {
  const result = recommend({ documentation: 'renewal', location: 'on-site', duration: 'permanent', localEntity: true });
  assert.equal(result.requiresLegal, true);
  assert.match(result.escalation, /48-hour legal triage/);
});

test('cross-border work recommends a host structure and legal review', () => {
  const result = recommend({ documentation: 'permit', location: 'cross-border', duration: 'project', localEntity: true });
  assert.equal(result.contract, 'Employer of Record / Host Partner');
  assert.equal(result.requiresLegal, true);
});

test('local permanent hire with reviewed documents gives standard local employment', () => {
  const result = recommend({ documentation: 'refugee-id', location: 'on-site', duration: 'permanent', localEntity: true });
  assert.equal(result.contract, 'Standard Local Employment');
  assert.equal(result.requiresLegal, false);
});
