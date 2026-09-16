import { getProfile } from '@/lib/data/profile';

function CoffeeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="2 8 20 14"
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

function SupportCard({
  href,
  accent,
  title,
  blurb,
  label,
  buttonClass,
  icon,
  buttonIcon,
}: {
  href: string;
  accent: string;
  title: string;
  blurb: string;
  label: string;
  buttonClass: string;
  icon: React.ReactNode;
  buttonIcon: React.ReactNode;
}) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card p-6 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,white_22%,var(--border))]">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(420px circle at 0% 0%, color-mix(in srgb, ${accent} 8%, transparent), transparent 60%)`,
        }}
      />
      <span className="relative flex items-center gap-3">
        <span
          aria-hidden
          className="inline-flex h-9 w-9 items-center justify-center rounded-full"
          style={{
            color: accent,
            backgroundColor: `color-mix(in srgb, ${accent} 12%, transparent)`,
          }}
        >
          {icon}
        </span>
        <span className="font-display text-[16px] text-text">{title}</span>
      </span>
      <span className="relative mb-5 mt-2 block text-[13.5px] leading-6 text-text-muted">
        {blurb}
      </span>
      <a
        href={href}
        target="_blank"
        rel="me noopener noreferrer"
        className={`relative mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2 focus-visible:ring-offset-bg-card ${buttonClass}`}
      >
        {buttonIcon}
        {label}
      </a>
    </div>
  );
}

/**
 * Site-wide support band rendered just above the footer.
 * Self-hosted brand cards — no third-party BMC/Patreon embed scripts.
 * Renders nothing until at least one support URL is set on the profile.
 */
export async function SupportBanner() {
  const profile = await getProfile();
  const bmc = profile?.buymeacoffee_url?.trim() || null;
  const patreon = profile?.patreon_url?.trim() || null;
  if (!bmc && !patreon) return null;
  const two = Boolean(bmc && patreon);

  return (
    <section aria-label="Support my work" className="border-t border-border">
      <div className="mx-auto max-w-[1100px] px-6 py-12 sm:px-8 lg:px-10">
        <div className="mb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-faint">
            Support my work
          </p>
          <h2 className="mt-2 font-display text-[22px] leading-snug text-text">
            If my work helped you learn something, ship faster, or fix what&apos;s broken — fuel
            what I build next
          </h2>
        </div>
        <div className={`grid items-stretch gap-4 ${two ? 'sm:grid-cols-2' : 'sm:max-w-[520px]'}`}>
          {bmc && (
            <SupportCard
              href={bmc}
              accent="#FFDD00"
              title="One-time support"
              blurb="Say thanks when something here saved you an afternoon."
              label="Buy me a coffee"
              buttonClass="bg-[#FFDD00] text-black"
              icon={<CoffeeIcon className="h-4 w-4" />}
              buttonIcon={<CoffeeIcon className="h-5 w-5" />}
            />
          )}
          {patreon && (
            <SupportCard
              href={patreon}
              accent="#FF424D"
              title="Ongoing membership"
              blurb="Keep new work coming steadily with a monthly membership."
              label="Become a patron"
              buttonClass="border border-border bg-black text-white"
              icon={<PatreonIcon className="h-4 w-4" />}
              buttonIcon={<PatreonIcon className="h-4 w-4" />}
            />
          )}
        </div>
      </div>
    </section>
  );
}
