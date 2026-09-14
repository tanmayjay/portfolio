'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type Command = { label: string; href: string; keywords?: string };

function useCommands(): Command[] {
  return useMemo(
    () => [
      { label: 'Home', href: '/', keywords: 'hero' },
      { label: 'About', href: '/#about' },
      { label: 'Experience', href: '/#experience' },
      { label: 'Qualifications', href: '/#qualifications', keywords: 'education' },
      { label: 'Skills', href: '/#skills' },
      { label: 'Services', href: '/services' },
      { label: 'Projects', href: '/projects' },
      { label: 'Products', href: '/products' },
      { label: 'Blog', href: '/blog' },
      { label: 'Contact', href: '/contact' },
      { label: 'CV', href: '/cv' },
    ],
    [],
  );
}

export function CommandPalette() {
  const router = useRouter();
  const commands = useCommands();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) =>
      `${c.label} ${c.keywords ?? ''} ${c.href}`.toLowerCase().includes(q),
    );
  }, [commands, query]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape' && open) setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => {
      setQuery('');
      setActive(0);
      inputRef.current?.focus();
    }, 0);
    return () => clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (
        listRef.current &&
        !listRef.current.contains(e.target as Node) &&
        !(e.target as HTMLElement).closest('[data-palette]')
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  function navigate(href: string) {
    setOpen(false);
    router.push(href);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-[20vh]"
      data-palette
    >
      <div
        ref={listRef}
        className="w-full max-w-lg overflow-hidden rounded-[10px] border border-border bg-bg-raised shadow-xl"
      >
        <div className="flex items-center border-b border-border px-3">
          <span className="font-mono text-xs text-text-faint">⌘K</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, filtered.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === 'Enter' && filtered[active]) {
                e.preventDefault();
                navigate(filtered[active].href);
              }
            }}
            placeholder="Jump to… (sections, blog, projects, CV)"
            className="flex-1 bg-transparent px-3 py-3 text-sm text-text placeholder:text-text-faint focus:outline-none"
            aria-label="Command palette"
          />
          <button
            onClick={() => setOpen(false)}
            className="rounded px-2 py-1 text-xs text-text-faint hover:bg-bg-card hover:text-text"
          >
            Esc
          </button>
        </div>
        <div className="max-h-64 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-3 py-6 text-center text-sm text-text-faint">No results.</div>
          ) : (
            filtered.map((c, i) => (
              <button
                key={c.href}
                onClick={() => navigate(c.href)}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm ${i === active ? 'bg-green text-green-ink' : 'text-text-muted hover:bg-bg-card hover:text-text'}`}
                role="option"
                aria-selected={i === active}
              >
                <span>{c.label}</span>
                <span
                  className={`font-mono text-xs ${i === active ? 'text-green-ink/70' : 'text-text-faint'}`}
                >
                  {c.href}
                </span>
              </button>
            ))
          )}
        </div>
        <div className="border-t border-border px-3 py-2 text-xs text-text-faint">
          ↑↓ navigate · Enter go · Esc close · Works without JS for normal nav.
        </div>
      </div>
    </div>
  );
}
