import { Inject, Injectable, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { INTEGRATION_REGISTRY } from '../integrations/integrations.module';
import type { IntegrationRegistry } from '../integrations/integrations.config';
import { LocalDebugEventService } from './local-debug-event.service';

const MEASUREMENT_ID = /^G-[A-Z0-9]{4,20}$/;
// Test stream used by the local debug panel. It must never become a live stream.
const TEST_MEASUREMENT_ID = 'G-XJNSBPN8HN';

export type CollectionMode = 'disabled' | 'mock' | 'live' | 'unavailable';

@Injectable()
export class CollectionPolicyService {
  private readonly purchaseEnabled: boolean;
  constructor(
    @Inject(INTEGRATION_REGISTRY)
    private readonly registry: IntegrationRegistry,
    private readonly config: ConfigService,
    @Optional() private readonly localDebug?: LocalDebugEventService,
  ) {
    const raw = config.get<unknown>('FEATURE_GA4_PURCHASE_ENABLED');
    if (
      raw !== undefined &&
      raw !== true &&
      raw !== false &&
      raw !== 'true' &&
      raw !== 'false'
    )
      throw new Error('FEATURE_GA4_PURCHASE_ENABLED must be true or false');
    this.purchaseEnabled = raw === true || raw === 'true';
  }

  isPurchaseEnabled(): boolean {
    return this.getPolicy().purchaseEnabled;
  }

  getPolicy(): {
    mode: CollectionMode;
    purchaseEnabled: boolean;
    measurementId?: string;
    localDebug?: { enabled: true; measurementId: string; funnelEnabled?: true };
  } {
    const liveId = this.liveMeasurementId();
    const mode: CollectionMode =
      this.registry.ga4.mode === 'disabled'
        ? 'disabled'
        : this.registry.ga4.mode === 'mock' &&
            ['development', 'test'].includes(
              this.config.get<string>('NODE_ENV') ?? '',
            )
          ? 'mock'
          : liveId
            ? 'live'
            : 'unavailable';
    const debug = mode === 'mock' ? this.localDebug?.policy() : undefined;
    return {
      mode,
      // Purchase stays mock-only: live mode never enables purchase capture.
      purchaseEnabled: mode === 'mock' && this.purchaseEnabled,
      ...(mode === 'live' && liveId ? { measurementId: liveId } : {}),
      ...(debug
        ? {
            localDebug: {
              ...debug,
              ...(this.localDebug?.funnelEnabled()
                ? { funnelEnabled: true as const }
                : {}),
            },
          }
        : {}),
    };
  }

  // Live browser collection needs all of: GA4 flag on, no kill switch,
  // INTEGRATIONS_ENV=production, NODE_ENV=production and a real (non-test)
  // measurement ID. Anything else stays unavailable.
  private liveMeasurementId(): string | undefined {
    const ga4 = this.registry.ga4;
    if (
      !ga4.enabled ||
      ga4.mode !== 'blocked' ||
      ga4.environment !== 'production' ||
      this.config.get<string>('NODE_ENV') !== 'production'
    )
      return undefined;
    const id = this.config.get<unknown>('GA4_MEASUREMENT_ID');
    return typeof id === 'string' &&
      MEASUREMENT_ID.test(id) &&
      id !== TEST_MEASUREMENT_ID
      ? id
      : undefined;
  }
}
