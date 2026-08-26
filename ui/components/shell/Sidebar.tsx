'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import { HistoryIcon, SearchIcon, SettingsIcon } from './icons';
import { loadHistory, type HistoryEntry } from '@/lib/history';
import { useSearch } from '@/lib/search';

const NAV = [
  { href: '/', label: 'Search', Icon: SearchIcon },
  { href: '/history', label: 'History', Icon: HistoryIcon },
];

function navClass(active: boolean) {
  return [
    'flex w-full items-center gap-[10px] rounded-[2px] border-0 px-2 py-2 text-left text-[13.5px] transition-colors',
    'max-lg:justify-center',
    active ? 'bg-bg-2 font-medium text-ink' : 'bg-transparent text-ink-2 hover:bg-bg-2',
  ].join(' ');
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { run } = useSearch();
  const [recent, setRecent] = useState<HistoryEntry[]>([]);

  // History lives in localStorage; the store fires `cairn:history` on write.
  useEffect(() => {
    const sync = () => setRecent(loadHistory().slice(0, 8));
    sync();
    window.addEventListener('cairn:history', sync);
    return () => window.removeEventListener('cairn:history', sync);
  }, []);

  const openRecent = (q: string) => {
    run(q);
    router.push('/search');
  };

  return (
    <aside className="sticky top-0 flex h-screen w-[252px] flex-none flex-col border-r border-line bg-bg px-[18px] pb-4 pt-[22px] max-lg:w-[62px] max-lg:px-[10px] max-md:hidden">
      <Link
        href="/"
        className="flex items-center gap-[10px] pb-[26px] pl-[2px] text-ink no-underline hover:no-underline max-lg:justify-center max-lg:pl-0"
      >
        <Logo />
        <span className="text-[17px] font-medium leading-none tracking-[.02em] max-lg:hidden">
          Cairn
        </span>
      </Link>

      <nav className="flex flex-col gap-px">
        {NAV.map(({ href, label, Icon }) => {
          const active = href === '/' ? pathname === '/' || pathname === '/search' : pathname === href;
          return (
            <Link key={href} href={href} className={`${navClass(active)} no-underline hover:no-underline`}>
              <Icon />
              <span className="max-lg:hidden">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex min-h-0 flex-1 flex-col max-lg:hidden">
        <div className="label-mono px-2 pb-[10px] pt-[26px]">Recent</div>
        <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-px overflow-y-auto overflow-x-hidden">
          {recent.length === 0 ? (
            <p className="px-3 py-2 font-mono text-[10.5px] leading-relaxed text-ink-3">
              Searches you run appear here.
            </p>
          ) : (
            recent.map((entry) => (
              <button
                key={entry.id}
                onClick={() => openRecent(entry.q)}
                title={entry.q}
                className="block min-h-[32px] w-full flex-none cursor-pointer truncate rounded-[2px] border-0 bg-transparent px-3 py-[7px] text-left text-[12.5px] leading-[1.45] text-ink-3 transition-colors hover:bg-bg-2 hover:text-ink-2"
              >
                {entry.q}
              </button>
            ))
          )}
        </div>
      </div>

      <div className="max-lg:flex-1" />

      <Link
        href="/settings"
        className={`${navClass(pathname === '/settings')} no-underline hover:no-underline`}
      >
        <SettingsIcon />
        <span className="flex-1 text-left max-lg:hidden">Settings</span>
      </Link>
    </aside>
  );
}
