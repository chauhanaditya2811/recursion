'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { navigation } from './navigation';
import { Wordmark } from './Wordmark';

function Navigation({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  function toggleMenu() {
    setOpen(!open);
    if (!open) requestAnimationFrame(() => nav.current?.querySelector('a')?.focus());
  }

  return (
    <header className="site-header"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false);
          toggle.current?.focus();
        }
      }}>
      <div className="wrap header-inner">
        <Wordmark />
        <nav ref={nav} id="main-nav" className={open ? 'site-nav expanded' : 'site-nav'} aria-label="Main navigation">
          {navigation.map(({ href, label }) => {
            const active = path === href || (href !== '/' && path.startsWith(href + '/'));
            return (
              <Link key={href} href={href} className={active ? 'is-active' : undefined}
                aria-current={path === href ? 'page' : active ? 'location' : undefined} onClick={() => setOpen(false)}>
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="nav-actions">
          <Link className="header-register" href="/register" onClick={() => setOpen(false)}>
            Register <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <button ref={toggle} type="button" className="menu-button" aria-expanded={open} aria-controls="main-nav"
            aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={toggleMenu}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteHeader() {
  const path = usePathname();
  return <Navigation key={path} path={path} />;
}
