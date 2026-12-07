import { useState } from 'react';
import { motion } from 'motion/react';
import { Coffee, Minus, Plus } from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategory,
  type MenuItem,
} from '../data/cafeData';
import {
  filterMenuItems,
  formatCurrency,
  type CartItem,
} from '../utils/cafeLogic';

interface MenuSectionProps {
  cart: CartItem[];
  onUpdateQty: (item: MenuItem, delta: number) => void;
  onOpenOrderDrawer: () => void;
}

export function MenuSection({
  cart,
  onUpdateQty,
  onOpenOrderDrawer,
}: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('All');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const featuredItems = MENU_ITEMS.filter((item) => item.featured);
  const filteredItems = filterMenuItems(MENU_ITEMS, selectedCategory);

  const getQtyInCart = (id: string) =>
    cart.find((c) => c.item.id === id)?.quantity ?? 0;

  return (
    <section id="menu" className="scroll-mt-20 border-t border-[#2A1A11]/10 py-20 md:py-28">
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        {/* Section Header + Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#8B4A24]">
              Seasonal Menu &amp; Bakery
            </p>
            <h2 className="font-display mt-2 text-3xl font-medium tracking-tight text-[#2A1A11] md:text-4xl [text-wrap:balance]">
              Roasted in small lots, poured to order
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Menu categories"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#EFE5D8] p-1"
          >
            {MENU_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FAF6F0] text-[#2A1A11] shadow-xs'
                      : 'text-[#5C4334] hover:text-[#2A1A11]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Featured Trio Cards (shown on All) */}
        {selectedCategory === 'All' && (
          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
            {featuredItems.map((item, idx) => {
              const qty = getQtyInCart(item.id);
              const imgBroken = !item.image || brokenImages[item.id];
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.07,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#2A1A11]/10 bg-[#F2EAE0]/55 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#E7DCCE]">
                    {!imgBroken ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [item.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#E7DCCE] p-6 text-center text-[#5C4334]">
                        <Coffee className="h-7 w-7 text-[#8B4A24]" aria-hidden="true" />
                        <span className="font-display text-base font-medium text-[#2A1A11]">
                          {item.name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs text-[#7B5E4B]">{item.meta}</p>
                      <div className="mt-1.5 flex items-baseline justify-between gap-3">
                        <h3 className="font-display text-lg font-medium leading-snug text-[#2A1A11]">
                          {item.name}
                        </h3>
                        <span className="tabular-nums text-base font-semibold text-[#2A1A11] shrink-0">
                          {formatCurrency(item.price)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#5C4334]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#2A1A11]/10 pt-4">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item, 1)}
                          aria-label={`Add ${item.name} to order`}
                          className="min-h-[40px] rounded-lg bg-[#2A1A11] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#8B4A24] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Add to Order
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item, -1)}
                            aria-label={`Remove one ${item.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A1A11]/15 bg-[#FAF6F0] text-[#2A1A11] hover:bg-[#E7DCCE] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="tabular-nums w-6 text-center text-sm font-semibold">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item, 1)}
                            aria-label={`Add another ${item.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A1A11]/15 bg-[#FAF6F0] text-[#2A1A11] hover:bg-[#E7DCCE] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={onOpenOrderDrawer}
                        className="text-xs font-semibold text-[#8B4A24] underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        View Bag
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Complete Photo Menu Ledger */}
        <div className="mt-14">
          <div className="flex items-baseline justify-between border-b border-[#2A1A11]/15 pb-3">
            <h3 className="font-display text-2xl font-medium text-[#2A1A11]">
              {selectedCategory === 'All' ? 'Full House Menu' : selectedCategory}
            </h3>
            <span className="tabular-nums text-xs font-medium text-[#7B5E4B]">
              {filteredItems.length} selections
            </span>
          </div>

          <div
            data-testid="menu-list"
            className="grid grid-cols-1 gap-x-10 divide-y divide-[#2A1A11]/10 md:grid-cols-2"
          >
            {filteredItems.map((item, idx) => {
              const qty = getQtyInCart(item.id);
              const imgBroken = !item.image || brokenImages[`list-${item.id}`];
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(idx * 0.04, 0.24),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex items-start gap-4 py-6"
                >
                  {/* Studio Food & Drink Thumbnail */}
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#2A1A11]/10 bg-[#E7DCCE] sm:h-28 sm:w-28">
                    {!imgBroken ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [`list-${item.id}`]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#8B4A24]">
                        <Coffee className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="font-display text-lg font-medium leading-snug text-[#2A1A11]">
                          {item.name}
                        </h4>
                        <p className="mt-0.5 text-xs text-[#7B5E4B]">
                          {item.category} · {item.meta}
                        </p>
                      </div>
                      <span className="tabular-nums text-base font-semibold text-[#2A1A11] shrink-0">
                        {formatCurrency(item.price)}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#5C4334]">
                      {item.description}
                    </p>

                    <div className="mt-3 flex items-center justify-end">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item, 1)}
                          aria-label={`Add ${item.name} to order`}
                          className="min-h-[34px] rounded-lg border border-[#2A1A11]/20 px-3.5 py-1 text-xs font-semibold text-[#2A1A11] transition-colors hover:border-[#8B4A24] hover:bg-[#8B4A24] hover:text-[#FAF6F0] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          + Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item, -1)}
                            aria-label={`Decrease ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#2A1A11]/15 bg-[#F2EAE0] text-[#2A1A11] hover:bg-[#E7DCCE] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="tabular-nums w-5 text-center text-xs font-semibold">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item, 1)}
                            aria-label={`Increase ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#2A1A11]/15 bg-[#F2EAE0] text-[#2A1A11] hover:bg-[#E7DCCE] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
