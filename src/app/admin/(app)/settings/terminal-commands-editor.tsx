'use client';

import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export type TerminalCommandRow = { cmd: string; out: string };

const MAX_COMMANDS = 8;

type KeyedRow = TerminalCommandRow & { key: number };

/**
 * Dynamic command/output pairs for the hero terminal.
 * Serializes into a hidden JSON input for the settings Server Action.
 * Empty list restores the built-in defaults on the homepage.
 */
export function TerminalCommandsEditor({ defaultValue }: { defaultValue: TerminalCommandRow[] }) {
  const [rows, setRows] = useState<KeyedRow[]>(() =>
    defaultValue.map((r, i) => ({ cmd: r.cmd, out: r.out, key: i })),
  );
  const idRef = useRef(defaultValue.length);

  function updateRow(key: number, patch: Partial<TerminalCommandRow>) {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function removeRow(key: number) {
    setRows((prev) => prev.filter((r) => r.key !== key));
  }

  function addRow() {
    setRows((prev) => {
      if (prev.length >= MAX_COMMANDS) return prev;
      idRef.current += 1;
      return [...prev, { cmd: '', out: '', key: idRef.current }];
    });
  }

  return (
    <div>
      <input
        type="hidden"
        name="terminal_commands"
        value={JSON.stringify(rows.map(({ cmd, out }) => ({ cmd, out })))}
        readOnly
      />
      {rows.length === 0 && (
        <p className="rounded-md border border-dashed border-border px-3 py-2.5 text-[12.5px] text-text-faint">
          No custom commands — the built-in defaults will play.
        </p>
      )}
      <div className="space-y-2.5">
        {rows.map((row, i) => (
          <div
            key={row.key}
            className="grid items-start gap-2 rounded-lg border border-border bg-bg-raised p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]"
          >
            <div className="min-w-0">
              <label
                htmlFor={`terminal-cmd-${row.key}`}
                className="mb-1 block font-mono text-[11px] text-text-faint"
              >
                #{i + 1} command
              </label>
              <Input
                id={`terminal-cmd-${row.key}`}
                value={row.cmd}
                onChange={(e) => updateRow(row.key, { cmd: e.target.value })}
                placeholder="whoami"
                maxLength={120}
                className="font-mono"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor={`terminal-out-${row.key}`}
                className="mb-1 block font-mono text-[11px] text-text-faint"
              >
                Output
              </label>
              <Input
                id={`terminal-out-${row.key}`}
                value={row.out}
                onChange={(e) => updateRow(row.key, { out: e.target.value })}
                placeholder="tanmay — Senior Software Engineer"
                maxLength={300}
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant="subtle"
              onClick={() => removeRow(row.key)}
              aria-label={`Remove command ${i + 1}`}
              className="mt-5"
            >
              Remove
            </Button>
          </div>
        ))}
      </div>
      {rows.length < MAX_COMMANDS && (
        <Button type="button" size="sm" variant="subtle" onClick={addRow} className="mt-3">
          Add command
        </Button>
      )}
      <p className="mt-2 text-[11.5px] leading-5 text-text-faint">
        Rows with a blank command or output are ignored on save.
      </p>
    </div>
  );
}
