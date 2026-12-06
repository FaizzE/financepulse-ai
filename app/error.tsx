"use client";
import Icon from "@/components/Icon";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main
      id="main-content"
      className="container-app flex min-h-[60vh] flex-col items-center justify-center py-16 text-center"
    >
      <span className="rounded-2xl bg-muted p-4 text-primary">
        <Icon name="pulse" size={28} />
      </span>
      <p className="eyebrow mt-6">A momentary pause</p>
      <h1 className="mt-4 text-3xl font-medium tracking-tight">
        We couldn’t load this view.
      </h1>
      <p className="mt-4 max-w-sm subtle">
        Please try again to get back to your workspace.
      </p>
      <button onClick={reset} className="btn-primary mt-7">
        Try again <Icon name="refresh" size={16} />
      </button>
    </main>
  );
}
