'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';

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
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    slidesToScroll: 1,
    dragFree: false,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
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

  // Single item still renders without chrome; 3-or-fewer still show controls disabled.
  const showControls = children.length > 1;

  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={ariaLabel}>
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-5">
          {children.map((child, i) => (
            <div
              key={i}
              className="min-w-0 shrink-0 grow-0 basis-full sm:basis-[calc(50%-10px)] lg:basis-[calc(33.333%-14px)]"
            >
              {child}
            </div>
          ))}
        </div>
      </div>

      {showControls && (
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            aria-label="Previous slide"
            disabled={!canPrev}
            onClick={() => emblaApi?.scrollPrev()}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-bg-card text-text-muted transition-colors hover:border-text-faint hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowIcon dir="prev" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            disabled={!canNext}
            onClick={() => emblaApi?.scrollNext()}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-bg-card text-text-muted transition-colors hover:border-text-faint hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowIcon dir="next" />
          </button>
        </div>
      )}
    </div>
  );
}
