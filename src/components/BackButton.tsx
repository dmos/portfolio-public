import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDownLeft } from 'lucide-react';
import styles from './BackButton.module.css';

interface BackButtonProps {
  onClick: () => void;
  label?: string;
}

type BackButtonPhase = 'inline' | 'sticky' | 'morphing-out';

const BACK_BUTTON_STICKY_EVENT = 'backButtonSticky';
const BACK_BUTTON_UNSTICKY_EVENT = 'backButtonUnsticky';
const HYSTERESIS = 24;
const MORPH_OUT_MS = 450;

export const BackButton: React.FC<BackButtonProps> = ({ onClick, label = 'Back to Home' }) => {
  const [phase, setPhase] = useState<BackButtonPhase>('inline');
  const [mounted, setMounted] = useState(false);
  const [stickyPosition, setStickyPosition] = useState({ top: 9, left: 20 });
  const [reservedHeight, setReservedHeight] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const originalTop = useRef<number | null>(null);
  const phaseRef = useRef<BackButtonPhase>('inline');
  const menuIconBoxPosition = useRef<{ top: number; left: number } | null>(null);
  const morphOutTimer = useRef<number | null>(null);

  const measureInline = useCallback(() => {
    if (!buttonRef.current) return;
    const el = buttonRef.current;
    const style = window.getComputedStyle(el);
    const marginBottom = parseFloat(style.marginBottom) || 0;
    setReservedHeight(el.offsetHeight + marginBottom);
  }, []);

  const syncOriginalTop = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    originalTop.current = rect.top + window.scrollY;
  }, []);

  const calculateMenuPosition = useCallback(() => {
    const menuIconBox = document.querySelector('[class*="menuIconBox"]') as HTMLElement | null;
    const header = document.querySelector('[class*="header"]') as HTMLElement | null;

    if (menuIconBox) {
      const menuIconBoxRect = menuIconBox.getBoundingClientRect();
      menuIconBoxPosition.current = {
        top: menuIconBoxRect.top,
        left: menuIconBoxRect.left,
      };
      return;
    }

    const headerRect = header?.getBoundingClientRect();
    if (headerRect) {
      menuIconBoxPosition.current = {
        top: headerRect.top + 10,
        left: headerRect.left + 20,
      };
    }
  }, []);

  const enterSticky = useCallback(() => {
    measureInline();
    calculateMenuPosition();
    if (menuIconBoxPosition.current) {
      setStickyPosition(menuIconBoxPosition.current);
    }
    phaseRef.current = 'sticky';
    setPhase('sticky');
    window.dispatchEvent(new CustomEvent(BACK_BUTTON_STICKY_EVENT));
  }, [calculateMenuPosition, measureInline]);

  const completeMorphOut = useCallback(() => {
    if (morphOutTimer.current !== null) {
      window.clearTimeout(morphOutTimer.current);
      morphOutTimer.current = null;
    }
    phaseRef.current = 'inline';
    setPhase('inline');
    window.dispatchEvent(new CustomEvent(BACK_BUTTON_UNSTICKY_EVENT));
    requestAnimationFrame(() => {
      syncOriginalTop();
    });
  }, [syncOriginalTop]);

  const startMorphOut = useCallback(() => {
    if (phaseRef.current !== 'sticky') return;
    phaseRef.current = 'morphing-out';
    setPhase('morphing-out');
    morphOutTimer.current = window.setTimeout(completeMorphOut, MORPH_OUT_MS);
  }, [completeMorphOut]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (phase === 'inline') {
      measureInline();
      syncOriginalTop();
    }
  }, [phase, label, measureInline, syncOriginalTop]);

  useEffect(() => {
    calculateMenuPosition();
    window.addEventListener('resize', calculateMenuPosition);
    return () => window.removeEventListener('resize', calculateMenuPosition);
  }, [calculateMenuPosition]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (phaseRef.current === 'morphing-out') {
            ticking = false;
            return;
          }

          const currentScrollY = window.scrollY;

          if (originalTop.current === null && buttonRef.current && phaseRef.current === 'inline') {
            syncOriginalTop();
          }

          if (originalTop.current === null) {
            ticking = false;
            return;
          }

          const headerHeight = window.innerWidth >= 768 ? 80 : 64;
          const stickyTop = headerHeight + 10;
          const scrollThreshold = originalTop.current - stickyTop;
          const shouldStick = currentScrollY > scrollThreshold && currentScrollY > 50;
          const shouldUnstick = currentScrollY <= 50 || currentScrollY <= scrollThreshold - HYSTERESIS;

          if (phaseRef.current === 'sticky' && shouldUnstick) {
            startMorphOut();
          } else if (phaseRef.current === 'inline' && shouldStick) {
            enterSticky();
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    phaseRef.current = 'inline';
    setPhase('inline');
    originalTop.current = null;

    const timeoutId = window.setTimeout(() => {
      syncOriginalTop();
      handleScroll();
    }, 100);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', () => {
      originalTop.current = null;
      calculateMenuPosition();
      if (phaseRef.current === 'inline') {
        syncOriginalTop();
        measureInline();
      }
      handleScroll();
    }, { passive: true });

    return () => {
      window.clearTimeout(timeoutId);
      if (morphOutTimer.current !== null) {
        window.clearTimeout(morphOutTimer.current);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [calculateMenuPosition, enterSticky, measureInline, startMorphOut, syncOriginalTop]);

  const isFixed = phase === 'sticky' || phase === 'morphing-out';

  const handleAnimationEnd = (event: React.AnimationEvent<HTMLButtonElement>) => {
    if (phaseRef.current === 'morphing-out' && event.animationName.includes('morphToMenu')) {
      completeMorphOut();
    }
  };

  const buttonElement = (
    <button
      ref={buttonRef}
      className={`${styles.backButton} ${isFixed ? styles.sticky : ''} ${phase === 'morphing-out' ? styles.morphingOut : ''}`}
      onClick={onClick}
      onAnimationEnd={handleAnimationEnd}
      style={
        isFixed
          ? {
              top: `${stickyPosition.top}px`,
              left: `${stickyPosition.left}px`,
            }
          : undefined
      }
    >
      <span className={styles.label}>{label}</span>
      <ArrowDownLeft className={styles.icon} />
    </button>
  );

  return (
    <>
      {isFixed && reservedHeight > 0 && (
        <div className={styles.placeholder} style={{ height: reservedHeight }} aria-hidden="true" />
      )}
      {isFixed && mounted ? createPortal(buttonElement, document.body) : buttonElement}
    </>
  );
};
