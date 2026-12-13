import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export function useFocusLoad<T>(loader: () => Promise<T>, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (pull = false) => {
    if (pull) setRefreshing(true);
    try {
      setData(await loader());
      setError(null);
    } catch (e: any) {
      setError(e?.message ?? 'Gagal memuat data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loader]);

  useFocusEffect(useCallback(() => { run(); }, [run]));

  return { data, loading, refreshing, error, reload: () => run(true) };
}
