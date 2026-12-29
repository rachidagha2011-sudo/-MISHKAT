import React, { useEffect, useState } from 'react';
import { Check, Copy, Globe, MessageCircle, Share2, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTemplate } from '../i18n/translations';
import {
  CUSTOM_DOMAIN_ROOT_URL,
  CUSTOM_DOMAIN_SUB_URL,
  buildAppShareMessage,
  getShareableAppUrl,
  isRunningOnCustomDomain,
} from '../lib/shareApp';
import { FamilyGroupRecord } from '../types';

interface ShareAppModalProps {
  isOpen: boolean;
  familyGroup: FamilyGroupRecord | null;
  onClose: () => void;
}

type ShareLinkMode = 'live' | 'subdomain' | 'root';

export const ShareAppModal: React.FC<ShareAppModalProps> = ({
  isOpen,
  familyGroup,
  onClose,
}) => {
  const { t } = useLanguage();
  const [linkMode, setLinkMode] = useState<ShareLinkMode>('live');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLinkMode('live');
      setCopiedLink(false);
      setCopiedMessage(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const liveUrl = getShareableAppUrl();
  const onCustomDomain = isRunningOnCustomDomain();
  const shareUrl =
    linkMode === 'subdomain'
      ? CUSTOM_DOMAIN_SUB_URL
      : linkMode === 'root'
        ? CUSTOM_DOMAIN_ROOT_URL
        : liveUrl;

  const activeInviteCode = familyGroup?.inviteCode;
  const shareMessage = buildAppShareMessage(activeInviteCode, shareUrl, {
    inviteLine1: t.share.shareMsgLine1,
    inviteCodeLine: t.share.shareMsgInvite,
    urlLine: t.share.shareMsgUrl,
    defaultLine1: t.share.shareMsgDefault1,
    defaultLine2: t.share.shareMsgDefault2,
  });

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
  const supportsNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleNativeShare = async () => {
    if (!supportsNativeShare) {
      await handleCopyLink();
      return;
    }
    try {
      await navigator.share({
        title: t.share.nativeTitle,
        text: activeInviteCode
          ? formatTemplate(t.share.nativeTextWithCode, { code: activeInviteCode })
          : t.share.nativeText,
        url: shareUrl,
      });
    } catch {
      // user cancelled or browser rejected share
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-app-modal-title"
    >
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-t-3xl sm:rounded-2xl w-full max-w-lg shadow-xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div
          className="flex items-center justify-between px-6 py-4 border-b border-[#C9A227]/35 text-white"
          style={{
            background: 'linear-gradient(135deg, #046A50 0%, #033F30 100%)',
          }}
        >
          <div className="flex items-center gap-3">
            <img
              src="/mishkat-logo.png"
              alt={t.brand.logoAlt}
              className="w-10 h-10 rounded-xl object-cover ring-1 ring-[#C9A227]/60 shrink-0"
            />
            <div>
              <h2 id="share-app-modal-title" className="text-base font-bold text-[#E8CF78]">
                {t.share.title}
              </h2>
              <p className="text-xs text-emerald-100/85">{t.share.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-emerald-100 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!onCustomDomain && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-stone-300">
                <Globe className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400" />
                <span>{t.share.selectLinkLabel}</span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => setLinkMode('live')}
                  className={`min-h-[38px] px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap truncate ${
                    linkMode === 'live'
                      ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  {t.share.linkLive}
                </button>
                <button
                  type="button"
                  onClick={() => setLinkMode('subdomain')}
                  className={`min-h-[38px] px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap truncate ${
                    linkMode === 'subdomain'
                      ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  mishkat.ma
                </button>
                <button
                  type="button"
                  onClick={() => setLinkMode('root')}
                  className={`min-h-[38px] px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap truncate ${
                    linkMode === 'root'
                      ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  epsenseignant.com
                </button>
              </div>
              {linkMode !== 'live' && (
                <p className="text-[11px] text-amber-700 dark:text-amber-400 leading-relaxed">
                  {t.share.customDomainNotice}
                </p>
              )}
            </div>
          )}

          {/* Canonical URL Box */}
          <div className="space-y-2">
            <label htmlFor="share-app-url-input" className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              {t.share.directLinkLabel}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="share-app-url-input"
                type="text"
                readOnly
                dir="ltr"
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs font-mono text-stone-700 dark:text-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? t.share.linkCopied : t.share.copyLink}</span>
              </button>
            </div>
          </div>

          {/* Share Message Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                {t.share.messagePreviewLabel}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyMessage()}
                className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                {copiedMessage ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedMessage ? t.share.messageCopied : t.share.copyMessage}</span>
              </button>
            </div>
            <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs text-stone-700 dark:text-stone-300 leading-relaxed whitespace-pre-line break-words">
              {shareMessage}
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.share.whatsappBtn}</span>
            </a>

            <button
              type="button"
              onClick={() => void handleNativeShare()}
              className="min-h-[46px] px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>{supportsNativeShare ? t.share.nativeShareBtn : t.share.copyShareBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
