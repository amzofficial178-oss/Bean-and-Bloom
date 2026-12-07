import { useCallback, useState } from 'react';
import { motion } from 'motion/react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { CAFE_INFO, OPENING_HOURS } from '../data/cafeData';
import { getCafeOpenStatus } from '../utils/cafeLogic';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as
  | string
  | undefined;

function BeanAndBloomMarker() {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(false);

  const handleOpen = useCallback(() => setInfoOpen(true), []);
  const handleClose = useCallback(() => setInfoOpen(false), []);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={CAFE_INFO.coordinates}
        onClick={handleOpen}
        title="Bean & Bloom Café"
      >
        <Pin
          background="#8B4A24"
          borderColor="#2A1A11"
          glyphColor="#FAF6F0"
          scale={1.2}
        />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={240} onCloseClick={handleClose}>
          <div className="p-1 text-[#2A1A11]">
            <p className="font-display text-sm font-semibold">
              {CAFE_INFO.name}
            </p>
            <p className="mt-0.5 text-xs text-[#5C4334]">
              {CAFE_INFO.addressLine1}
              <br />
              {CAFE_INFO.addressLine2}
            </p>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${CAFE_INFO.coordinates.lat},${CAFE_INFO.coordinates.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-xs font-semibold text-[#8B4A24] underline hover:text-[#6D3719]"
            >
              Directions in Google Maps
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function MapViewportFallback({ reason }: { reason: string }) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#EFE5D8] p-6 text-[#2A1A11]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#8B4A24]">
            {CAFE_INFO.neighborhood}
          </p>
          <h4 className="font-display mt-1 text-xl font-medium">
            {CAFE_INFO.name}
          </h4>
          <p className="mt-1 text-sm text-[#5C4334]">
            {CAFE_INFO.addressLine1}, {CAFE_INFO.addressLine2}
          </p>
        </div>
        <MapPin className="h-5 w-5 shrink-0 text-[#8B4A24]" aria-hidden="true" />
      </div>

      {/* Architectural street grid illustration fallback */}
      <svg
        viewBox="0 0 400 180"
        className="my-4 w-full rounded-lg border border-[#2A1A11]/10 bg-[#FAF6F0]"
        role="img"
        aria-label="Neighborhood street map around Bean & Bloom at 742 SE Hawthorne Terrace"
      >
        <path
          d="M0 55 H400 M0 118 H400 M85 0 V180 M205 0 V180 M318 0 V180"
          stroke="#DFD1BE"
          strokeWidth="10"
          fill="none"
        />
        <path
          d="M0 118 H400"
          stroke="#C68B59"
          strokeWidth="3"
          strokeDasharray="6 4"
          fill="none"
        />
        <rect x="98" y="66" width="95" height="40" rx="4" fill="#EDE1D1" />
        <rect x="218" y="66" width="88" height="40" rx="4" fill="#EDE1D1" />
        <text x="16" y="47" fontSize="10" fill="#7B5E4B" fontFamily="sans-serif">
          SE Yamhill St
        </text>
        <text x="16" y="138" fontSize="10" fill="#7B5E4B" fontFamily="sans-serif">
          SE Hawthorne Terrace
        </text>
        <circle cx="205" cy="118" r="10" fill="#8B4A24" />
        <circle cx="205" cy="118" r="4" fill="#FAF6F0" />
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C4334]">
        <span>{reason}</span>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${CAFE_INFO.coordinates.lat},${CAFE_INFO.coordinates.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-[#8B4A24] underline hover:text-[#6D3719]"
        >
          <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
          Open Directions
        </a>
      </div>
    </div>
  );
}

function InteractiveGoogleMap({ quotaExceeded }: { quotaExceeded: boolean }) {
  const status = useApiLoadingStatus();

  if (
    quotaExceeded ||
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <MapViewportFallback reason="Interactive Google Map is currently paused; use direct navigation below." />
    );
  }

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      defaultCenter={CAFE_INFO.coordinates}
      defaultZoom={15}
      gestureHandling="cooperative"
      disableDefaultUI={false}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      style={{ width: '100%', height: '100%' }}
    >
      <BeanAndBloomMarker />
    </GoogleMap>
  );
}

interface LocationMapSectionProps {
  quotaExceeded: boolean;
  onOrderClick: () => void;
}

export function LocationMapSection({
  quotaExceeded,
  onOrderClick,
}: LocationMapSectionProps) {
  const openStatus = getCafeOpenStatus(OPENING_HOURS);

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

          {/* Right column: Interactive Google Map */}
          <div className="overflow-hidden rounded-2xl border border-[#2A1A11]/10 bg-[#EFE5D8] lg:col-span-7">
            <div
              data-testid="location-map-container"
              className="h-[380px] w-full lg:h-full lg:min-h-[460px]"
            >
              {MAPS_API_KEY && !quotaExceeded ? (
                <APIProvider
                  apiKey={MAPS_API_KEY}
                  libraries={['marker']}
                  language="en"
                  region="US"
                >
                  <InteractiveGoogleMap quotaExceeded={quotaExceeded} />
                </APIProvider>
              ) : (
                <MapViewportFallback reason="Map preview · Click Open Directions for turn-by-turn routing." />
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
