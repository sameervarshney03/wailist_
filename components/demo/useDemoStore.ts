'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createSeedDemoStore,
  DEMO_STORE_EVENT,
  formatNowStamp,
  loadDemoStore,
  resetDemoStore,
  saveDemoStore,
  type DemoActivityLog,
  type DemoStoreState,
} from '@/lib/demo/store';
import { isDemoModeEnabled } from '@/lib/demo/config';

/**
 * Centralized reactive hook over the isolated sessionStorage demo store.
 * Computes the next state via a ref OUTSIDE React's setState updater so React 19
 * Strict Mode double-invocation never duplicates broadcasts, announcements,
 * email logs, or activity log entries.
 */
export function useDemoStore() {
  const [state, setStateInternal] = useState<DemoStoreState>(() => createSeedDemoStore());
  const stateRef = useRef<DemoStoreState>(state);
  const demoEnabled = isDemoModeEnabled();

  useEffect(() => {
    if (!demoEnabled) return;
    const sync = () => {
      const loaded = loadDemoStore();
      stateRef.current = loaded;
      setStateInternal(loaded);
    };
    const raf = window.requestAnimationFrame(sync);
    window.addEventListener(DEMO_STORE_EVENT, sync);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener(DEMO_STORE_EVENT, sync);
    };
  }, [demoEnabled]);

  const updateStore = useCallback(
    (updater: (prev: DemoStoreState) => DemoStoreState) => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setStateInternal(next);
      if (demoEnabled) saveDemoStore(next);
    },
    [demoEnabled]
  );

  const appendActivity = useCallback(
    (entry: Omit<DemoActivityLog, 'id' | 'timestamp'>) => {
      updateStore((prev) => ({
        ...prev,
        activityLogs: [
          {
            ...entry,
            id: `act-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
            timestamp: formatNowStamp(),
          },
          ...prev.activityLogs,
        ],
      }));
    },
    [updateStore]
  );

  const resetAll = useCallback(() => {
    const fresh = resetDemoStore();
    stateRef.current = fresh;
    setStateInternal(fresh);
  }, []);

  return { state, demoEnabled, updateStore, appendActivity, resetAll };
}
