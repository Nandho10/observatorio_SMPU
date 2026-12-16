import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Info, X } from "lucide-react";

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  tone?: "success" | "info";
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

  useEffect(() => {
    if (!toast) return;
    setClosing(false);
    remainingRef.current = 3600;

    const triggerClose = () => {
      setClosing(true);
      window.setTimeout(() => {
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
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [toast, onDismiss]);

  if (!toast) return null;

  const handleManualClose = () => {
    setClosing(true);
    window.setTimeout(() => onDismiss(), 220);
  };

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-[70] flex max-w-sm justify-end sm:right-6 sm:bottom-6"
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
        {toast.tone === "info" ? (
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#27CCFF]" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold leading-snug text-white">{toast.title}</p>
          {toast.description && (
            <p className="mt-0.5 text-[11px] leading-snug text-blue-100/75">
              {toast.description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleManualClose}
          aria-label="Dispensar notificação"
          className="t-pressable rounded-md p-0.5 text-white/60 hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
