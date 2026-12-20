// Transizione tra le schermate (le vecchie animazioni di battaglia sono state
// sostituite da src/battle/FxCanvas.tsx e battle.css).
import type { ReactNode } from 'react';

// A riposo niente "scale": qualsiasi trasformazione sul contenitore farebbe da riferimento
// agli elementi position: fixed (finestre e schede finirebbero in fondo alle pagine lunghe).
export function ScreenTransition({ children, isTransitioning }: { children: ReactNode; isTransitioning: boolean }) {
  return (
    <div className={`transition-all duration-500 ${isTransitioning ? 'opacity-0 scale-95' : 'opacity-100'}`}>
      {children}
    </div>
  );
}
