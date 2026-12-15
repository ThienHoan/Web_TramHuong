import type { ConfigService } from '@nestjs/config';
import { loadIntegrationRegistry } from '../integrations/integrations.config';
import { CollectionPolicyService } from './collection-policy.service';

const LIVE_ID = 'G-ABCD1234XY';

function policy(env: Record<string, string | undefined> = {}) {
  const values: Record<string, string | undefined> = {
    FEATURE_GA4_ENABLED: 'true',
    INTEGRATIONS_ENV: 'production',
    NODE_ENV: 'production',
    GA4_MEASUREMENT_ID: LIVE_ID,
    ...env,
  };
  const config = {
    get: (key: string) => values[key],
  } as unknown as ConfigService;
  return new CollectionPolicyService(
    loadIntegrationRegistry(config),
    config,
  ).getPolicy();
}

describe('GA4 live collection policy', () => {
  it('goes live only in production with a real measurement ID', () => {
    expect(policy()).toEqual({
      mode: 'live',
      purchaseEnabled: false,
      measurementId: LIVE_ID,
    });
  });

  it('never enables purchase in live mode', () => {
    expect(policy({ FEATURE_GA4_PURCHASE_ENABLED: 'true' })).toMatchObject({
      mode: 'live',
      purchaseEnabled: false,
    });
  });

  it('refuses the local test stream as a live stream', () => {
    expect(policy({ GA4_MEASUREMENT_ID: 'G-XJNSBPN8HN' })).toEqual({
      mode: 'unavailable',
      purchaseEnabled: false,
    });
  });

  it.each([
    ['missing ID', { GA4_MEASUREMENT_ID: undefined }],
    ['malformed ID', { GA4_MEASUREMENT_ID: 'UA-123' }],
    ['staging', { INTEGRATIONS_ENV: 'staging' }],
    ['non-production NODE_ENV', { NODE_ENV: 'development' }],
  ])('stays unavailable with %s', (_label, env) => {
    const result = policy(env);
    expect(result.mode).toBe('unavailable');
    expect(result).not.toHaveProperty('measurementId');
  });

  it('is disabled by the flag or the kill switch', () => {
    expect(policy({ FEATURE_GA4_ENABLED: 'false' }).mode).toBe('disabled');
    expect(policy({ INTEGRATIONS_KILL_SWITCH: 'true' }).mode).toBe('disabled');
  });

  it('keeps mock mode without exposing a measurement ID', () => {
    const result = policy({ INTEGRATIONS_ENV: 'mock', NODE_ENV: 'test' });
    expect(result.mode).toBe('mock');
    expect(result).not.toHaveProperty('measurementId');
  });
});
