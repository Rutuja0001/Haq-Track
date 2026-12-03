import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, Copy, ExternalLink, Loader2, X } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import { AppealDraftResult, HaqCase } from '../types';

interface AppealModalProps {
  caseItem: HaqCase | null;
  effectiveTodayIso: string;
  onClose: () => void;
}

export function AppealModal({ caseItem, effectiveTodayIso, onClose }: AppealModalProps) {
  const { lang, t } = useLocale();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<AppealDraftResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!caseItem) {
      setDraft(null);
      setError('');
      return;
    }

    let cancelled = false;
    async function generate() {
      setLoading(true);
      setError('');
      setDraft(null);
      try {
        const res = await fetch('/api/gemini/draft-appeal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            caseData: caseItem,
            lang,
            effectiveTodayIso,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Could not generate appeal draft.');
        }
        if (!cancelled) {
          setDraft(data as AppealDraftResult);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to draft appeal.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void generate();
    return () => {
      cancelled = true;
    };
  }, [caseItem, lang, effectiveTodayIso]);

  if (!caseItem) return null;

  async function handleCopy() {
    if (!draft) return;
    const text = `${draft.subject}\n\n${draft.letterBody}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="appeal-modal-title"
    >
      <div className="bg-white w-full md:max-w-2xl max-h-[92vh] rounded-t-3xl md:rounded-2xl border border-slate-200 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div>
            <h2 id="appeal-modal-title" className="text-lg font-bold text-slate-900">
              {t.appealTitle}
            </h2>
            <p className="text-xs font-mono-tabular text-slate-500 mt-0.5">
              {caseItem.applicationNumber} · {caseItem.officeName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{t.appealDraftNotice}</span>
          </div>

          {loading && (
            <div className="py-10 flex flex-col items-center justify-center gap-3 text-sm text-slate-600">
              <Loader2 className="w-6 h-6 animate-spin text-[#1E3A5F]" />
              <span>{t.generatingAppeal}</span>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          {draft && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 block">{t.appealAuthorityLabel}</span>
                  <span className="font-semibold text-slate-900">{draft.authorityAddressed}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t.appealSubjectLabel}</span>
                  <span className="font-semibold text-slate-900">{draft.subject}</span>
                </div>
              </div>

              <textarea
                readOnly
                rows={13}
                value={draft.letterBody}
                className="w-full p-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 leading-relaxed focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200 bg-slate-50">
          {draft?.portalUrl ? (
            <a
              href={draft.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] hover:underline"
            >
              <span>{t.officialPortalLink}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span className="text-xs text-slate-500">{t.verifyPortal}</span>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-100"
            >
              {t.closeBtn}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!draft}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#162D4A] disabled:opacity-50"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? t.copiedToast : t.copyAppealBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
