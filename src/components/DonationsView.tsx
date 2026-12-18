import React, {useState} from 'react';
import {CheckCircle2, HandCoins} from 'lucide-react';
import {DONATION_GOALS} from '../data/seedData';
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

  const totalCollected = donations.reduce((sum, d) => sum + d.amountUgx, 0);
  const verifiedTotal = donations
    .filter((d) => d.verified)
    .reduce((sum, d) => sum + d.amountUgx, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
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
      reference: reference.trim() || `${method.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`,
    });

    setReceipt(created);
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
            funds. Individual donor records are protected in the Admin Database Console.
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
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800 space-y-1">
                <p className="text-xs font-semibold text-[#14532D] dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  JazakAllahu Khayran! Receipt Issued
                </p>
                <p className="font-mono-tabular text-xs text-stone-700 dark:text-zinc-200">
                  Receipt: {receipt.receiptCode} · UGX {receipt.amountUgx.toLocaleString()} (
                  {receipt.category})
                </p>
                <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                  Recorded for Association Admin verification in the protected treasury ledger.
                </p>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-sm font-semibold transition-colors"
            >
              Log Contribution &amp; Generate Receipt
            </button>
          </form>
        </section>

        {/* Admin-Protected Ledger Notice */}
        <aside className="lg:col-span-5 bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-stone-950 dark:text-white">
            Admin-Protected Treasury Ledger
          </h2>
          <p className="text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
            In line with donor confidentiality and BUMSA Article 13 treasury stewardship, full
            transaction tables, donor names, and phone references are restricted exclusively to the
            Association Admin inside the passcode-protected Database Console.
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
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="w-full py-2.5 px-4 rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold"
          >
            {isAdminAuthenticated
              ? 'View Full Donations Database in Admin Console'
              : 'Admin Login to Manage Treasury Ledger'}
          </button>
        </aside>
      </div>
    </div>
  );
};
