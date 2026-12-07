import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ArrowDown, ArrowRight, RotateCw } from 'lucide-react';
import { CAFE_INFO, type MenuItem } from './data/cafeData';
import {
  calculateOrderTotals,
  upsertCartItem,
  type CartItem,
} from './utils/cafeLogic';
import { CoffeeCupCanvas } from './components/CoffeeCupCanvas';
import { MenuSection } from './components/MenuSection';
import { ReviewsSection } from './components/ReviewsSection';
import { LocationMapSection } from './components/LocationMapSection';
import { OrderDrawer } from './components/OrderDrawer';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [roastTone, setRoastTone] = useState<'latte' | 'espresso'>('latte');
  const [cupDegrees, setCupDegrees] = useState(0);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [interiorBroken, setInteriorBroken] = useState(false);

  const totals = calculateOrderTotals(cart);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const handleUpdateQty = (item: MenuItem, delta: number) => {
    setCart((prev) => upsertCartItem(prev, item, delta));
  };

  const handleClearCart = () => setCart([]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FAF6F0] text-[#2A1A11]">
        {/* Google Maps Demo Key Quota Banner (Case A) */}
        {quotaExceeded && (
          <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner,
              visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-amber-950 underline hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {/* Sticky Glass-Blur 3-Zone Top Navigation Bar */}
        <header className="sticky top-0 z-40 border-b border-[#2A1A11]/10 bg-[#FAF6F0]/80 backdrop-blur-md supports-[backdrop-filter]:bg-[#FAF6F0]/75">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4 md:px-10">
            <a
              href="#top"
              className="font-display text-xl font-semibold tracking-tight text-[#2A1A11] whitespace-nowrap shrink-0"
            >
              Bean &amp; Bloom
            </a>

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C4334]"
            >
              <a
                href="#story"
                className="transition-colors hover:text-[#2A1A11] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Story
              </a>
              <a
                href="#menu"
                className="transition-colors hover:text-[#2A1A11] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Menu
              </a>
              <a
                href="#reviews"
                className="transition-colors hover:text-[#2A1A11] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Reviews
              </a>
              <a
                href="#hours"
                className="transition-colors hover:text-[#2A1A11] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Hours
              </a>
              <a
                href="#visit"
                className="transition-colors hover:text-[#2A1A11] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Visit
              </a>
            </nav>

            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#8B4A24] px-5 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors duration-150 hover:bg-[#6D3719] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B4A24] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {totals.itemCount > 0
                  ? `Order Now (${totals.itemCount})`
                  : 'Order Now'}
              </button>
            </div>
          </div>
        </header>

        <main id="top">
          {/* Full-Screen Scroll-Driven 3D Hero & Craftsmanship Stage */}
          <section className="relative overflow-x-clip">
            {/* Soft warm ambient halo lighting behind right hero stage */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-[-10%] z-0 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(218,167,114,0.22)_0%,rgba(242,234,224,0.32)_45%,transparent_72%)] lg:h-[760px] lg:w-[760px]"
            />

            <div className="relative z-10 mx-auto max-w-[1200px] px-6 pt-8 pb-20 md:px-10 md:pt-10 md:pb-28">
              <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-0">
                {/* 1. Headline Block (1st on mobile & desktop) */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 order-1 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:pt-14"
                >
                  <p className="text-sm font-medium text-[#8B4A24]">
                    Hawthorne Roastery &amp; Espresso Bar · Portland
                  </p>
                  <h1 className="font-display mt-3 text-[2.15rem] font-medium leading-[1.08] tracking-tight text-[#2B1A12] sm:text-5xl lg:text-[3.5rem] [text-wrap:balance]">
                    Warm ceramics,{' '}
                    <span className="whitespace-nowrap">single-origin</span> crema,
                    quiet mornings.
                  </h1>
                </motion.div>

                {/* 2. 3D Coffee Cup Viewport (Right under headline on mobile; sticky full-height studio showcase on desktop) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 order-2 lg:sticky lg:top-24 lg:col-span-6 lg:col-start-7 lg:row-span-3 lg:row-start-1"
                >
                  <div className="relative overflow-hidden rounded-3xl border border-[#2A1A11]/10 bg-gradient-to-b from-[#FAF6F0] via-[#F4ECE1] to-[#EDE1D2] p-4 shadow-[0_28px_75px_-30px_rgba(42,26,17,0.14)] md:p-6">
                    {/* Seamless soft radial glow centered behind cup without square edges */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_closest-side_at_50%_40%,rgba(255,250,242,0.92)_0%,rgba(232,191,148,0.28)_44%,rgba(198,139,89,0.08)_70%,transparent_98%)]"
                    />

                    <div className="relative z-10 h-[300px] w-full sm:h-[380px] lg:h-[calc(100svh-16.5rem)] lg:min-h-[480px] lg:max-h-[600px]">
                      <CoffeeCupCanvas
                        scrollRangePx={950}
                        roastTone={roastTone}
                        onRotationChange={(deg) => setCupDegrees(deg)}
                      />
                    </div>

                    <div className="relative z-10 mt-2 flex items-center justify-between border-t border-[#2A1A11]/10 px-2 pt-3 text-xs text-[#5C4334]">
                      <span className="inline-flex items-center gap-1.5">
                        <RotateCw
                          className="h-3.5 w-3.5 text-[#8B4A24]"
                          aria-hidden="true"
                        />
                        Scroll page or drag cup to rotate
                      </span>
                      <span className="tabular-nums font-medium text-[#2A1A11]">
                        {((cupDegrees % 360) + 360) % 360}° orbit
                      </span>
                    </div>

                    {/* Interactive 3D Cup Finish Switch inside the same card */}
                    <div
                      data-testid="pour-finish-toggle"
                      className="relative z-10 mt-3 flex flex-col gap-2.5 border-t border-[#2A1A11]/10 px-2 pt-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <p className="text-xs font-medium text-[#7B5E4B]">
                        Inspect Pour Finish in 3D
                      </p>
                      <div className="inline-flex w-full items-center gap-1 rounded-lg bg-[#E7DCCE]/75 p-1 sm:w-auto">
                        <button
                          type="button"
                          onClick={() => setRoastTone('latte')}
                          className={`min-h-[34px] flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:flex-none ${
                            roastTone === 'latte'
                              ? 'bg-[#FAF6F0] text-[#2A1A11] shadow-xs'
                              : 'text-[#5C4334] hover:text-[#2A1A11]'
                          }`}
                        >
                          Rosetta Oat Latte
                        </button>
                        <button
                          type="button"
                          onClick={() => setRoastTone('espresso')}
                          className={`min-h-[34px] flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:flex-none ${
                            roastTone === 'espresso'
                              ? 'bg-[#FAF6F0] text-[#2A1A11] shadow-xs'
                              : 'text-[#5C4334] hover:text-[#2A1A11]'
                          }`}
                        >
                          Double Crema Espresso
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* 3. Hero Subcopy & Full-Width Mobile CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative z-10 order-3 lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:pt-5 lg:pb-28"
                >
                  <p className="max-w-lg text-base leading-relaxed text-[#5C4334] md:text-lg">
                    Every cup at Bean &amp; Bloom is dialed in at dawn—washed
                    highland coffees, house-steeped botanicals, and laminated
                    cardamom pastry served in wheel-thrown stoneware.
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(true)}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#8B4A24] px-6 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors duration-150 hover:bg-[#6D3719] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B4A24] whitespace-nowrap shrink-0 cursor-pointer sm:w-auto"
                    >
                      Order Now
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <a
                      href="#menu"
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-[#2A1A11]/15 bg-[#FAF6F0]/60 px-5 py-3 text-sm font-medium text-[#2A1A11] transition-colors duration-150 hover:bg-[#E7DCCE]/60 whitespace-nowrap shrink-0 sm:w-auto"
                    >
                      Explore Menu
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </motion.div>

                {/* 4. Roastery Craftsmanship & Space (scrolls beside sticky 3D cup on desktop) */}
                <motion.div
                  id="story"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="order-4 scroll-mt-24 space-y-6 border-t border-[#2A1A11]/10 pt-10 lg:col-span-6 lg:col-start-1 lg:row-start-3 lg:mt-4 lg:pt-12 lg:pb-8"
                >
                  <p className="text-sm font-medium text-[#8B4A24]">
                    Craftsmanship &amp; Space
                  </p>
                  <h2 className="font-display text-3xl font-medium leading-tight text-[#2A1A11] [text-wrap:balance]">
                    Roasted weekly in small batches for sweet clarity
                  </h2>
                  <p className="text-base leading-relaxed text-[#5C4334]">
                    We source seasonal micro-lots from family farms in Guji,
                    Huila, and Tarrazú, roasting lightly so honeyed stone fruit
                    and toasted almond shine through steamed oat milk.
                  </p>

                  <div className="grid grid-cols-3 gap-6 border-y border-[#2A1A11]/10 py-5">
                    <div>
                      <p className="font-display tabular-nums text-2xl font-medium text-[#2A1A11]">
                        19.5g
                      </p>
                      <p className="mt-0.5 text-xs text-[#7B5E4B]">
                        Double dose
                      </p>
                    </div>
                    <div>
                      <p className="font-display tabular-nums text-2xl font-medium text-[#2A1A11]">
                        93°C
                      </p>
                      <p className="mt-0.5 text-xs text-[#7B5E4B]">
                        Brew temperature
                      </p>
                    </div>
                    <div>
                      <p className="font-display tabular-nums text-2xl font-medium text-[#2A1A11]">
                        6:30 AM
                      </p>
                      <p className="mt-0.5 text-xs text-[#7B5E4B]">
                        First pastry bake
                      </p>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-[#2A1A11]/10 bg-[#E7DCCE]">
                    {!interiorBroken ? (
                      <img
                        src={CAFE_INFO.interiorImage}
                        alt="Bean & Bloom sunlit coffee bar counter with warm walnut wood and brass espresso machine"
                        referrerPolicy="no-referrer"
                        onError={() => setInteriorBroken(true)}
                        className="aspect-[16/9] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[16/9] w-full items-center justify-center p-6 text-sm text-[#5C4334]">
                        Sunlit walnut bar &amp; espresso counter at 742 SE
                        Hawthorne Terrace
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Menu & Prices Section with Studio Photography */}
          <MenuSection
            cart={cart}
            onUpdateQty={handleUpdateQty}
            onOpenOrderDrawer={() => setDrawerOpen(true)}
          />

          {/* Customer Reviews Section */}
          <ReviewsSection />

          {/* Opening Hours & Location Map Section */}
          <LocationMapSection
            quotaExceeded={quotaExceeded}
            onOrderClick={() => setDrawerOpen(true)}
          />
        </main>

        {/* Clean Minimal Footer */}
        <footer className="border-t border-[#2A1A11]/10 bg-[#2A1A11] py-12 text-[#FAF6F0]">
          <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 px-6 md:flex-row md:items-center md:px-10">
            <div>
              <p className="font-display text-xl font-medium">Bean &amp; Bloom</p>
              <p className="mt-1 text-xs text-[#D5C5B4]">
                {CAFE_INFO.addressLine1}, {CAFE_INFO.addressLine2} ·{' '}
                {CAFE_INFO.phone}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-[#D5C5B4]">
              <a href="#story" className="hover:text-[#FAF6F0]">
                Story
              </a>
              <a href="#menu" className="hover:text-[#FAF6F0]">
                Menu
              </a>
              <a href="#reviews" className="hover:text-[#FAF6F0]">
                Reviews
              </a>
              <a href="#hours" className="hover:text-[#FAF6F0]">
                Hours
              </a>
              <a href="#visit" className="hover:text-[#FAF6F0]">
                Location
              </a>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="font-semibold text-[#F4D0A4] hover:text-[#FAF6F0] cursor-pointer"
              >
                Order Now
              </button>
            </div>
          </div>
        </footer>

        <OrderDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          cart={cart}
          onUpdateQty={handleUpdateQty}
          onClearCart={handleClearCart}
        />
      </div>
    </MotionConfig>
  );
}
