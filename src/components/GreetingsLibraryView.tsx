import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  GREETING_CATEGORIES,
  GREETING_TEMPLATES,
  GreetingCategoryId,
  GreetingTemplate,
  formatGreetingBody,
} from '../data/greetingsLibrary';
import { formatWhatsAppNumber, generateSafeId } from '../lib/validation';
import { RelativeRecord } from '../types';

interface GreetingsLibraryViewProps {
  relatives: RelativeRecord[];
  initialRelativeId?: string | null;
  initialCategory?: GreetingCategoryId;
  onLogWhatsAppGreeting: (relative: RelativeRecord, greetingTitle: string) => Promise<void>;
}

const CUSTOM_GREETINGS_KEY = 'silat_custom_greetings_v1';

function loadCustomGreetings(): GreetingTemplate[] {
  try {
    const raw = localStorage.getItem(CUSTOM_GREETINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GreetingTemplate[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const GreetingsLibraryView: React.FC<GreetingsLibraryViewProps> = ({
  relatives,
  initialRelativeId = null,
  initialCategory = 'all',
  onLogWhatsAppGreeting,
}) => {
  const [category, setCategory] = useState<GreetingCategoryId>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRelativeId, setSelectedRelativeId] = useState<string>(initialRelativeId || '');
  const [customRecipientName, setCustomRecipientName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loggedId, setLoggedId] = useState<string | null>(null);

  // Custom templates state
  const [customTemplates, setCustomTemplates] = useState<GreetingTemplate[]>(() =>
    loadCustomGreetings()
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<GreetingCategoryId, 'all'>>('checkin');
  const [newBody, setNewBody] = useState('');

  // Editable preview modal before sending/copying
  const [editingDraft, setEditingDraft] = useState<{
    template: GreetingTemplate;
    text: string;
  } | null>(null);

  const selectedRelative = useMemo(
    () => relatives.find((r) => r.id === selectedRelativeId) || null,
    [relatives, selectedRelativeId]
  );

  const effectiveRecipientName = selectedRelative
    ? selectedRelative.name
    : customRecipientName.trim();

  const allTemplates = useMemo(
    () => [...customTemplates, ...GREETING_TEMPLATES],
    [customTemplates]
  );

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTemplates.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q) ||
        item.occasionLabel.toLowerCase().includes(q)
      );
    });
  }, [allTemplates, category, searchQuery]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // clipboard fallback ignored
    }
  };

  const buildWhatsAppUrl = (text: string) => {
    const encoded = encodeURIComponent(text);
    const waNumber = selectedRelative ? formatWhatsAppNumber(selectedRelative.phone) : '';
    return waNumber
      ? `https://wa.me/${waNumber}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  };

  const handleMarkSent = async (template: GreetingTemplate) => {
    if (!selectedRelative) return;
    await onLogWhatsAppGreeting(selectedRelative, template.title);
    setLoggedId(template.id);
    setTimeout(() => setLoggedId((prev) => (prev === template.id ? null : prev)), 2500);
  };

  const handleSaveCustomTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    const item: GreetingTemplate = {
      id: generateSafeId('msg'),
      category: newCategory,
      title: newTitle.trim(),
      occasionLabel: 'رسالة مخصصة',
      body: newBody.trim(),
      isCustom: true,
    };
    const next = [item, ...customTemplates];
    setCustomTemplates(next);
    try {
      localStorage.setItem(CUSTOM_GREETINGS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setNewTitle('');
    setNewBody('');
    setShowAddForm(false);
  };

  const handleDeleteCustomTemplate = (id: string) => {
    const next = customTemplates.filter((t) => t.id !== id);
    setCustomTemplates(next);
    try {
      localStorage.setItem(CUSTOM_GREETINGS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Personalization Bar */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              مكتبة رسائل التهنئة والمباركات
            </h2>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              اختر قريباً لتخصيص الرسالة باسمه تلقائياً، ثم انسخها أو شاركها مباشرة عبر واتساب.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة رسالة خاصة</span>
          </button>
        </div>

        {/* Recipient Personalization Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-stone-100 dark:border-stone-800">
          <div className="md:col-span-5">
            <label htmlFor="greeting-relative-select" className="block text-xs font-semibold mb-1.5">
              إرسال إلى قريب مسجّل
            </label>
            <select
              id="greeting-relative-select"
              value={selectedRelativeId}
              onChange={(e) => setSelectedRelativeId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="">بدون تحديد قريب (مشاركة عامة)</option>
              {relatives.map((rel) => (
                <option key={rel.id} value={rel.id}>
                  {rel.name} — {rel.relation}
                  {rel.phone ? '' : ' (بدون رقم مسجّل)'}
                </option>
              ))}
            </select>
          </div>

          {!selectedRelative ? (
            <div className="md:col-span-4">
              <label htmlFor="greeting-custom-name" className="block text-xs font-semibold mb-1.5">
                أو اكتب اسماً لتخصيص الرسالة
              </label>
              <input
                id="greeting-custom-name"
                type="text"
                maxLength={60}
                value={customRecipientName}
                onChange={(e) => setCustomRecipientName(e.target.value)}
                placeholder="مثال: خالي أبو محمد"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          ) : (
            <div className="md:col-span-4 flex items-end">
              <div className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                <UserCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {selectedRelative.phone
                    ? `جاهز للإرسال لـ ${selectedRelative.name} عبر واتساب`
                    : `تم التخصيص لـ ${selectedRelative.name} (ستختار جهة الاتصال في واتساب)`}
                </span>
              </div>
            </div>
          )}

          <div className="md:col-span-3">
            <label htmlFor="greeting-search" className="block text-xs font-semibold mb-1.5">
              بحث في الرسائل
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="greeting-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="عيد، شفاء، جمعة..."
                className="w-full min-h-[44px] pr-9 pl-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Add Custom Greeting Form */}
      {showAddForm && (
        <form
          onSubmit={handleSaveCustomTemplate}
          className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold">إضافة قالب رسالة خاص بك</h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label="إغلاق"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="custom-msg-title" className="block text-xs font-semibold mb-1.5">
                عنوان الرسالة
              </label>
              <input
                id="custom-msg-title"
                type="text"
                required
                maxLength={80}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="مثال: دعوة غداء عائلي"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label htmlFor="custom-msg-cat" className="block text-xs font-semibold mb-1.5">
                التصنيف
              </label>
              <select
                id="custom-msg-cat"
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as Exclude<GreetingCategoryId, 'all'>)
                }
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {GREETING_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="custom-msg-body" className="block text-xs font-semibold mb-1.5">
              نص الرسالة (يمكنك كتابة {'{name}'} ليُستبدل تلقائياً باسم القريب)
            </label>
            <textarea
              id="custom-msg-body"
              rows={3}
              required
              maxLength={500}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="السلام عليكم {name}، يسعدنا دعوتكم..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 resize-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors"
            >
              حفظ في المكتبة
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-medium"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {/* Category Filter Bar */}
      <div className="flex items-center gap-1 p-1 bg-stone-200/70 dark:bg-stone-800/80 rounded-xl overflow-x-auto">
        {GREETING_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              category === cat.id
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-8 text-center text-sm text-stone-500">
          لا توجد رسائل مطابقة للبحث الحالي.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTemplates.map((template) => {
            const finalText = formatGreetingBody(template.body, effectiveRecipientName);
            const waHref = buildWhatsAppUrl(finalText);
            const isCopied = copiedId === template.id;
            const isLogged = loggedId === template.id;

            return (
              <article
                key={template.id}
                className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-stone-500 dark:text-stone-400">
                        {template.occasionLabel}
                      </div>
                      <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                        {template.title}
                      </h3>
                    </div>
                    {template.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomTemplate(template.id)}
                        aria-label={`حذف ${template.title}`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-800 rounded-xl p-3.5">
                    {finalText}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>إرسال عبر واتساب</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => void handleCopy(template.id, finalText)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingDraft({ template, text: finalText })}
                      className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap"
                    >
                      تعديل قبل الإرسال
                    </button>
                  </div>

                  {selectedRelative && (
                    <button
                      type="button"
                      onClick={() => void handleMarkSent(template)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-800 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isLogged ? 'تم التسجيل' : 'تسجيل في السجل'}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Draft Modal */}
      {editingDraft && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-t-3xl sm:rounded-2xl w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800">
              <h3 className="text-base font-bold">{editingDraft.template.title}</h3>
              <button
                type="button"
                onClick={() => setEditingDraft(null)}
                aria-label="إغلاق"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <textarea
                rows={5}
                value={editingDraft.text}
                onChange={(e) =>
                  setEditingDraft({ ...editingDraft, text: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={buildWhatsAppUrl(editingDraft.text)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (selectedRelative) {
                      void handleMarkSent(editingDraft.template);
                    }
                    setEditingDraft(null);
                  }}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>إرسال عبر واتساب</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    void handleCopy(editingDraft.template.id, editingDraft.text);
                    setEditingDraft(null);
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Copy className="w-4 h-4" />
                  <span>نسخ النص</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
