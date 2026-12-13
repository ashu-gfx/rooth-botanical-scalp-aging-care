import { CHAPTERS, ChapterId } from '../data/roothData';

interface NavigationOverlayProps {
  open: boolean;
  activeChapter: ChapterId;
  bagCount: number;
  onClose: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onOpenProducts: () => void;
  onOpenSpices: () => void;
  onOpenBag: () => void;
}

const CHAPTER_SUBTITLES: Record<ChapterId, string> = {
  top: 'Introduction',
  about: 'About ROOTH',
  product: 'Product Lineup',
  spice: 'Botanical Spices',
  shop: 'Online Store',
};

export function NavigationOverlay({
  open,
  activeChapter,
  bagCount,
  onClose,
  onSelectChapter,
  onOpenProducts,
  onOpenSpices,
  onOpenBag,
}: NavigationOverlayProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      className="fixed inset-0 z-30 flex flex-col justify-between bg-[#eee6d6] px-8 md:px-24 pt-28 pb-12"
    >
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 md:grid-cols-12 gap-12 items-start my-auto">
        <div className="md:col-span-7 flex flex-col gap-5">
          {CHAPTERS.map((ch, idx) => {
            const isActive = ch.id === activeChapter;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectChapter(ch.id);
                }}
                className="group flex items-baseline gap-6 py-2 text-left border-b border-[#b9ab94]/40 transition-colors hover:border-[#1e1a16]"
              >
                <span className="font-display text-xs tracking-[0.2em] text-[#8f8370] tabular-nums">
                  0{idx + 1}
                </span>
                <span
                  className={`font-display text-3xl md:text-4xl tracking-[0.14em] transition-transform duration-200 group-hover:translate-x-1.5 ${
                    isActive ? 'text-[#1e1a16] font-medium' : 'text-[#474036] font-light'
                  }`}
                >
                  {ch.label}
                </span>
                <span className="ml-auto text-xs text-[#7a6f5d] tracking-wider">
                  {CHAPTER_SUBTITLES[ch.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="md:col-span-5 md:pl-8 flex flex-col gap-8">
          <div>
            <p className="font-display text-[11px] tracking-[0.22em] text-[#8f8370] mb-3">
              CONTENTS
            </p>
            <div className="flex flex-col items-start gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenProducts();
                }}
                className="text-sm text-[#1e1a16] underline-offset-4 hover:underline"
              >
                View full lineup (Straight / Airy)
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSpices();
                }}
                className="text-sm text-[#1e1a16] underline-offset-4 hover:underline"
              >
                Moisture Spice Serum Archive
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBag();
                }}
                className="text-sm text-[#1e1a16] underline-offset-4 hover:underline tabular-nums"
              >
                Shopping Bag ({bagCount})
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-[#b9ab94]/40 text-xs leading-relaxed text-[#6b6152]">
            <p className="font-medium text-[#2d2720] mb-1">A touch of spice for mature hair.</p>
            <p>
              BOTANIST&apos;s dedicated aging-care line. Nourishes from the scalp up for healthy, luminous shine.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl flex items-center justify-between text-[11px] tracking-[0.16em] text-[#8f8370] font-display">
        <span>ROOTH by BOTANIST</span>
        <span>MADE IN JAPAN</span>
      </div>
    </div>
  );
}
