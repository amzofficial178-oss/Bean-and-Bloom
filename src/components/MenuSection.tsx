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
}

export function MenuSection({ cart, onUpdateQty }: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('All');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredItems = filterMenuItems(MENU_ITEMS, selectedCategory);

  const getQtyInCart = (id: string) =>
    cart.find((c) => c.item.id === id)?.quantity ?? 0;

  return (
    <section
      id="menu"
      className="scroll-mt-20 overflow-x-clip border-t border-[#2A1A11]/10 py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        {/* Section Header + Horizontally Scrollable Pill Filter Row */}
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
            className="-mx-6 flex flex-nowrap items-center gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:w-auto md:overflow-visible md:px-0 md:pb-0"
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
                  className={`min-h-[38px] rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#2A1A11] text-[#FAF6F0] shadow-xs'
                      : 'border border-[#2A1A11]/12 bg-[#EFE5D8] text-[#5C4334] hover:bg-[#E7DCCE] hover:text-[#2A1A11]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Unified Large Photo Cards Grid */}
        <div
          data-testid="menu-list"
          className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredItems.map((item, idx) => {
            const qty = getQtyInCart(item.id);
            const imgBroken = !item.image || brokenImages[item.id];
            return (
              <motion.article
                key={item.id}
                data-testid="menu-card"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.05, 0.25),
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
                      <Coffee
                        className="h-7 w-7 text-[#8B4A24]"
                        aria-hidden="true"
                      />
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
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
