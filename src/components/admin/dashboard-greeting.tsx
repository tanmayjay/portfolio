'use client';

import { useState } from 'react';

export function greetingForHour(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 22) return 'Good evening';
  return 'Good night';
}

export function DashboardGreeting({ name }: { name: string }) {
  // Initializer runs on the client at hydration, so this is the visitor's
  // local hour. suppressHydrationWarning covers the server/client skew.
  const [greeting] = useState(() => greetingForHour(new Date().getHours()));

  return (
    <div className="mb-5">
      <h1 suppressHydrationWarning className="font-display text-[22px] leading-tight text-text">
        {greeting}, {name}
      </h1>
      <p className="mt-1 text-[13px] text-text-faint">
        Here&apos;s what&apos;s happening across your site.
      </p>
    </div>
  );
}
