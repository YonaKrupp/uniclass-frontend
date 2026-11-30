import React, { useState, useEffect, useCallback } from "react";
import { GraduationCap, Loader2, ChevronDown, ChevronUp, X, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";

// byte[] מהשרת מגיע כמחרוזת base64 (לפעמים עם data:). NULL/"null" = אין תעודה.
const toImageSrc = (value) => {
  if (typeof value !== "string") return null;
  const s = value.trim();
  if (!s || /^(null|undefined)$/i.test(s)) return null;
  if (s.startsWith("data:") || s.startsWith("http")) return s;
  return `data:image/jpeg;base64,${s}`;
};

const formatDate = (value) => {
  const s = String(value ?? "").trim();
  if (!s || /^(null|undefined)$/i.test(s)) return "—";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString("he-IL");
};

/**
 * ממשק ניהול — רשימת המורים מתוך /api/StudentsList/select_teachersList_util
 * (שם, טלפון, תעודת סטודנט/ית מוקטנת ותאריך אימות).
 */
export default function VerifiedTeachersList({ token, refreshKey = 0 }) {
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(true);
  const [previewIndex, setPreviewIndex] = useState(null);
  const [error, setError] = useState("");
  const [verifyingEmail, setVerifyingEmail] = useState("");
  const [actionError, setActionError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const response = await base44.functions.invoke("adminInterfaceProxy", {
        action: "teachersListUtil",
        token,
      });
      const res = response?.data ?? response;
      if (res?.error) {
        setError(res.error);
        setRows([]);
        return;
      }
      setRows(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err.message || "שגיאה בטעינת רשימת המורים");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load, refreshKey]);

  const handleVerify = async (email) => {
    const target = String(email ?? "").trim();
    if (!target) return;
    setVerifyingEmail(target);
    setActionError("");
    try {
      const response = await base44.functions.invoke("adminInterfaceProxy", {
        action: "setTeacherVerified",
        token,
        teacherEmail: target,
      });
      const res = response?.data ?? response;
      if (res?.error) {
        setActionError(res.error);
        return;
      }
      // תאריך האימות מתעדכן לתאריך היום
      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      setRows((prev) => (prev || []).map((row) => {
        const rowEmail = String(row.Gn02_Email ?? row.gn02_Email ?? "").trim();
        return rowEmail === target ? { ...row, gn02_verified_date: todayStr } : row;
      }));
    } catch (err) {
      setActionError(err.message || "שגיאה באימות המורה");
    } finally {
      setVerifyingEmail("");
    }
  };

  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-5 py-4 border-b border-border flex items-center gap-2 hover:bg-muted/30 transition-colors"
      >
        <GraduationCap className="w-5 h-5 text-primary" />
        <h2 className="text-base font-heading font-semibold text-foreground flex-1 text-right">מורים מאומתים — תעודות סטודנט</h2>
        {!loading && rows != null && (
          <span className="text-sm font-body text-muted-foreground bg-muted/60 rounded-full px-2.5 py-0.5">{rows.length}</span>
        )}
        {open ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
      </button>

      {open && actionError && (
        <div className="px-5 py-3 text-sm font-body text-destructive border-b border-border">{actionError}</div>
      )}

      {open && (loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : error ? (
        <div className="px-5 py-6 text-center text-destructive font-body text-sm">{error}</div>
      ) : !rows || rows.length === 0 ? (
        <div className="px-5 py-10 text-center text-muted-foreground font-body text-sm">
          אין נתונים לתצוגה
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="bg-muted/50 text-xs font-heading font-semibold text-muted-foreground">
                <th className="px-4 py-2.5 text-right border-b border-border whitespace-nowrap">שם מורה</th>
                <th className="px-4 py-2.5 text-right border-b border-border whitespace-nowrap">אימייל</th>
                <th className="px-4 py-2.5 text-right border-b border-border whitespace-nowrap">טלפון</th>
                <th className="px-4 py-2.5 text-right border-b border-border whitespace-nowrap">תעודה</th>
                <th className="px-4 py-2.5 text-right border-b border-border whitespace-nowrap">תאריך אימות</th>
                <th className="px-4 py-2.5 text-right border-b border-border whitespace-nowrap">אימות</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row, i) => {
                const src = toImageSrc(row.gn02_verified_documentary);
                const isOpen = previewIndex === i && Boolean(src);
                return (
                  <React.Fragment key={`${row.teacherName}-${i}`}>
                    <tr className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-2.5 text-foreground text-right whitespace-nowrap">{String(row.teacherName ?? "—")}</td>
                      <td className="px-4 py-2.5 text-foreground text-right whitespace-nowrap" dir="ltr">{String(row.Gn02_Email ?? row.gn02_Email ?? "—")}</td>
                      <td className="px-4 py-2.5 text-foreground text-right whitespace-nowrap" dir="ltr">{String(row.gn02_PhoneNumber ?? "—")}</td>
                      <td className="px-4 py-2.5 text-right">
                        {src ? (
                          <button
                            type="button"
                            onClick={() => setPreviewIndex(isOpen ? null : i)}
                            title={isOpen ? "סגירת התעודה" : "הצגת התעודה המקורית"}
                            aria-expanded={isOpen}
                            className="block cursor-pointer"
                          >
                            <img
                              src={src}
                              alt={`תעודת סטודנט/ית של ${row.teacherName ?? "מורה"}`}
                              className={`h-10 w-14 rounded-md border object-cover transition-colors ${isOpen ? "border-primary ring-1 ring-primary/40" : "border-border"}`}
                            />
                          </button>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-foreground text-right whitespace-nowrap">{formatDate(row.gn02_verified_date)}</td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        {(() => {
                          const email = String(row.Gn02_Email ?? row.gn02_Email ?? "").trim();
                          const isBusy = verifyingEmail === email && Boolean(email);
                          return (
                            <button
                              type="button"
                              onClick={() => handleVerify(email)}
                              disabled={!email || Boolean(verifyingEmail)}
                              title="שליחת אימייל אימות למורה"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-heading font-medium text-primary transition-colors hover:bg-primary/20 disabled:opacity-50 min-h-[36px]"
                            >
                              {isBusy ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <ShieldCheck className="w-3.5 h-3.5" />
                              )}
                              שלח אימות
                            </button>
                          );
                        })()}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-muted/20">
                        <td colSpan={6} className="px-4 py-3">
                          <div className="relative inline-block max-w-full">
                            <button
                              type="button"
                              onClick={() => setPreviewIndex(null)}
                              aria-label="סגירת התמונה"
                              title="סגירה"
                              className="absolute left-2 top-2 flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            <img
                              src={src}
                              alt={`תעודת סטודנט/ית של ${row.teacherName ?? "מורה"}`}
                              className="block max-h-[70vh] max-w-full rounded-lg border border-border bg-white object-contain"
                            />
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}

    </div>
  );
}