import { getProfile } from '@/lib/data/profile';

function CoffeeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 2 24 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path
        d="M7 10.5h10l-1.2 9a1.5 1.5 0 0 1-1.5 1.3H9.7a1.5 1.5 0 0 1-1.5-1.3L7 10.5z"
        fill="#FFDD00"
      />
      <rect x="8" y="4" width="8" height="3" rx="1" fill="white" />
      <rect x="4.5" y="7.5" width="15" height="2.6" rx="1.3" fill="white" />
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

function SponsorIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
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
  const sponsors = profile?.github_sponsors_url?.trim() || null;
  if (!bmc && !patreon && !sponsors) return null;
  const supportCount = [bmc, patreon, sponsors].filter(Boolean).length;

  return (
    <section aria-label="Support my work" className="bg-bg-raised">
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
        <div
          className={`grid items-stretch gap-4 ${supportCount > 2 ? 'sm:grid-cols-2 lg:grid-cols-3' : supportCount > 1 ? 'sm:grid-cols-2' : 'sm:max-w-[520px]'}`}
        >
          {bmc && (
            <SupportCard
              href={bmc}
              accent="#FFDD00"
              title="One-time support"
              blurb="Say thanks when something here saved you an afternoon."
              label="Buy me a coffee"
              buttonClass="bg-[#FFDD00] text-black"
              icon={<CoffeeIcon className="h-4 w-4" />}
              buttonIcon={<CoffeeIcon className="h-6 w-6" />}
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
              buttonIcon={<PatreonIcon className="h-4 w-4 text-[#FF424D]" />}
            />
          )}
          {sponsors && (
            <SupportCard
              href={sponsors}
              accent="#EA4AAA"
              title="Fund open source"
              blurb="Back my open-source work with one-time or monthly tiers."
              label="Sponsor"
              buttonClass="bg-[#EA4AAA] text-white"
              icon={<SponsorIcon className="h-4 w-4" />}
              buttonIcon={<SponsorIcon className="h-5 w-5" />}
            />
          )}
        </div>
      </div>
    </section>
  );
}
