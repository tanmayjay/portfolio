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
  const isGallery = count > 3;
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    slidesToScroll: 1,
    dragFree: false,
    loop: isGallery,
  });
  const [selected, setSelected] = useState(0);
  const [snapCount, setSnapCount] = useState(count);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelected(emblaApi.selectedScrollSnap());
    setSnapCount(emblaApi.scrollSnapList().length);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- embla select syncs carousel state on mount
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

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

  return (
    <div
      className="group/slider relative rounded-[10px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-green/50"
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="relative">
        <div
          className={cn('overflow-hidden', isGallery && '-mx-3 px-3 sm:-mx-4 sm:px-4')}
          ref={emblaRef}
        >
          <div className="flex items-stretch gap-5 py-1">
            {children.map((child, i) => (
              <div
                key={i}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                className="min-w-0 shrink-0 grow-0 basis-[82%] sm:basis-[46%] lg:basis-[31%]"
              >
                {child}
              </div>
            ))}
          </div>
        </div>

        {/* Edge fades — balanced gallery gutters, only in peek mode */}
        {isGallery && (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 z-[5] w-3 bg-gradient-to-r from-bg to-transparent sm:w-6"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 z-[5] w-3 bg-gradient-to-l from-bg to-transparent sm:w-6"
            />
          </>
        )}

        {/* Floating gallery arrows — gallery mode only (>3 items) */}
        {isGallery && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => emblaApi?.scrollPrev()}
              className="absolute -left-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-bg-raised/90 text-text-muted shadow-lg backdrop-blur transition-all hover:border-green hover:text-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green sm:inline-flex lg:-left-5 lg:opacity-0 lg:group-hover/slider:opacity-100 lg:group-focus-within/slider:opacity-100"
            >
              <ArrowIcon dir="prev" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => emblaApi?.scrollNext()}
              className="absolute -right-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-bg-raised/90 text-text-muted shadow-lg backdrop-blur transition-all hover:border-green hover:text-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green sm:inline-flex lg:-right-5 lg:opacity-0 lg:group-hover/slider:opacity-100 lg:group-focus-within/slider:opacity-100"
            >
              <ArrowIcon dir="next" />
            </button>
          </>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Choose slide">
          {Array.from({ length: snapCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => emblaApi?.scrollTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === selected}
              className={cn(
                'h-1.5 cursor-pointer rounded-full transition-all',
                i === selected ? 'w-6 bg-green' : 'w-1.5 bg-border hover:bg-text-faint',
              )}
            />
          ))}
        </div>
        <div
          aria-hidden
          className="shrink-0 font-mono text-[11px] tabular-nums tracking-wide text-text-faint"
        >
          {pad(selected + 1)} / {pad(snapCount)}
        </div>
      </div>
    </div>
  );
}
