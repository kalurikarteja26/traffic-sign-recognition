import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

type ToastListener = (toast: ToastMessage) => void;
const listeners: ToastListener[] = [];

export const toast = {
  success: (message: string, title = 'Operation Successful', duration = 3500) => {
    emit({ id: Math.random().toString(36).substring(2, 9), type: 'success', title, message, duration });
  },
  error: (message: string, title = 'System Alert', duration = 4500) => {
    emit({ id: Math.random().toString(36).substring(2, 9), type: 'error', title, message, duration });
  },
  warning: (message: string, title = 'Cautionary Notice', duration = 4000) => {
    emit({ id: Math.random().toString(36).substring(2, 9), type: 'warning', title, message, duration });
  },
  info: (message: string, title = 'Update', duration = 3500) => {
    emit({ id: Math.random().toString(36).substring(2, 9), type: 'info', title, message, duration });
  },
};

const emit = (toastItem: ToastMessage) => {
  listeners.forEach((listener) => listener(toastItem));
};

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handleToast = (newToast: ToastMessage) => {
      setToasts((prev) => [...prev, newToast]);
    };
    listeners.push(handleToast);
    return () => {
      const idx = listeners.indexOf(handleToast);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="fixed top-4 right-4 sm:right-6 z-[9999] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={() => removeToast(t.id)} />
      ))}
    </div>
  );
};

interface ToastItemProps {
  toast: ToastMessage;
  onDismiss: () => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, toast.duration || 3500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  const config = {
    success: {
      bg: 'bg-[#101A15]/95 border-[#4FA07B]/50 text-[#A8D5BE]',
      icon: <CheckCircle2 className="w-5 h-5 text-[#6BBF96] shrink-0" />,
      glow: 'shadow-[0_12px_36px_rgba(0,0,0,0.65)]',
      bar: 'bg-[#4FA07B]',
    },
    error: {
      bg: 'bg-[#1E1211]/95 border-[#C25A52]/50 text-[#E5ACA7]',
      icon: <AlertCircle className="w-5 h-5 text-[#DB7A72] shrink-0" />,
      glow: 'shadow-[0_12px_36px_rgba(0,0,0,0.65)]',
      bar: 'bg-[#C25A52]',
    },
    warning: {
      bg: 'bg-[#1E170E]/95 border-[#D49B4B]/50 text-[#EBD09B]',
      icon: <AlertTriangle className="w-5 h-5 text-[#E4B263] shrink-0" />,
      glow: 'shadow-[0_12px_36px_rgba(0,0,0,0.65)]',
      bar: 'bg-[#D49B4B]',
    },
    info: {
      bg: 'bg-[#181410]/95 border-[#C9A45C]/50 text-[#E8D5A8]',
      icon: <Info className="w-5 h-5 text-[#E2C27D] shrink-0" />,
      glow: 'shadow-[0_12px_36px_rgba(0,0,0,0.65)]',
      bar: 'bg-[#C9A45C]',
    },
  }[toast.type];

  return (
    <div
      className={`pointer-events-auto rounded-xl border p-3.5 backdrop-blur-xl transition-all duration-300 animate-in fade-in slide-in-from-top-3 flex items-start gap-3 relative overflow-hidden ${config.bg} ${config.glow}`}
    >
      <div className="mt-0.5">{config.icon}</div>
      <div className="flex-1 min-w-0 pr-2">
        {toast.title && (
          <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-white">
            {toast.title}
          </h4>
        )}
        <p className="text-xs mt-0.5 leading-relaxed break-words">{toast.message}</p>
      </div>
      <button
        onClick={onDismiss}
        className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
        aria-label="Close notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {/* Expiry progress line */}
      <div
        className={`absolute bottom-0 inset-x-0 h-0.5 ${config.bar} opacity-60 animate-pulse`}
      />
    </div>
  );
};
