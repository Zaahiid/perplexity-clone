import type { ReactNode } from 'react';
import Header from './Header';
import MobileNav from './MobileNav';
import Sidebar from './Sidebar';

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-stretch bg-bg text-ink">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col max-md:pb-[60px]">
        <Header />
        {children}
      </main>
      <MobileNav />
    </div>
  );
}
