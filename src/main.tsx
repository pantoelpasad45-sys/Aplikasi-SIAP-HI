import * as Sentry from "@sentry/react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import "./index.css";

// Defensive DOM patch: prevent React DOMException when browser extensions,
// Google Translate, or external observers alter or unwrap DOM nodes.
if (typeof Node === "function" && Node.prototype) {
  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child.parentNode !== this) {
      if (typeof console !== "undefined" && console.warn) {
        console.warn("Safely bypassed removeChild on node with different parent:", child, this);
      }
      return child;
    }
    return originalRemoveChild.apply(this, [child]) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    newNode: T,
    referenceNode: Node | null
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      if (typeof console !== "undefined" && console.warn) {
        console.warn("Safely bypassed insertBefore on referenceNode with different parent:", referenceNode, this);
      }
      return newNode;
    }
    return originalInsertBefore.apply(this, [newNode, referenceNode]) as T;
  };
}

Sentry.init({
  dsn: import.meta.env['VITE_SENTRY_DSN'] as string | undefined,
  environment: import.meta.env.MODE,
});

const ErrorFallback = ({
  error,
  resetError,
}: {
  error?: Error | unknown;
  resetError?: () => void;
}) => (
  <div className="min-h-screen flex items-center justify-center bg-background p-4 text-center font-sans text-foreground">
    <div className="max-w-md w-full p-6 sm:p-8 bg-card border border-border rounded-xl shadow-lg space-y-4">
      <div className="w-12 h-12 rounded-full bg-destructive/10 text-destructive mx-auto flex items-center justify-center font-bold text-xl">
        !
      </div>
      <div className="space-y-1">
        <h2 className="text-xl font-display font-bold text-foreground">
          Terjadi Kendala pada Aplikasi
        </h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Sistem mendeteksi galat sementara saat memuat tampilan atau data. Silakan coba segarkan halaman atau pulihkan data awal aplikasi.
        </p>
      </div>

      {error instanceof Error && error.message && (
        <div className="text-left bg-muted/50 p-2.5 rounded border border-border text-[11px] font-mono text-muted-foreground overflow-x-auto max-h-24">
          {error.message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2 pt-2 justify-center">
        <button
          type="button"
          onClick={() => {
            if (resetError) resetError();
            window.location.reload();
          }}
          className="px-4 py-2.5 text-xs font-semibold bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition shadow-sm"
        >
          Segarkan Halaman
        </button>
        <button
          type="button"
          onClick={() => {
            try {
              localStorage.clear();
            } catch (_) {}
            window.location.href = '/';
          }}
          className="px-4 py-2.5 text-xs font-semibold border border-border bg-secondary/50 text-foreground rounded-lg hover:bg-secondary transition"
        >
          Pulihkan Data Awal &amp; Ke Beranda
        </button>
      </div>
    </div>
  </div>
);

createRoot(document.getElementById("root")!).render(
  <Sentry.ErrorBoundary
    fallback={({ error, resetError }) => (
      <ErrorFallback error={error} resetError={resetError} />
    )}
  >
    <AppWrapper>
      <App />
    </AppWrapper>
  </Sentry.ErrorBoundary>
);
