import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export const BrandLoader = ({ onAnimationComplete }: { onAnimationComplete: () => void }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setStep(1);
      setTimeout(() => {
        setStep(2);
        setTimeout(() => {
          onAnimationComplete();
        }, 1000);
      }, 1500);
    }, 1500);

    return () => clearTimeout(timer);
  }, [onAnimationComplete]);

  return (
    <div className={cn(
      "fixed inset-0 flex items-center justify-center bg-background transition-opacity duration-500",
      step === 2 ? "opacity-0" : "opacity-100"
    )}>
      <div className="relative">
        <div className={cn(
          "text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary via-accent-1 to-accent-2 text-transparent bg-clip-text transition-all duration-1000",
          step === 0 ? "scale-50 opacity-0" : "scale-100 opacity-100",
          step === 1 ? "tracking-normal" : "tracking-[0.5em]"
        )}>
          TradienT
        </div>
        {step >= 1 && (
          <div className={cn(
            "absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-sm text-muted-foreground transition-all duration-500",
            step === 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            Trade Smarter, Learn Better
          </div>
        )}
      </div>
    </div>
  );
};