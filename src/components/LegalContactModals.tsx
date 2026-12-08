import { type FormEvent, useState } from 'react';
import { CheckCircle2, Mail, Send, ShieldCheck, X } from 'lucide-react';
import { isArabicLang, type StoreLang } from '../data/i18n';

const OWNER_EMAIL = 'rayanhevh@gmail.com';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${OWNER_EMAIL}`;

interface PrivacyPolicyModalProps {
  lang: StoreLang;
  isOpen: boolean;
  onClose: () => void;
  onOpenContact: () => void;
}

export function PrivacyPolicyModal({
  lang,
  isOpen,
  onClose,
  onOpenContact,
}: PrivacyPolicyModalProps) {
  if (!isOpen) return null;
  const isEn = !isArabicLang(lang);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0B0E17] text-[#F4F4F5] p-5 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.9)] custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#FF9900]/35 bg-[#1B1205] text-[#FF9900]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 id="privacy-modal-title" className="font-display text-lg font-extrabold text-white">
              {isEn ? 'Privacy Policy' : 'سياسة الخصوصية'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close privacy policy' : 'إغلاق سياسة الخصوصية'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#CBD5E1] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#CBD5E1]">
          <p>
            {isEn ? (
              <>
                At <strong className="text-white">OmniMarket Global</strong>, we respect your
                privacy and are committed to safeguarding any information you voluntarily share while
                browsing our store or contacting us.
              </>
            ) : (
              <>
                نحن في <strong dir="ltr" className="text-white">OmniMarket Global</strong> نحترم
                خصوصية زوارنا ونلتزم بحماية أي بيانات يتم تقديمها طوعاً أثناء تصفح المتجر أو التواصل
                معنا.
              </>
            )}
          </p>

          <div className="rounded-xl border border-white/10 bg-[#111522] p-4 space-y-2">
            <h4 className="font-display font-bold text-white">
              {isEn ? '1. Information We Collect' : '1. البيانات التي يتم جمعها'}
            </h4>
            <p className="text-xs sm:text-sm text-[#94A3B8]">
              {isEn
                ? 'When you use our Contact Us form, we only ask for your name, email address, and message so we can respond to your inquiry. Your Saved Favorites list is stored locally in your browser only.'
                : 'عند استخدامك لنموذج «اتصل بنا»، نطلب فقط الاسم والبريد الإلكتروني ونص الرسالة لنتمكن من الرد على استفسارك. كما يتم حفظ قائمة «المفضلة» محلياً على متصفحك فقط دون إرسالها إلى أي خوادم خارجية.'}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#111522] p-4 space-y-2">
            <h4 className="font-display font-bold text-white">
              {isEn ? '2. How We Use Information' : '2. كيفية استخدام المعلومات'}
            </h4>
            <p className="text-xs sm:text-sm text-[#94A3B8]">
              {isEn
                ? 'Contact details are used solely to reply to your questions and provide support. We never sell, rent, or share your email address with third-party marketers.'
                : 'تُستخدم بيانات التواصل حصراً للرد على أسئلتك وتقديم الدعم المطلوب. لا نقوم ببيع أو تأجير أو مشاركة بريدك الإلكتروني مع أي جهات تسويقية خارجية.'}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#111522] p-4 space-y-2">
            <h4 className="font-display font-bold text-white">
              {isEn ? '3. External Store Links' : '3. روابط المتاجر الخارجية'}
            </h4>
            <p className="text-xs sm:text-sm text-[#94A3B8]">
              {isEn
                ? 'Clicking order or deal buttons ("Order Now", "Buy Fragrance Now", "Noon Deals") directs you to the official merchant page. Payments and shipping are governed by those platforms’ policies.'
                : 'عند النقر على أزرار الشراء أو التصفح («اطلب الآن»، «شراء العطر الآن»، «عروض نون»)، يتم توجيهك إلى المنصة الرسمية للمنتج. تخضع عمليات الدفع والشحن لسياسة الخصوصية والشروط الخاصة بتلك المنصات.'}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#111522] p-4 space-y-2">
            <h4 className="font-display font-bold text-white">
              {isEn ? '4. Contact & Inquiries' : '4. التواصل والاستفسارات'}
            </h4>
            <p className="text-xs sm:text-sm text-[#94A3B8]">
              {isEn
                ? 'If you have any questions about this policy or wish to update or remove prior messages, feel free to reach out to us at any time.'
                : 'إذا كان لديك أي سؤال حول سياسة الخصوصية أو رغبت في تعديل أو حذف رسائلك، يمكنك مراسلتنا مباشرة في أي وقت.'}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenContact();
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#FF9900] px-4 py-2 text-xs sm:text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBBF24]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{isEn ? 'Contact Us' : 'اتصل بنا'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center rounded-lg border border-white/12 bg-[#141826] px-4 py-2 text-xs sm:text-sm font-semibold text-[#E2E8F0] hover:border-white/25 hover:text-white"
          >
            {isEn ? 'Close' : 'إغلاق'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ContactUsModalProps {
  lang: StoreLang;
  isOpen: boolean;
  onClose: () => void;
}

export function ContactUsModal({ lang, isOpen, onClose }: ContactUsModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorText, setErrorText] = useState('');
  const isEn = !isArabicLang(lang);

  if (!isOpen) return null;

  const handleClose = () => {
    if (status === 'sent') {
      setStatus('idle');
    }
    setErrorText('');
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setErrorText(
        isEn
          ? 'Please enter your name, email address, and message.'
          : 'يرجى تعبئة الاسم والبريد الإلكتروني والرسالة.',
      );
      return;
    }

    setErrorText('');
    setStatus('sending');

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          message: cleanMessage,
          _replyto: cleanEmail,
          _subject: isEn
            ? `New message from ${cleanName} — OmniMarket Global`
            : `رسالة جديدة من ${cleanName} — OmniMarket Global`,
          _template: 'table',
        }),
      });

      if (!response.ok) {
        throw new Error('Request failed');
      }

      setStatus('sent');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
      setErrorText(
        isEn
          ? 'Automatic delivery is temporarily unavailable. You can send your message directly using your email app.'
          : 'تعذر الإرسال التلقائي حالياً. يمكنك إرسال الرسالة مباشرة عبر تطبيق البريد.',
      );
    }
  };

  const mailtoHref = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(
    isEn
      ? `Message from ${name.trim() || 'Store Visitor'} — OmniMarket Global`
      : `رسالة من ${name.trim() || 'زائر المتجر'} — OmniMarket Global`,
  )}&body=${encodeURIComponent(
    isEn
      ? `Name: ${name.trim()}\nEmail: ${email.trim()}\n\nMessage:\n${message.trim()}`
      : `الاسم: ${name.trim()}\nالبريد الإلكتروني: ${email.trim()}\n\nالرسالة:\n${message.trim()}`,
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0B0E17] text-[#F4F4F5] p-5 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.9)] custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#FF9900]/35 bg-[#1B1205] text-[#FF9900]">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 id="contact-modal-title" className="font-display text-lg font-extrabold text-white">
                {isEn ? 'Contact Us' : 'اتصل بنا'}
              </h3>
              <p className="text-xs text-[#94A3B8]">
                {isEn
                  ? 'Send us your message and we will reply by email soon'
                  : 'أرسل رسالتك وسنتواصل معك عبر البريد الإلكتروني في أقرب وقت'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={isEn ? 'Close contact form' : 'إغلاق نافذة اتصل بنا'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#CBD5E1] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {status === 'sent' ? (
          <div className="py-8 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#34D399]/40 bg-[#07261C] text-[#34D399]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h4 className="font-display text-lg font-bold text-white">
              {isEn ? 'Message Sent Successfully!' : 'تم إرسال رسالتك بنجاح!'}
            </h4>
            <p className="text-sm text-[#CBD5E1] max-w-sm mx-auto">
              {isEn
                ? 'Thank you for reaching out. Your message has been sent to our store team and we will respond to your email soon.'
                : 'شكراً لتواصلك معنا. تم إرسال رسالتك إلى إدارة المتجر وسنرد على بريدك الإلكتروني قريباً.'}
            </p>
            <div className="pt-3 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="inline-flex min-h-[40px] items-center rounded-lg border border-white/12 bg-[#141826] px-4 py-2 text-xs sm:text-sm font-semibold text-[#E2E8F0] hover:border-white/25 hover:text-white"
              >
                {isEn ? 'Send Another Message' : 'إرسال رسالة أخرى'}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[40px] items-center rounded-lg bg-[#FF9900] px-5 py-2 text-xs sm:text-sm font-bold text-[#090B10] hover:bg-[#FBBF24]"
              >
                {isEn ? 'Close' : 'إغلاق'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs sm:text-sm font-semibold text-[#E2E8F0] mb-1.5">
                {isEn ? 'Full Name' : 'الاسم الكامل'}
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isEn ? 'Enter your name...' : 'اكتب اسمك هنا...'}
                className="h-11 w-full rounded-lg border border-white/12 bg-[#111522] px-3.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#FF9900] focus:bg-[#151A2A] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs sm:text-sm font-semibold text-[#E2E8F0] mb-1.5">
                {isEn ? 'Email Address' : 'البريد الإلكتروني'}
              </label>
              <input
                id="contact-email"
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="h-11 w-full rounded-lg border border-white/12 bg-[#111522] px-3.5 text-sm text-left text-white placeholder:text-[#64748B] focus:border-[#FF9900] focus:bg-[#151A2A] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs sm:text-sm font-semibold text-[#E2E8F0] mb-1.5">
                {isEn ? 'Message' : 'الرسالة'}
              </label>
              <textarea
                id="contact-message"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isEn
                    ? 'Write your inquiry or request in detail...'
                    : 'اكتب استفسارك أو طلبك بالتفصيل...'
                }
                className="w-full rounded-lg border border-white/12 bg-[#111522] p-3.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#FF9900] focus:bg-[#151A2A] focus:outline-none"
              />
            </div>

            {errorText && (
              <div className="rounded-lg border border-red-500/40 bg-red-950/50 p-3 text-xs text-red-200 space-y-2">
                <p>{errorText}</p>
                {status === 'error' && (
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1.5 font-bold underline underline-offset-4 text-[#FBBF24]"
                  >
                    <span>
                      {isEn
                        ? 'Open email app to send directly'
                        : 'فتح تطبيق البريد للإرسال مباشرة'}
                    </span>
                  </a>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[42px] items-center rounded-lg border border-white/12 bg-[#141826] px-4 py-2 text-sm font-semibold text-[#E2E8F0] hover:border-white/25 hover:text-white"
              >
                {isEn ? 'Close' : 'إغلاق'}
              </button>
              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex min-h-[42px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg bg-[#FF9900] px-6 py-2 text-sm font-bold text-[#090B10] transition-colors hover:bg-[#FBBF24] disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>
                  {status === 'sending'
                    ? isEn
                      ? 'Sending...'
                      : 'جاري الإرسال...'
                    : isEn
                      ? 'Send Message'
                      : 'إرسال الرسالة'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
