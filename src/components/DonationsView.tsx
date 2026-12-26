import React, {useState} from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  HandCoins,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  BUMSA_OFFICIAL_PHONE_DISPLAY,
  BUMSA_OFFICIAL_PHONE_LOCAL,
  BUMSA_OFFICIAL_WHATSAPP_DIGITS,
  DONATION_GOALS,
} from '../data/seedData';
import {Donation, DonationCategory, PaymentMethod} from '../types/bumsa';

interface DonationsViewProps {
  donations: Donation[];
  isAdminAuthenticated: boolean;
  onNavigateAdmin: () => void;
  onRecordDonation: (
    payload: Omit<Donation, 'id' | 'receiptCode' | 'verified' | 'date'>
  ) => Donation;
}

const CATEGORIES: DonationCategory[] = [
  'Mosque Maintenance',
  'Iftar & Ramadan',
  'Zakat & Welfare',
  "Da'wah & Literature",
  'General Sadaqah',
];

const PAYMENT_METHODS: PaymentMethod[] = ['MTN MoMo', 'Airtel Money', 'Cash', 'Bank Transfer'];

export const DonationsView: React.FC<DonationsViewProps> = ({
  donations,
  isAdminAuthenticated,
  onNavigateAdmin,
  onRecordDonation,
}) => {
  const [donorName, setDonorName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [donorContact, setDonorContact] = useState('');
  const [category, setCategory] = useState<DonationCategory>('Mosque Maintenance');
  const [amountUgx, setAmountUgx] = useState('50000');
  const [method, setMethod] = useState<PaymentMethod>('MTN MoMo');
  const [reference, setReference] = useState('');
  const [receipt, setReceipt] = useState<Donation | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [pushNotifSent, setPushNotifSent] = useState(false);

  const totalCollected = donations.reduce((sum, d) => sum + d.amountUgx, 0);
  const verifiedTotal = donations
    .filter((d) => d.verified)
    .reduce((sum, d) => sum + d.amountUgx, 0);

  const sendBumsaPaymentNotification = async (created: Donation) => {
    const title = 'BUMSA Nagongera — Payment Recorded';
    const body = `JazakAllahu Khayran! Receipt ${created.receiptCode} for UGX ${created.amountUgx.toLocaleString()} (${created.category}) via ${created.method} has been received. Inquiries: ${BUMSA_OFFICIAL_PHONE_DISPLAY}.`;
    try {
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      let perm = Notification.permission;
      if (perm === 'default') {
        perm = await Notification.requestPermission();
      }
      if (perm === 'granted') {
        if (navigator.serviceWorker?.ready) {
          const reg = await navigator.serviceWorker.ready;
          await reg.showNotification(title, {
            body,
            icon: '/bumsa-icon-192.png',
            badge: '/bumsa-icon-192.png',
            tag: `bumsa-receipt-${created.receiptCode}`,
          });
        } else {
          new Notification(title, {body, icon: '/bumsa-icon-192.png'});
        }
        setPushNotifSent(true);
      }
    } catch {
      // Fallback gracefully to the prominent in-app BUMSA notification card
    }
  };

  const buildReceiptText = (d: Donation) =>
    `Assalamu Alaikum! Official BUMSA Nagongera Contribution Notification\n` +
    `Receipt: ${d.receiptCode}\n` +
    `Donor: ${d.donorName}\n` +
    `Fund: ${d.category}\n` +
    `Amount: UGX ${d.amountUgx.toLocaleString()}\n` +
    `Method: ${d.method}\n` +
    `Ref: ${d.reference}\n` +
    `Date: ${d.date}\n` +
    `Official Payment & WhatsApp: ${BUMSA_OFFICIAL_PHONE_DISPLAY}`;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(BUMSA_OFFICIAL_PHONE_DISPLAY);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleCopyReceipt = async (d: Donation) => {
    try {
      await navigator.clipboard.writeText(buildReceiptText(d));
      setCopiedReceipt(true);
      window.setTimeout(() => setCopiedReceipt(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setPushNotifSent(false);
    const parsedAmount = Number(amountUgx);
    if (!Number.isFinite(parsedAmount) || parsedAmount < 1000) {
      setErrorMsg('Please enter a valid contribution amount of at least UGX 1,000.');
      return;
    }
    if (!isAnonymous && !donorName.trim()) {
      setErrorMsg('Please enter your name or select Anonymous Donor.');
      return;
    }

    const created = onRecordDonation({
      donorName: isAnonymous ? 'Anonymous Donor' : donorName.trim(),
      isAnonymous,
      donorContact: donorContact.trim() || 'Campus Contributor',
      category,
      amountUgx: Math.round(parsedAmount),
      method,
      reference:
        reference.trim() ||
        `${method.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`,
    });

    setReceipt(created);
    void sendBumsaPaymentNotification(created);
    setDonorName('');
    setDonorContact('');
    setReference('');
    setAmountUgx('50000');
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white">
            Donations, Zakat &amp; Sadaqah Tracking
          </h1>
          <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1">
            Support Busitema University Nagongera Campus Mosque, Ramadan Iftar, and Student Welfare
            funds. Official payment &amp; WhatsApp line:{' '}
            <span className="font-mono-tabular font-semibold text-[#14532D] dark:text-emerald-400">
              {BUMSA_OFFICIAL_PHONE_DISPLAY}
            </span>
            .
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div>
            <p className="text-xs text-stone-500 dark:text-zinc-400">Total Recorded</p>
            <p className="font-mono-tabular text-xl font-semibold text-stone-950 dark:text-white">
              UGX {totalCollected.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-stone-500 dark:text-zinc-400">Verified Treasury</p>
            <p className="font-mono-tabular text-xl font-semibold text-[#14532D] dark:text-emerald-400">
              UGX {verifiedTotal.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Fund Goal Progress Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {DONATION_GOALS.map((goal) => {
          const raised = donations
            .filter((d) => d.category === goal.category)
            .reduce((s, d) => s + d.amountUgx, 0);
          const pct = Math.min(100, Math.round((raised / goal.targetUgx) * 100));
          return (
            <div
              key={goal.category}
              className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-stone-900 dark:text-white">
                  {goal.category}
                </h2>
                <span className="font-mono-tabular text-xs font-semibold text-[#14532D] dark:text-emerald-400">
                  {pct}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-stone-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-[#14532D] dark:bg-emerald-500 rounded-full"
                  style={{width: `${pct}%`}}
                />
              </div>
              <p className="font-mono-tabular text-xs text-stone-600 dark:text-zinc-300">
                UGX {raised.toLocaleString()} / {goal.targetUgx.toLocaleString()}
              </p>
              <p className="text-xs text-stone-500 dark:text-zinc-400 leading-relaxed">
                {goal.description}
              </p>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Submit Donation Form */}
        <section className="lg:col-span-7 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-7">
          <div className="flex items-center gap-2 mb-5">
            <HandCoins className="w-5 h-5 text-[#14532D] dark:text-emerald-400" />
            <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
              Record a Contribution
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="flex items-center gap-2.5 text-xs font-medium text-stone-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded border-stone-300 accent-[#14532D]"
              />
              Contribute as Anonymous Donor (Fii Sabilillah)
            </label>

            {!isAnonymous && (
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Donor Full Name
                </label>
                <input
                  type="text"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="e.g. Namukwaya Aisha Sarah"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Fund Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DonationCategory)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Amount (UGX)
                </label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  required
                  value={amountUgx}
                  onChange={(e) => setAmountUgx(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular text-stone-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Payment Channel
                </label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                  Transaction / Ref ID
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="MoMo / Bank Ref"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono-tabular text-stone-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Phone or Email (for receipt verification)
              </label>
              <input
                type="text"
                value={donorContact}
                onChange={(e) => setDonorContact(e.target.value)}
                placeholder="+256 7XX XXX XXX"
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-stone-900 dark:text-white"
              />
            </div>

            {errorMsg && (
              <p className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs">
                {errorMsg}
              </p>
            )}

            {receipt && (
              <div className="p-5 rounded-xl bg-emerald-50 border-2 border-[#14532D]/30 dark:bg-emerald-950/60 dark:border-emerald-700 space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#14532D] dark:text-emerald-300 shrink-0 mt-0.5" />
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-semibold text-[#14532D] dark:text-emerald-200 flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5" />
                      BUMSA Nagongera Notification — Payment Received
                    </p>
                    <p className="text-xs text-stone-700 dark:text-zinc-200 leading-relaxed">
                      JazakAllahu Khayran! May Allah reward your generosity abundantly and grant
                      barakah in your wealth and studies.
                    </p>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-white dark:bg-[#121916] border border-emerald-200 dark:border-emerald-800 text-xs space-y-1 font-mono-tabular text-stone-800 dark:text-zinc-200">
                  <p>Receipt Code: {receipt.receiptCode}</p>
                  <p>
                    Amount: UGX {receipt.amountUgx.toLocaleString()} ({receipt.category})
                  </p>
                  <p>
                    Method: {receipt.method} · Ref: {receipt.reference}
                  </p>
                  <p>Date: {receipt.date}</p>
                </div>
                {pushNotifSent && (
                  <p className="text-[11px] font-medium text-[#14532D] dark:text-emerald-300">
                    A BUMSA payment notification was also sent to your device notifications.
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`https://wa.me/${BUMSA_OFFICIAL_WHATSAPP_DIGITS}?text=${encodeURIComponent(buildReceiptText(receipt))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Confirm Receipt on WhatsApp ({BUMSA_OFFICIAL_PHONE_DISPLAY})
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyReceipt(receipt)}
                    className="px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-stone-800 dark:text-zinc-200 inline-flex items-center gap-1.5"
                  >
                    {copiedReceipt ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Receipt
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold transition-colors"
            >
              Log Contribution &amp; Receive BUMSA Notification
            </button>
          </form>
        </section>

        {/* Official Payment & WhatsApp Contact Card */}
        <aside className="lg:col-span-5 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
            Official Payment &amp; WhatsApp Line
          </h2>
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2.5">
            <p className="text-xs font-semibold text-[#14532D] dark:text-emerald-300">
              MTN MoMo · Airtel Money · Payment Confirmation
            </p>
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono-tabular text-xl font-bold text-stone-950 dark:text-white flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#14532D] dark:text-emerald-400" />
                {BUMSA_OFFICIAL_PHONE_DISPLAY}
              </p>
              <button
                type="button"
                onClick={handleCopyPhone}
                className="px-2.5 py-1.5 rounded-md border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-zinc-900 text-[11px] font-semibold text-[#14532D] dark:text-emerald-300 inline-flex items-center gap-1"
              >
                {copiedPhone ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedPhone ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-[11px] text-stone-600 dark:text-zinc-300 font-mono-tabular">
              Local: {BUMSA_OFFICIAL_PHONE_LOCAL}
            </p>
            <a
              href={`https://wa.me/${BUMSA_OFFICIAL_WHATSAPP_DIGITS}?text=${encodeURIComponent('Assalamu Alaikum! I would like to confirm my Sadaqah / Charity contribution to BUMSA Nagongera.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3.5 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Connect on WhatsApp ({BUMSA_OFFICIAL_PHONE_DISPLAY})
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
            In line with donor confidentiality and BUMSA Article 13 treasury stewardship, all
            personal donor details and payment references are kept strictly private and secure.
          </p>
          <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 space-y-1.5 text-xs">
            <p className="font-semibold text-stone-800 dark:text-zinc-200">
              Summary Verification Metrics
            </p>
            <p className="text-stone-600 dark:text-zinc-400 font-mono-tabular">
              Total Contributions Logged: {donations.length}
            </p>
            <p className="text-stone-600 dark:text-zinc-400 font-mono-tabular">
              Verified Receipts: {donations.filter((d) => d.verified).length} of {donations.length}
            </p>
          </div>
          {isAdminAuthenticated && (
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="w-full py-2.5 px-4 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold"
            >
              View Full Donations Database
            </button>
          )}
        </aside>
      </div>
    </div>
  );
};
