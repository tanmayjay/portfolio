import { getProfile } from '@/lib/data/profile';

function CoffeeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M5 10h11v4.5A3.5 3.5 0 0 1 12.5 18h-4A3.5 3.5 0 0 1 5 14.5V10z" />
      <path d="M16 11h1.2a2.3 2.3 0 0 1 0 4.6H16" />
      <path d="M4 20.5h13" />
    </svg>
  );
}

function PatreonIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <circle cx="8" cy="12" r="5.2" />
      <rect x="14.6" y="4" width="3.8" height="16" rx="0.5" />
    </svg>
  );
}

/**
 * Site-wide support band rendered just above the footer.
 * Self-hosted brand buttons — no third-party BMC/Patreon embed scripts.
 * Renders nothing until at least one support URL is set on the profile.
 */
export async function SupportBanner() {
  const profile = await getProfile();
  const bmc = profile?.buymeacoffee_url?.trim() || null;
  const patreon = profile?.patreon_url?.trim() || null;
  if (!bmc && !patreon) return null;

  return (
    <section aria-label="Support my work" className="border-t border-border">
      <div className="mx-auto max-w-[1100px] px-6 py-12 sm:px-8 lg:px-10">
        <div className="relative overflow-hidden rounded-[10px] border border-border bg-bg-card px-6 py-10 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:px-10 sm:py-12">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(560px circle at 50% 0%, color-mix(in srgb, #FFDD00 7%, transparent), transparent 60%)',
            }}
          />
          <div className="relative">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-faint">
              Support my work
            </p>
            <h2 className="mx-auto mt-2 max-w-[560px] font-display text-[clamp(22px,3.4vw,30px)] leading-tight text-text">
              If my work helped you, fuel the next thing I build
            </h2>
            <p className="mx-auto mt-2 max-w-[520px] text-[14px] leading-6 text-text-muted">
              A coffee keeps the late-night builds going — a membership keeps them coming.
            </p>
            <div className="mx-auto mt-7 flex max-w-[520px] flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              {bmc && (
                <a
                  href={bmc}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#FFDD00] px-6 text-[14px] font-semibold text-black transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2 focus-visible:ring-offset-bg-card"
                >
                  <CoffeeIcon className="h-4 w-4" />
                  Buy me a coffee
                </a>
              )}
              {patreon && (
                <a
                  href={patreon}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-border bg-bg-raised px-6 text-[14px] font-semibold text-white transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2 focus-visible:ring-offset-bg-card"
                >
                  <PatreonIcon className="h-4 w-4 text-[#FF424D]" />
                  Become a patron
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
