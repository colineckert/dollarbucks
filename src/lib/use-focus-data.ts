import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/**
 * Load async data whenever the screen gains focus (including on return
 * from a pushed screen). `load` should be stable or wrapped in useCallback.
 */
export function useFocusData<T>(load: () => Promise<T>): {
  data: T | null;
  reload: () => Promise<void>;
} {
  const [data, setData] = useState<T | null>(null);

  const reload = useCallback(async () => {
    setData(await load());
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      load().then((result) => {
        if (!cancelled) setData(result);
      });
      return () => {
        cancelled = true;
      };
    }, [load])
  );

  return { data, reload };
}
