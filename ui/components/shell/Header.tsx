'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useSearch } from '@/lib/search';
import { useTheme } from '@/lib/theme';
import { MoonIcon, SunIcon } from './icons';

/** Breadcrumb copy per route, matching the design's "KIND / title" header. */
function useCrumb(): [string, string] {
  const pathname = usePathname();
  const { query, mode, phase } = useSearch();

  switch (pathname) {
    case '/search':
      return [phase === 'searching' ? 'Researching' : 'Answer', query || mode.label];
    case '/history':
      return ['History', 'Everything you have asked'];
    case '/settings':
      return ['Settings', 'Account, appearance, research'];
    default:
      return ['Search', 'New research'];
  }
}

export default function Header() {
  const router = useRouter();
  const { reset, status } = useSearch();
  const { theme, toggle } = useTheme();
  const [kind, title] = useCrumb();

  const newResearch = () => {
    reset();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-[14px] border-b border-line bg-bg px-[26px] max-md:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-[10px]">
        <span className="whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-3">
          {kind}
        </span>
        <span className="text-line-2">/</span>
        <span className="truncate text-[13px] text-ink-2">{title}</span>
      </div>

      {/* Connection state is real information, so it is shown rather than implied. */}
      <span
        className="flex items-center gap-[6px] font-mono text-[10px] text-ink-3 max-lg:hidden"
        title={`WebSocket ${status}`}
      >
        <span
          className={`h-[5px] w-[5px] rounded-full ${
            status === 'open' ? 'bg-good' : status === 'connecting' ? 'animate-breathe bg-accent' : 'bg-line-2'
          }`}
        />
        {status === 'open' ? 'Backend live' : status === 'connecting' ? 'Connecting' : 'Offline'}
      </span>

      <button onClick={newResearch} className="btn-primary h-8">
        New research
      </button>

      <button
        onClick={toggle}
        title="Toggle theme"
        aria-label="Toggle theme"
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-line bg-transparent text-ink-2 transition-colors hover:border-line-2 hover:text-ink"
      >
        {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </button>
    </header>
  );
}
