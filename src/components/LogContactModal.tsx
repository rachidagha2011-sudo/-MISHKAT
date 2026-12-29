import React, { useEffect, useState } from 'react';
import { Gift, Home, MessageCircle, Phone, X } from 'lucide-react';
import { SCHEMA_LIMITS } from '../lib/validation';
import { ContactType, RelativeRecord } from '../types';

interface LogContactModalProps {
  relative: RelativeRecord | null;
  onClose: () => void;
  onConfirm: (contactType: ContactType, note: string) => Promise<void>;
}

const CONTACT_OPTIONS: { type: ContactType; label: string; icon: React.ReactNode }[] = [
  { type: 'call', label: 'مكالمة هاتفية', icon: <Phone className="w-4 h-4" /> },
  { type: 'visit', label: 'زيارة عائلية', icon: <Home className="w-4 h-4" /> },
  { type: 'message', label: 'رسالة اطمئنان', icon: <MessageCircle className="w-4 h-4" /> },
  { type: 'gift', label: 'هدية أو صلة', icon: <Gift className="w-4 h-4" /> },
];

export const LogContactModal: React.FC<LogContactModalProps> = ({
  relative,
  onClose,
  onConfirm,
}) => {
  const [contactType, setContactType] = useState<ContactType>('call');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (relative) {
      setContactType('call');
      setNote('');
      setError('');
    }
  }, [relative]);

  if (!relative) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onConfirm(contactType, note.trim());
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تسجيل التواصل.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-contact-title"
    >
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-t-3xl sm:rounded-2xl w-full max-w-md shadow-xl">
        <div className="w-10 h-1.5 bg-stone-300 dark:bg-stone-700 rounded-full mx-auto my-3 sm:hidden" />

        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800">
          <div>
            <h2 id="log-contact-title" className="text-lg font-bold">
              تسجيل تواصل جديد
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              {relative.name} · {relative.relation}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          <div>
            <span className="block text-sm font-semibold mb-2">طريقة التواصل</span>
            <div className="grid grid-cols-2 gap-2.5">
              {CONTACT_OPTIONS.map((option) => (
                <button
                  key={option.type}
                  type="button"
                  onClick={() => setContactType(option.type)}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center gap-2.5 transition-colors ${
                    contactType === option.type
                      ? 'bg-emerald-800 border-emerald-800 text-white'
                      : 'bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200 hover:border-stone-300 dark:hover:border-stone-700'
                  }`}
                >
                  {option.icon}
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="contact-note" className="block text-sm font-semibold mb-1.5">
              ملاحظة مختصرة (اختياري)
            </label>
            <textarea
              id="contact-note"
              rows={2}
              maxLength={SCHEMA_LIMITS.LOG_NOTE_MAX}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثال: اطمأننت على صحته واتفقنا على زيارة الجمعة"
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 resize-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {saving ? 'جاري التسجيل...' : 'تأكيد تسجيل الصلة'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-sm font-medium hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
