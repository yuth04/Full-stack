"use client";

export interface LoadingOverlayProps {
  label: string;
}

export function LoadingOverlay({ label }: LoadingOverlayProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/30 p-4 backdrop-blur-[3px] animate-in fade-in duration-150"
    >
      <div className="flex items-center gap-3 rounded-full border bg-card/95 px-5 py-3 shadow-2xl">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full bg-primary animate-bounce [animation-delay:-0.2s]" />
          <span className="size-2 rounded-full bg-primary/80 animate-bounce [animation-delay:-0.1s]" />
          <span className="size-2 rounded-full bg-primary/60 animate-bounce" />
        </div>
        <span className="text-sm font-medium tracking-tight">{label}</span>
      </div>
    </div>
  );
}
