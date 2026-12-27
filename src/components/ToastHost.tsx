import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  tone?: "success" | "info" | "error";
}

interface ToastHostProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastHost({ toast, onDismiss }: ToastHostProps) {
  const [closing, setClosing] = useState(false);
  const pausedRef = useRef(false);
  const remainingRef = useRef(3600);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!toast) return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setClosing(false);
    remainingRef.current = 3600;

    const triggerClose = () => {
      setClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        onDismiss();
      }, 220);
    };

    const startTimer = () => {
      startedAtRef.current = Date.now();
      timerRef.current = window.setTimeout(triggerClose, remainingRef.current);
    };

    const pauseTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
        remainingRef.current = Math.max(
          400,
          remainingRef.current - (Date.now() - startedAtRef.current)
        );
      }
    };

    // Princípio Sonner #4: pausar timer quando a aba do navegador fica oculta
    const onVisibility = () => {
      if (document.hidden) {
        pauseTimer();
      } else if (!pausedRef.current) {
        startTimer();
      }
    };

    startTimer();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [toast, onDismiss]);

  if (!toast) return null;

  const handleManualClose = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onDismiss();
    }, 220);
  };

  return (
    <div
      className="pointer-events-none fixed right-3.5 bottom-[max(1rem,env(safe-area-inset-bottom))] left-3.5 z-[70] flex justify-end sm:right-6 sm:bottom-6 sm:left-auto sm:max-w-sm"
      role="status"
      aria-live="polite"
    >
      <div
        key={toast.id}
        data-closing={closing ? "true" : "false"}
        onMouseEnter={() => {
          pausedRef.current = true;
          if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
            remainingRef.current = Math.max(
              400,
              remainingRef.current - (Date.now() - startedAtRef.current)
            );
          }
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
          startedAtRef.current = Date.now();
          timerRef.current = window.setTimeout(() => {
            setClosing(true);
            window.setTimeout(() => onDismiss(), 220);
          }, remainingRef.current);
        }}
        className="sonner-toast pointer-events-auto flex items-start gap-2.5 rounded-xl border border-[#063798]/15 bg-[#041B4D]/95 px-4 py-3 text-white shadow-[0_12px_32px_rgba(4,27,77,0.28)] backdrop-blur-md"
      >
        {toast.tone === "error" ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
        ) : toast.tone === "info" ? (
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#27CCFF]" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold leading-snug text-white">{toast.title}</p>
          {toast.description && (
            <p className="mt-0.5 text-xs leading-snug text-blue-100">
              {toast.description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleManualClose}
          aria-label="Dispensar notificação"
          className="t-pressable inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/60 hover:bg-white/10 hover:text-white sm:h-6 sm:w-6"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
