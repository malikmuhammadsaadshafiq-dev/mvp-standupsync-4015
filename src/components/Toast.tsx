"use client";

import { X, CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToastProps {
  message: string;
  type: "success" | "error";
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  return (
    <div className={cn(
      "fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg animate-slide-up",
      "bg-bg-raised border-border-default",
      type === "success" && "border-l-4 border-l-color-success",
      type === "error" && "border-l-4 border-l-color-error"
    )}>
      {type === "success" ? (
        <CheckCircle className="w-5 h-5 text-color-success" />
      ) : (
        <AlertCircle className="w-5 h-5 text-color-error" />
      )}
      <span className="text-sm font-medium text-text-primary">{message}</span>
      <button
        onClick={onClose}
        className="ml-2 p-1 hover:bg-bg-hover rounded interactive"
      >
        <X className="w-4 h-4 text-text-secondary" />
      </button>
    </div>
  );
}