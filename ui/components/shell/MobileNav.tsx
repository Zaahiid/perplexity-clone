'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnswerIcon, HistoryIcon, SearchIcon, SettingsIcon } from './icons';

const TABS = [
  { href: '/', label: 'Search', Icon: SearchIcon },
  { href: '/search', label: 'Answer', Icon: AnswerIcon },
  { href: '/history', label: 'History', Icon: HistoryIcon },
  { href: '/settings', label: 'Settings', Icon: SettingsIcon },
];

/**
 * Below 768px the rail is replaced by a tab bar. The design mocked this as a
 * phone frame; here it is the real layout at that width.
 */
export default function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 grid h-[60px] grid-cols-4 items-center border-t border-line bg-bg md:hidden">
      {TABS.map(({ href, label, Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex h-full flex-col items-center justify-center gap-[5px] font-mono text-[9px] uppercase tracking-[0.1em] no-underline hover:no-underline ${
              active ? 'text-accent' : 'text-ink-3'
            }`}
          >
            <Icon size={16} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
