import { motion } from 'motion/react';
import { Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { CAFE_INFO, OPENING_HOURS } from '../data/cafeData';
import { getCafeOpenStatus } from '../utils/cafeLogic';

interface LocationMapSectionProps {
  onOrderClick: () => void;
}

export function LocationMapSection({ onOrderClick }: LocationMapSectionProps) {
  const openStatus = getCafeOpenStatus(OPENING_HOURS);
  const embedUrl = `https://maps.google.com/maps?q=${CAFE_INFO.coordinates.lat},${CAFE_INFO.coordinates.lng}&z=15&output=embed`;

  return (
    <section
      id="hours"
      className="scroll-mt-20 border-t border-[#2A1A11]/10 bg-[#F2EAE0]/65 py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-sm font-medium text-[#8B4A24]">
            Opening Hours &amp; Location
          </p>
          <h2 className="font-display mt-2 text-3xl font-medium tracking-tight text-[#2A1A11] md:text-4xl [text-wrap:balance]">
            Slow mornings at the Hawthorne corner bar
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#5C4334]">
            Drop in for sunlit window seating, warm cardamom knots straight
            from the deck oven, or order ahead for counter pickup.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12"
        >
          {/* Left column: Opening hours & address details */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#2A1A11]/10 bg-[#FAF6F0] p-7 md:p-9 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-[#2A1A11]/10 pb-5">
                <div className="flex items-center gap-2.5">
                  <Clock
                    className="h-4 w-4 text-[#8B4A24]"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-xl font-medium text-[#2A1A11]">
                    Weekly Hours
                  </h3>
                </div>
                <span className="text-xs font-semibold text-[#8B4A24]">
                  {openStatus.label} · {openStatus.detail}
                </span>
              </div>

              <dl className="mt-5 divide-y divide-[#2A1A11]/8">
                {OPENING_HOURS.map((row) => {
                  const isToday = row.dayIndex === openStatus.currentDayIndex;
                  return (
                    <div
                      key={row.dayName}
                      className={`flex items-center justify-between py-2.5 text-sm ${
                        isToday
                          ? 'font-semibold text-[#2A1A11]'
                          : 'text-[#5C4334]'
                      }`}
                    >
                      <dt>
                        {row.dayName}
                        {isToday && (
                          <span className="ml-2 text-xs font-medium text-[#8B4A24]">
                            (Today)
                          </span>
                        )}
                      </dt>
                      <dd className="tabular-nums">{row.displayHours}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            <div
              id="visit"
              className="mt-8 border-t border-[#2A1A11]/10 pt-6 text-sm text-[#5C4334]"
            >
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#8B4A24]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium text-[#2A1A11]">
                    {CAFE_INFO.addressLine1}
                  </p>
                  <p>{CAFE_INFO.addressLine2}</p>
                  <p className="mt-1 text-xs text-[#7B5E4B]">
                    {CAFE_INFO.neighborhood} · Bike racks &amp; 15-min pickup curb
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <Phone
                  className="h-4 w-4 shrink-0 text-[#8B4A24]"
                  aria-hidden="true"
                />
                <span className="tabular-nums">{CAFE_INFO.phone}</span>
                <span aria-hidden="true">·</span>
                <span>{CAFE_INFO.email}</span>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOrderClick}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#8B4A24] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors duration-150 hover:bg-[#6D3719] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B4A24] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Order Now
                </button>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${CAFE_INFO.coordinates.lat},${CAFE_INFO.coordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#2A1A11]/15 px-4 py-2.5 text-sm font-medium text-[#2A1A11] transition-colors duration-150 hover:bg-[#E7DCCE]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B4A24] whitespace-nowrap shrink-0"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  Get Directions
                </a>
              </div>
            </div>
          </div>

          {/* Right column: Free Keyless Google Maps Embed */}
          <div className="overflow-hidden rounded-2xl border border-[#2A1A11]/10 bg-[#EFE5D8] lg:col-span-7">
            <div
              data-testid="location-map-container"
              className="h-[380px] w-full overflow-hidden rounded-2xl lg:h-full lg:min-h-[460px]"
            >
              <iframe
                title={`Google Map showing ${CAFE_INFO.name} at ${CAFE_INFO.addressLine1}, ${CAFE_INFO.addressLine2}`}
                src={embedUrl}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
