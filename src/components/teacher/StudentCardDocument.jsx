import React, { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, Loader2, Trash2, Upload, X } from "lucide-react";

const LABEL = "תעודת סטודנט/ית (אפציונלי) - לא יוצג לתלמידים";

/**
 * תעודת הסטודנט/ית של המורה (שדה Gn02_verified_documentary).
 * יש תמונה — כפתור "הצג תמונה" שפותח חלון שאפשר לסגור.
 * אין תמונה — כפתור "העלה תעודה" ששולח את התמונה ל-API.
 */
export default function StudentCardDocument({ src, onUpload, onRemove, uploading = false, removing = false }) {
  const [open, setOpen] = useState(false);
  // תמונה שלא נטענה (למשל ערך NULL מה-API) פשוט לא מוצגת — בלי הודעת שגיאה.
  const [broken, setBroken] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setBroken(false);
    setOpen(false);
  }, [src]);

  const hasImage = Boolean(src) && !broken;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 py-1">
        {hasImage ? (
          <>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-heading font-medium text-primary transition-colors hover:bg-primary/20 min-h-[36px]"
            >
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
              הצג תמונה
            </button>
            <button
              type="button"
              onClick={() => onRemove?.()}
              disabled={removing}
              aria-label="מחיקת התעודה"
              title="מחיקת התעודה"
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-destructive/10 px-2 py-1.5 text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-60"
            >
              {removing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </>
        ) : (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) onUpload?.(file);
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-heading font-medium text-primary transition-colors hover:bg-primary/20 disabled:opacity-60 min-h-[36px]"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              העלה תעודה
            </button>
          </>
        )}
        <span className="text-[11px] font-body text-muted-foreground">{LABEL}</span>
      </div>

      {open && hasImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={LABEL}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h3 className="text-sm font-heading font-semibold text-foreground">{LABEL}</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="סגירת התמונה"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative overflow-hidden bg-white p-3">
              <img
                src={src}
                alt="תעודת סטודנט/ית של המורה"
                className="block max-h-[70vh] w-full bg-white object-contain"
                onError={() => setBroken(true)}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 bottom-6 h-10 rounded-full bg-black/70 blur-xl"
              />
              <span className="absolute inset-x-3 bottom-3 rounded-lg bg-black px-4 py-2 text-center text-xs font-heading font-semibold text-white sm:text-sm">
                {LABEL}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}