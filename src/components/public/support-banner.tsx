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
      <div className="mx-auto max-w-[1100px] px-6 py-12 text-center sm:px-8 lg:px-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-faint">
          Support my work
        </p>
        <h2 className="mx-auto mt-2 max-w-[560px] font-display text-[clamp(22px,3.4vw,30px)] leading-tight text-text">
          If my work helped you, fuel the next thing I build
        </h2>
        <p className="mx-auto mt-2 max-w-[520px] text-[14px] leading-6 text-text-muted">
          A coffee keeps the late-night builds going — a membership keeps them coming.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {bmc && (
            <a
              href={bmc}
              target="_blank"
              rel="me noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#FFDD00] px-5 py-2.5 text-[14px] font-semibold text-black transition-transform hover:scale-[1.03]"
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
              className="inline-flex items-center gap-2 rounded-full border border-border bg-black px-5 py-2.5 text-[14px] font-semibold text-white transition-transform hover:scale-[1.03]"
            >
              <PatreonIcon className="h-4 w-4 text-[#FF424D]" />
              Become a patron
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
