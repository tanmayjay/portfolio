'use client';

import { useEffect, useState } from 'react';

export type TerminalSequence = {
  cmd: string;
  out: string;
};

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/**
 * Looping terminal typing animation.
 * Mirrors prd/design_concept.html:703-745 — type cmd (45ms/char),
 * show output, hold 2600ms, clear, next entry.
 * Respects prefers-reduced-motion (static first entry).
 */
export function Terminal({
  sequences,
  prompt = 'tanmay@dev:~$',
}: {
  sequences: TerminalSequence[];
  prompt?: string;
}) {
  // Reduced-motion is static: seed initial state so the effect never setStates synchronously.
  const [isReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [cmd, setCmd] = useState(isReduced ? (sequences[0]?.cmd ?? '') : '');
  const [out, setOut] = useState(isReduced ? (sequences[0]?.out ?? '') : '');
  const [outVisible, setOutVisible] = useState(isReduced);

  useEffect(() => {
    if (sequences.length === 0 || isReduced) return;

    let cancelled = false;

    async function typeCmd(text: string, speed: number) {
      for (let i = 0; i <= text.length; i++) {
        if (cancelled) return;
        setCmd(text.slice(0, i));
        await sleep(speed);
      }
    }

    async function run() {
      let index = 0;
      while (!cancelled) {
        const entry = sequences[index % sequences.length];
        setOutVisible(false);
        setOut('');
        await typeCmd(entry.cmd, 45);
        if (cancelled) return;
        await sleep(200);
        if (cancelled) return;
        setOut(entry.out);
        setOutVisible(true);
        await sleep(2600);
        if (cancelled) return;
        // Clear fast (concept types '' at 20ms — effectively instant)
        setCmd('');
        await sleep(100);
        setOutVisible(false);
        await sleep(250);
        index++;
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [sequences, isReduced]);

  return (
    <div className="terminal" aria-hidden="true">
      <div className="term-row">
        <span className="term-prompt">{prompt}</span>
        <span className="term-cmd">{cmd}</span>
        <span className="term-cursor">▌</span>
      </div>
      <div className="term-out" style={{ opacity: outVisible ? 1 : 0 }}>
        {out || '\u00a0'}
      </div>
    </div>
  );
}
