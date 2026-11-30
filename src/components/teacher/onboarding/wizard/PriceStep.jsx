import React from "react";

export default function PriceStep({ value, onChange }) {
  return (
    <div className="space-y-4">
      <label htmlFor="onboarding-price" className="block text-sm font-heading font-semibold text-foreground">
        כמה תקבל על כל שיעור?
      </label>

      <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-body text-muted-foreground">60 ₪</span>
          <span className="text-2xl font-heading font-bold text-primary">{value} ₪</span>
          <span className="text-xs font-body text-muted-foreground">150 ₪</span>
        </div>
        <input
          id="onboarding-price"
          type="range"
          min={60}
          max={150}
          step={5}
          value={value}
          onChange={(event) => onChange(parseInt(event.target.value, 10))}
          className="w-full accent-primary cursor-pointer"
          style={{ touchAction: "none" }}
        />
        <div className="flex items-center justify-between border-t border-border pt-2.5">
          <span className="text-xs font-body text-muted-foreground">לתלמיד יוצג</span>
          <span className="text-base font-heading font-bold text-foreground">
            {(value * 1.18 * 1.15).toFixed(2)} ₪
          </span>
        </div>
      </div>

      <p className="text-xs font-body text-muted-foreground leading-relaxed">
        המחיר לתלמיד יכלול תוספת של מע"מ (18%) והוצאות האתר. הפער בין הסכום שתקבלו למחיר שיוצג לתלמיד נובע מתוספת
        מע"מ ועמלת האתר. שימו לב: הסכום שתקבלו הוא לפני עמלת איזי תלוש, הנגבית בנפרד.
      </p>

      <p className="text-xs font-body text-muted-foreground">
        אפשר לשנות את המחיר בכל רגע בפרופיל המורה.
      </p>
    </div>
  );
}