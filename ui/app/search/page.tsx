'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AnswerScreen from '@/components/answer/AnswerScreen';
import DeepScreen from '@/components/deep/DeepScreen';
import { useSearch } from '@/lib/search';

export default function Page() {
  const router = useRouter();
  const { phase, mode, answer } = useSearch();

  // Landing here directly (refresh, bookmark) leaves nothing to render —
  // the run lives in memory, not the URL.
  useEffect(() => {
    if (phase === 'idle') router.replace('/');
  }, [phase, router]);

  if (phase === 'idle') return null;

  // Multi-pass modes get the full-page progress view until text starts arriving.
  if (mode.staged && phase === 'searching' && !answer) return <DeepScreen />;

  return <AnswerScreen />;
}
