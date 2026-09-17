'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';

import { cn } from '@/lib/utils/cn';

type CardSliderProps = {
  children: React.ReactNode[];
  ariaLabel?: string;
};

function ArrowIcon({ dir }: { dir: 'prev' | 'next' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden
    >
      <path d={dir === 'prev' ? 'M15 18 9 12l6-6' : 'M9 6l6 6-6 6'} />
    </svg>
  );
}

export function CardSlider({ children, ariaLabel = 'Carousel' }: CardSliderProps) {
  const count = children.length;
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    slidesToScroll: 1,
    dragFree: false,
    loop: false,
    watchResize: true,
    watchSlides: true,
    breakpoints: {
      '(min-width: 640px)': { slidesToScroll: 2 },
      '(min-width: 1024px)': { slidesToScroll: 3 },
    },
  });
  const [selected, setSelected] = useState(0);
  const [snapCount, setSnapCount] = useState(count);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [counter, setCounter] = useState(1);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelected(emblaApi.selectedScrollSnap());
    setSnapCount(emblaApi.scrollSnapList().length);
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
    // Counter tracks the last visible card so a full page of 3 reads
    // 3/7 → 6/7 → 7/7 instead of stepping by one.
    const inView = emblaApi.slidesInView();
    if (inView.length > 0) {
      setCounter(Math.max(...inView) + 1);
    }
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- embla select syncs carousel state on mount
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('slidesInView', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('slidesInView', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi) return;
    const onResize = () => emblaApi.reInit();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [emblaApi]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      emblaApi?.scrollPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      emblaApi?.scrollNext();
    }
  }

  // Single item renders static — no carousel chrome needed.
  if (count <= 1) {
    return <div>{children}</div>;
  }

  const pad = (n: number) => String(n).padStart(2, '0');
  const showChrome = snapCount > 1;
  const showArrows = showChrome;

  return (
    <div
      className="relative rounded-[10px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-green/50"
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex items-stretch gap-5 py-1">
          {children.map((child, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              className="min-w-0 shrink-0 grow-0 basis-full sm:basis-[calc(50%-10px)] lg:basis-[calc(33.333%-13.34px)]"
            >
              {child}
            </div>
          ))}
        </div>
      </div>

      {showChrome && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1" aria-label="Choose slide">
            {Array.from({ length: snapCount }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => emblaApi?.scrollTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === selected}
                className="group flex min-h-6 min-w-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green"
              >
                <span
                  aria-hidden
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === selected ? 'w-6 bg-green' : 'w-1.5 bg-border group-hover:bg-text-faint',
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div
              aria-hidden
              className="mr-1 font-mono text-[11px] tabular-nums tracking-wide text-text-faint"
            >
              {pad(counter)} / {pad(count)}
            </div>
            {showArrows && (
              <>
                <button
                  type="button"
                  aria-label="Previous slide"
                  aria-disabled={!canPrev}
                  disabled={!canPrev}
                  onClick={() => emblaApi?.scrollPrev()}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-bg-raised/90 text-text-muted transition-all hover:border-green hover:text-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-border disabled:hover:text-text-muted"
                >
                  <ArrowIcon dir="prev" />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  aria-disabled={!canNext}
                  disabled={!canNext}
                  onClick={() => emblaApi?.scrollNext()}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-bg-raised/90 text-text-muted transition-all hover:border-green hover:text-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-border disabled:hover:text-text-muted"
                >
                  <ArrowIcon dir="next" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
