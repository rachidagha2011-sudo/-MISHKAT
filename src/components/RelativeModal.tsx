import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  FREQUENCY_PRESETS,
  RELATION_PRESETS,
  SCHEMA_LIMITS,
  clampFrequencyDays,
} from '../lib/validation';
import { RelativeRecord } from '../types';

interface RelativeModalProps {
  isOpen: boolean;
  editingRelative: RelativeRecord | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    relation: string;
    phone: string;
    frequencyDays: number;
    notes: string;
  }) => Promise<void>;
}

export const RelativeModal: React.FC<RelativeModalProps> = ({
  isOpen,
  editingRelative,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('الأم');
  const [phone, setPhone] = useState('');
  const [frequencyDays, setFrequencyDays] = useState(7);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRelative) {
      setName(editingRelative.name);
      setRelation(editingRelative.relation);
      setPhone(editingRelative.phone);
      setFrequencyDays(editingRelative.frequencyDays);
      setNotes(editingRelative.notes);
    } else {
      setName('');
      setRelation('الأم');
      setPhone('');
      setFrequencyDays(7);
      setNotes('');
    }
    setError('');
  }, [isOpen, editingRelative]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('يرجى كتابة اسم القريب.');
      return;
    }
    if (!relation.trim()) {
      setError('يرجى تحديد صلة القرابة.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave({
        name: name.trim(),
        relation: relation.trim(),
        phone: phone.trim(),
        frequencyDays: clampFrequencyDays(frequencyDays),
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر حفظ البيانات.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="relative-modal-title"
    >
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="w-10 h-1.5 bg-stone-300 dark:bg-stone-700 rounded-full mx-auto my-3 sm:hidden" />

        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800">
          <h2 id="relative-modal-title" className="text-lg font-bold">
            {editingRelative ? 'تعديل بيانات القريب' : 'إضافة قريب جديد'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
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
            <label htmlFor="rel-name" className="block text-sm font-semibold mb-1.5">
              الاسم
            </label>
            <input
              id="rel-name"
              type="text"
              required
              maxLength={SCHEMA_LIMITS.RELATIVE_NAME_MAX}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: الخال محمد"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="rel-relation" className="block text-sm font-semibold mb-1.5">
              صلة القرابة
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {RELATION_PRESETS.slice(0, 8).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRelation(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    relation === preset
                      ? 'bg-emerald-800 text-white'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              id="rel-relation"
              type="text"
              required
              maxLength={SCHEMA_LIMITS.RELATION_MAX}
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              placeholder="أو اكتب صلة القرابة..."
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="rel-phone" className="block text-sm font-semibold mb-1.5">
              رقم الهاتف (اختياري)
            </label>
            <input
              id="rel-phone"
              type="tel"
              dir="ltr"
              maxLength={SCHEMA_LIMITS.PHONE_MAX}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+966 5X XXX XXXX"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm text-left tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold mb-2">وتيرة التذكير بالتواصل</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FREQUENCY_PRESETS.map((preset) => (
                <button
                  key={preset.days}
                  type="button"
                  onClick={() => setFrequencyDays(preset.days)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    frequencyDays === preset.days
                      ? 'bg-emerald-800 border-emerald-800 text-white'
                      : 'bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:border-stone-300 dark:hover:border-stone-700'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="rel-notes" className="block text-sm font-semibold mb-1.5">
              ملاحظات وتوصيات (اختياري)
            </label>
            <textarea
              id="rel-notes"
              rows={2}
              maxLength={SCHEMA_LIMITS.NOTES_MAX}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: يفضل الاتصال بعد صلاة العصر"
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 resize-none"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {saving ? 'جاري الحفظ...' : editingRelative ? 'حفظ التعديلات' : 'إضافة إلى القائمة'}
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
