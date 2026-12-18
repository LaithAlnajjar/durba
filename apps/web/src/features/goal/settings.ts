import type { HealthLog, HealthSettings } from '@lt/shared';
import { change } from '@/shared/health/health';

/** Settings are saved whole, so this keeps everything else as it is. */
export const saveSettings = (log: HealthLog, next: Partial<HealthSettings>) =>
  change({ kind: 'settings', value: { ...log.settings, ...next } });
