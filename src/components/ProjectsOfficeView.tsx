import React, {useState} from 'react';
import {MessageCircle, Package, ShieldCheck, ShoppingBag} from 'lucide-react';
import {ProjectProduct, ProjectProductCategory} from '../types/bumsa';

interface ProjectsOfficeViewProps {
  products: ProjectProduct[];
  isAdminAuthenticated?: boolean;
  onOpenAdminProjects?: () => void;
}

const CATEGORIES: ('All' | ProjectProductCategory)[] = [
  'All',
  'T-Shirt',
  'Sticker',
  'Hoodie',
  'Cap',
  'Books & Mushaf',
  'Other',
];

const OFFICIAL_BUMSA_WHATSAPP_NUMBER = '256752637862';

function formatUgx(amount: number): string {
  return `UGX ${Math.max(0, Math.round(amount)).toLocaleString('en-UG')}`;
}

export const ProjectsOfficeView: React.FC<ProjectsOfficeViewProps> = ({
  products,
  isAdminAuthenticated = false,
  onOpenAdminProjects,
}) => {
  const [filter, setFilter] = useState<'All' | ProjectProductCategory>('All');

  const visibleProducts = products.filter((p) =>
    filter === 'All' ? true : p.category === filter
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-zinc-800 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#14532D] dark:text-emerald-400">
            Official Campus Merchandise
          </p>
          <h1 className="font-display text-3xl font-semibold text-stone-950 dark:text-white mt-1">
            Projects Office
          </h1>
          <p className="text-sm text-stone-600 dark:text-zinc-300 mt-1 max-w-2xl">
            Official BUMSA Nagongera Campus items such as T-shirts, stickers, and campus projects
            supporting our mosque and student welfare activities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isAdminAuthenticated && onOpenAdminProjects && (
            <button
              type="button"
              onClick={onOpenAdminProjects}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#14532D] text-[#14532D] dark:border-emerald-500 dark:text-emerald-300 bg-white dark:bg-zinc-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Manage Products
            </button>
          )}
          <a
            href={`https://wa.me/${OFFICIAL_BUMSA_WHATSAPP_NUMBER}?text=${encodeURIComponent(
              'Assalamu Alaikum BUMSA Nagongera Projects Office, I would like to inquire about BUMSA products.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Contact Projects Office
          </a>
        </div>
      </header>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-stone-100 dark:bg-zinc-900 rounded-xl border border-stone-200 dark:border-zinc-800 w-fit max-w-full">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              filter === cat
                ? 'bg-white dark:bg-zinc-800 text-stone-950 dark:text-white shadow-sm'
                : 'text-stone-600 dark:text-zinc-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Showcase Grid or Clean Ready Space */}
      {visibleProducts.length === 0 ? (
        <div className="bg-white dark:bg-[#121916] border border-dashed border-stone-300 dark:border-zinc-700 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-[#14532D] dark:text-emerald-300">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-semibold text-stone-950 dark:text-white">
            {products.length === 0
              ? 'Projects Office Showcase Ready'
              : `No ${filter} items listed yet`}
          </h2>
          <p className="text-sm text-stone-600 dark:text-zinc-300 max-w-md mx-auto leading-relaxed">
            {products.length === 0
              ? 'Official BUMSA Nagongera Campus products — including T-shirts, stickers, and merchandise — will be posted right here by the Projects Office.'
              : 'Try selecting another category to browse available BUMSA products.'}
          </p>
          {isAdminAuthenticated && onOpenAdminProjects && products.length === 0 && (
            <button
              type="button"
              onClick={onOpenAdminProjects}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#0F4022] text-white text-xs font-semibold"
            >
              <Package className="w-3.5 h-3.5" />
              Post First Product
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProducts.map((product) => {
            const orderMsg = `Assalamu Alaikum BUMSA Nagongera Projects Office, I would like to order: *${product.name}* (${product.category}) — ${formatUgx(product.priceUgx)}.`;
            const isAvailable = product.inStock !== false;
            return (
              <article
                key={product.id}
                className="bg-white dark:bg-[#121916] border border-stone-200 dark:border-zinc-800 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="aspect-[4/3] w-full bg-stone-100 dark:bg-zinc-900 overflow-hidden relative flex items-center justify-center">
                    {product.imageDataUrl ? (
                      <img
                        src={product.imageDataUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-stone-400 dark:text-zinc-600">
                        <ShoppingBag className="w-8 h-8" />
                        <span className="text-xs font-medium">{product.category}</span>
                      </div>
                    )}
                    <span
                      className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        isAvailable
                          ? 'bg-[#14532D] text-white'
                          : 'bg-stone-800 text-stone-200'
                      }`}
                    >
                      {isAvailable ? 'Available' : 'Out of Stock'}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-zinc-400">
                      <span className="font-semibold text-[#14532D] dark:text-emerald-400">
                        {product.category}
                      </span>
                      <span className="font-mono-tabular">{product.postedAt}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-stone-950 dark:text-white leading-snug">
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">
                        {product.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-stone-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                  <span className="font-mono-tabular text-base font-bold text-stone-950 dark:text-white">
                    {formatUgx(product.priceUgx)}
                  </span>
                  <a
                    href={`https://wa.me/${OFFICIAL_BUMSA_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      orderMsg
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      isAvailable
                        ? 'bg-[#14532D] hover:bg-[#0F4022] text-white'
                        : 'bg-stone-200 dark:bg-zinc-800 text-stone-600 dark:text-zinc-300 hover:bg-stone-300'
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    {isAvailable ? 'Order on WhatsApp' : 'Ask Restock'}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
