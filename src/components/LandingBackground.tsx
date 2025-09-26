import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

const backgroundStyle: CSSProperties = {
  background: '#020617',
  backgroundImage: `
    linear-gradient(to right, rgba(71,85,105,0.15) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(71,85,105,0.15) 1px, transparent 1px),
    radial-gradient(circle at 50% 60%, rgba(236,72,153,0.15) 0%, rgba(168,85,247,0.05) 40%, transparent 70%)
  `,
  backgroundSize: '40px 40px, 40px 40px, 100% 100%',
};

interface LandingBackgroundProps {
  children: ReactNode;
  className?: string;
  overlayClassName?: string;
}

export function LandingBackground({
  children,
  className,
  overlayClassName,
}: LandingBackgroundProps) {
  return (
    <div className={cn('relative min-h-screen w-full bg-[#020617] text-slate-100', className)}>
      <div
        className={cn('absolute inset-0 -z-10 opacity-95', overlayClassName)}
        style={backgroundStyle}
        aria-hidden="true"
      />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
