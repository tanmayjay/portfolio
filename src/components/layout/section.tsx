import { cn } from '@/lib/utils/cn';

import { Container } from './container';

export function Section({
  id,
  eyebrow,
  eyebrowColor,
  title,
  children,
  className,
}: {
  id?: string;
  eyebrow?: string;
  eyebrowColor?: string;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn('border-b border-border py-[88px]', className)}
      style={
        eyebrowColor ? ({ '--section-accent': eyebrowColor } as React.CSSProperties) : undefined
      }
    >
      <Container>
        {eyebrow && (
          <div
            className="mb-2 text-[13px]"
            style={{ color: 'var(--section-accent, var(--text-faint))' }}
          >
            {eyebrow}
          </div>
        )}
        {title && <h2 className="mb-10 text-[28px] leading-tight">{title}</h2>}
        {children}
      </Container>
    </section>
  );
}
