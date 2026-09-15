'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { THEME_PRESETS, isPresetKey, type PresetKey } from '@/lib/brand/presets';

function areaLabel(v: string): string {
  return isPresetKey(v) ? THEME_PRESETS[v].label : 'Custom';
}

type Scope = 'both' | 'frontend' | 'admin';

const SCOPES: { value: Scope; label: string; hint: string }[] = [
  { value: 'both', label: 'Both', hint: 'Admin + frontend' },
  { value: 'frontend', label: 'Frontend', hint: 'Public site only' },
  { value: 'admin', label: 'Admin', hint: 'Dashboard only' },
];

function Swatches({ preset }: { preset: PresetKey }) {
  const t = THEME_PRESETS[preset].tokens;
  const colors = [t.bg, t.bg_card, t.border, t.text, t.accent_services, t.cta_green];
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {colors.map((c) => (
        <span
          key={c}
          className="h-5 w-5 rounded-full border border-border"
          style={{ backgroundColor: c }}
        />
      ))}
    </span>
  );
}

export function PresetGallery({
  current,
  onApply,
}: {
  current: { frontend: string; admin: string };
  onApply: (
    preset: string,
    scope: string,
  ) => Promise<{ error: string | null; applied?: { frontend: string; admin: string } }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [picked, setPicked] = useState<PresetKey | null>(null);
  const [scope, setScope] = useState<Scope>('both');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ frontend: string; admin: string } | null>(null);

  const confirm = () => {
    if (!picked) return;
    startTransition(async () => {
      const { error: applyError, applied } = await onApply(picked, scope);
      if (applyError) {
        setError(applyError);
        return;
      }
      setError(null);
      setResult(applied ?? null);
    });
  };

  const close = () => {
    setPicked(null);
    setError(null);
    setResult(null);
  };

  const inUse = (key: PresetKey) =>
    [current.frontend === key ? 'Frontend' : null, current.admin === key ? 'Admin' : null].filter(
      Boolean,
    ) as string[];

  return (
    <>
      <p className="mt-4 font-mono text-xs text-text-faint" aria-live="polite">
        Frontend: <span className="text-text">{areaLabel(current.frontend)}</span>
        {' · '}
        Admin: <span className="text-text">{areaLabel(current.admin)}</span>
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {(Object.keys(THEME_PRESETS) as PresetKey[]).map((key) => {
          const fullyApplied = current.frontend === key && current.admin === key;
          return (
            <div
              key={key}
              className="rounded-[10px] border border-border bg-bg-card p-5 transition-colors hover:border-text-faint"
            >
              <div className="flex items-center gap-2">
                <div className="font-display text-[16px] text-text">{THEME_PRESETS[key].label}</div>
                {inUse(key).map((area) => (
                  <span
                    key={area}
                    className="rounded-full border border-green/40 bg-green/[0.08] px-2 py-0.5 font-mono text-[10px] text-green"
                  >
                    {area}
                  </span>
                ))}
              </div>
              <p className="mt-1 min-h-[40px] text-[13px] leading-5 text-text-muted">
                {THEME_PRESETS[key].blurb}
              </p>
              <div className="mt-3">
                <Swatches preset={key} />
              </div>
              <Button
                type="button"
                variant="subtle"
                size="sm"
                className="mt-4"
                disabled={fullyApplied}
                title={fullyApplied ? 'Already applied to both areas' : undefined}
                onClick={() => {
                  setError(null);
                  setResult(null);
                  setScope('both');
                  setPicked(key);
                }}
              >
                {fullyApplied ? 'Applied everywhere' : `Apply ${THEME_PRESETS[key].label}…`}
              </Button>
            </div>
          );
        })}
      </div>

      {picked && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onClick={() => close()}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label={`Apply ${THEME_PRESETS[picked].label} theme`}
            className="w-full max-w-sm rounded-[10px] border border-border bg-bg-card p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-[16px] text-text">
              Apply {THEME_PRESETS[picked].label} to…
            </h2>
            <p className="mt-1 font-mono text-xs text-text-faint">
              Now — Frontend: {areaLabel(current.frontend)} · Admin: {areaLabel(current.admin)}
            </p>
            <p className="mt-1 font-mono text-xs text-green" aria-live="polite">
              After — Frontend:{' '}
              {scope === 'admin'
                ? `${areaLabel(current.frontend)} (unchanged)`
                : THEME_PRESETS[picked].label}{' '}
              · Admin:{' '}
              {scope === 'frontend'
                ? `${areaLabel(current.admin)} (unchanged)`
                : THEME_PRESETS[picked].label}
            </p>
            <div className="mt-4 space-y-2">
              {SCOPES.map((s) => {
                const alreadyApplied =
                  (s.value === 'frontend' && current.frontend === picked) ||
                  (s.value === 'admin' && current.admin === picked);
                return (
                  <label
                    key={s.value}
                    className={`flex items-center gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors ${
                      alreadyApplied
                        ? 'cursor-not-allowed border-border bg-bg-raised/50 text-text-muted'
                        : scope === s.value
                          ? 'cursor-pointer border-green/50 bg-green/[0.07] text-text'
                          : 'cursor-pointer border-border text-text-muted hover:border-text-faint'
                    }`}
                    title={alreadyApplied ? `Already applied to ${s.label}` : undefined}
                  >
                    <input
                      type="radio"
                      name="preset-scope"
                      value={s.value}
                      checked={scope === s.value}
                      disabled={alreadyApplied}
                      onChange={() => setScope(s.value)}
                      className="h-4 w-4 accent-green"
                    />
                    <span className="font-medium">{s.label}</span>
                    <span className="ml-auto font-mono text-xs text-text-faint">
                      {alreadyApplied ? 'Already applied' : s.hint}
                    </span>
                  </label>
                );
              })}
            </div>
            {error && (
              <p
                role="alert"
                className="mt-3 rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-[13px] text-[#e0a458]"
              >
                {error}
              </p>
            )}
            {result && (
              <p
                role="status"
                className="mt-3 rounded-md border border-green/40 bg-green/[0.07] px-3 py-2 font-mono text-xs text-text"
              >
                Saved — Frontend: {areaLabel(result.frontend)} · Admin: {areaLabel(result.admin)}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={close} disabled={isPending}>
                {result ? 'Close' : 'Cancel'}
              </Button>
              {result ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => window.location.reload()}
                  disabled={isPending}
                >
                  Reload to see it
                </Button>
              ) : (
                <Button variant="primary" size="sm" onClick={confirm} disabled={isPending}>
                  {isPending ? 'Applying…' : 'Apply theme'}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
