import { createContext, useContext, useEffect, useState } from 'react';

import { createRepo } from './driver';
import type { Repo } from './types';

const RepoContext = createContext<Repo | null>(null);

export function RepoProvider({
  children,
  onReady,
}: {
  children: React.ReactNode;
  onReady?: () => void;
}) {
  const [repo] = useState(createRepo);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    repo.init().then(() => {
      if (cancelled) return;
      setReady(true);
      onReady?.();
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo]);

  if (!ready) return null;
  return <RepoContext.Provider value={repo}>{children}</RepoContext.Provider>;
}

export function useRepo(): Repo {
  const repo = useContext(RepoContext);
  if (!repo) throw new Error('useRepo must be used inside RepoProvider');
  return repo;
}
