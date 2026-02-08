"use client";

import React, { useEffect } from "react";
import { create } from "zustand";
import { cn } from "@/lib/utils";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";

/* ─── Types ─── */

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  duration: number;
}

interface ToastStore {
  toasts: ToastItem[];
  add: (toast: Omit<ToastItem, "id">) => void;
  remove: (id: string) => void;
}

/* ─── Store ─── */

const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  add: (toast) =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        { ...toast, id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}` },
      ],
    })),
  remove: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));

/* ─── Hook ─── */

export function useToast() {
  const add = useToastStore((s) => s.add);

  return {
    success: (message: string, duration = 4000) =>
      add({ message, type: "success", duration }),
    error: (message: string, duration = 5000) =>
      add({ message, type: "error", duration }),
    info: (message: string, duration = 4000) =>
      add({ message, type: "info", duration }),
  };
}

/* ─── Single Toast ─── */

const iconMap: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle className="h-5 w-5 text-green-500" />,
  error: <AlertCircle className="h-5 w-5 text-red-500" />,
  info: <Info className="h-5 w-5 text-blue-500" />,
};

const borderMap: Record<ToastType, string> = {
  success: "border-l-green-500",
  error: "border-l-red-500",
  info: "border-l-blue-500",
};

function SingleToast({ toast }: { toast: ToastItem }) {
  const remove = useToastStore((s) => s.remove);

  useEffect(() => {
    const timer = setTimeout(() => remove(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, remove]);

  return (
    <div
      className={cn(
        "pointer-events-auto flex w-80 items-start gap-3 rounded-lg border border-zinc-200 border-l-4 bg-white p-4 shadow-lg dark:border-zinc-700 dark:bg-zinc-900",
        "animate-slideInRight",
        borderMap[toast.type]
      )}
      role="alert"
    >
      <div className="shrink-0 pt-0.5">{iconMap[toast.type]}</div>
      <p className="flex-1 text-sm text-zinc-700 dark:text-zinc-300">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={() => remove(toast.id)}
        className="shrink-0 rounded p-0.5 text-zinc-400 transition-colors hover:text-zinc-600 dark:hover:text-zinc-200"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/* ─── Toast Container ─── */

function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[100] flex flex-col gap-3">
      {toasts.map((toast) => (
        <SingleToast key={toast.id} toast={toast} />
      ))}
    </div>
  );
}

export { ToastContainer };
