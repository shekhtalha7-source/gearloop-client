"use client"; // runs in the browser

import { useEffect } from "react"; // used to listen to the Escape key

type Props = {
  open: boolean; // true = show the dialog
  title: string; // big text on top
  message: string; // small explain text
  confirmText?: string; // text of the main button
  cancelText?: string; // text of the back button
  tone?: "danger" | "success"; // red for remove or cancel, green for complete
  loading?: boolean; // true while the API request is running
  onConfirm: () => void; // runs when the main button is clicked
  onClose: () => void; // runs when the user goes back
};

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Back",
  tone = "danger",
  loading = false,
  onConfirm,
  onClose,
}: Props) {
  // Close the dialog when the user presses Escape (not while loading)
  useEffect(() => {
    if (!open) return; // do nothing when closed
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey); // clean up
  }, [open, loading, onClose]);

  if (!open) return null; // draw nothing when closed

  // Main button color depends on the tone
  const confirmColor =
    tone === "danger" ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700";

  return (
    // Dark blurred backdrop; clicking it closes the dialog
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={() => !loading && onClose()}
    >
      {/* Dialog card; stopPropagation so clicks inside do not close it */}
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md overflow-hidden rounded-xl border border-white/10 bg-neutral-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title and message */}
        <div className="px-6 py-5">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/60">{message}</p>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 border-t border-white/10 bg-black/20 px-6 py-4">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10 disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60 ${confirmColor}`}
          >
            {loading ? "Please wait..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}