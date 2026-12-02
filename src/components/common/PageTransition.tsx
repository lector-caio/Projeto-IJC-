import React, { useEffect, useState } from 'react';

interface PageTransitionProps {
  isLoading?: boolean;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ isLoading = false }) => {
  const [visible, setVisible] = useState(true);
  const [active, setActive] = useState(true);

  // Smooth fade-in on mount
  useEffect(() => {
    const t1 = setTimeout(() => {
      setVisible(false);
    }, 160);

    const t2 = setTimeout(() => {
      setActive(false);
    }, 420);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // When triggered externally for navigation
  useEffect(() => {
    if (isLoading) {
      setActive(true);
      requestAnimationFrame(() => {
        setVisible(true);
      });
    }
  }, [isLoading]);

  if (!active && !isLoading) return null;

  return (
    <div
      className={`fixed inset-0 z-[999999] flex items-center justify-center bg-white transition-all duration-300 ease-out ${
        visible || isLoading ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden="true"
    >
      {/* Exact Lector 3D Gyroscope Spinner without text */}
      <div className="lector-spinner" style={{ '--size': '56px', '--blade-width': '3.3px' } as any}>
        <span className="ls-blade ls-blade-a" />
        <span className="ls-blade ls-blade-b" />
      </div>
    </div>
  );
};

/**
 * Utility function to smoothly navigate between pages with the transition overlay
 */
export function navigateWithTransition(url: string, onStart?: () => void) {
  if (typeof window === 'undefined') return;
  if (onStart) onStart();

  // Create or activate DOM transition overlay with clean white background and ONLY the spinner
  let overlay = document.getElementById('lector-page-transition-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'lector-page-transition-overlay';
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 9999999;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s ease-out;
      pointer-events: all;
    `;
    overlay.innerHTML = `
      <div class="lector-spinner" style="--size:56px; --blade-width:3.3px; position:relative; width:56px; height:56px; transform:rotateZ(45deg); perspective:1000px;">
        <span class="ls-blade ls-blade-a"></span>
        <span class="ls-blade ls-blade-b"></span>
      </div>
      <style>
        .lector-spinner{--size:56px;--blade-width:calc(var(--size)*.06);position:relative;width:var(--size);height:var(--size);transform:rotateZ(45deg);perspective:1000px;}
        .ls-blade{position:absolute;inset:0;border-radius:50%;animation:lsSpin 1s linear infinite;}
        .ls-blade-a{color:#FF7A1A;transform:rotateX(70deg);}
        .ls-blade-b{color:#00204D;transform:rotateY(70deg);animation-delay:.4s;}
        @keyframes lsSpin{
          0%,100%{box-shadow:var(--blade-width) 0 0 0 currentcolor;}
          12%{box-shadow:var(--blade-width) var(--blade-width) 0 0 currentcolor;}
          25%{box-shadow:0 var(--blade-width) 0 0 currentcolor;}
          37%{box-shadow:calc(var(--blade-width) * -1) var(--blade-width) 0 0 currentcolor;}
          50%{box-shadow:calc(var(--blade-width) * -1) 0 0 0 currentcolor;}
          62%{box-shadow:calc(var(--blade-width) * -1) calc(var(--blade-width) * -1) 0 0 currentcolor;}
          75%{box-shadow:0 calc(var(--blade-width) * -1) 0 0 currentcolor;}
          87%{box-shadow:var(--blade-width) calc(var(--blade-width) * -1) 0 0 currentcolor;}
        }
      </style>
    `;
    document.body.appendChild(overlay);
  }

  requestAnimationFrame(() => {
    if (overlay) overlay.style.opacity = '1';
  });

  setTimeout(() => {
    window.location.href = url;
  }, 190);
}

export default PageTransition;
