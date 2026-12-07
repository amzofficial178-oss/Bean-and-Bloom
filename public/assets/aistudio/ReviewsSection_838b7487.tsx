import { motion } from 'motion/react';
import { Star } from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../data/cafeData';

export function ReviewsSection() {
  return (
    <section
      id="reviews"
      className="scroll-mt-20 border-t border-[#2A1A11]/10 bg-[#FAF6F0] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#8B4A24]">Guest Notes</p>
            <h2 className="font-display mt-2 text-3xl font-medium tracking-tight text-[#2A1A11] md:text-4xl [text-wrap:balance]">
              Morning rituals from our Hawthorne regulars
            </h2>
          </div>

          <div className="flex items-center gap-3 border-t border-[#2A1A11]/10 pt-4 md:border-t-0 md:pt-0">
            <div className="flex items-center gap-1 text-[#C68B59]" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className="h-4 w-4 fill-[#C68B59] text-[#C68B59]"
                />
              ))}
            </div>
            <p className="tabular-nums text-sm font-medium text-[#2A1A11]">
              4.9 / 5.0{' '}
              <span className="font-normal text-[#7B5E4B]">
                from 340+ local reviews
              </span>
            </p>
          </div>
        </motion.div>

        <div
          data-testid="reviews-grid"
          className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3"
        >
          {CUSTOMER_REVIEWS.map((review, index) => (
            <motion.article
              key={review.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.5,
                delay: index * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col justify-between rounded-2xl border border-[#2A1A11]/10 bg-[#F2EAE0]/50 p-7"
            >
              <div>
                <div
                  className="flex items-center gap-1 text-[#C68B59]"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-3.5 w-3.5 fill-[#C68B59] text-[#C68B59]"
                      aria-hidden="true"
                    />
                  ))}
                </div>

                <blockquote className="mt-4 text-base leading-relaxed text-[#2A1A11]">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
              </div>

              <footer className="mt-6 border-t border-[#2A1A11]/10 pt-4">
                <p className="font-display text-base font-medium text-[#2A1A11]">
                  {review.author}
                </p>
                <p className="mt-0.5 text-xs text-[#7B5E4B]">
                  {review.roleAndOrg} · Favorite: {review.favoriteItem}
                </p>
              </footer>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
