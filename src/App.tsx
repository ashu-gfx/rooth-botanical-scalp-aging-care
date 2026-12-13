import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import {
  CHAPTERS,
  ChapterId,
  ProductItem,
  PRODUCTS,
  SpiceInfo,
  SpiceKind,
  SPICES,
} from './data/roothData';
import {
  addBagItem,
  BagItem,
  clamp01,
  getActiveChapter,
  getBagSummary,
  updateBagQuantity,
} from './utils/choreography';
import { RoothCanvas } from './components/RoothCanvas';
import { FrameChrome } from './components/FrameChrome';
import { NavigationOverlay } from './components/NavigationOverlay';
import { ProductModal } from './components/ProductModal';
import { SpiceModal } from './components/SpiceModal';
import { BagDrawer } from './components/BagDrawer';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export default function App() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const highlightedSpiceRef = useRef<SpiceKind | null>(null);

  const [activeChapter, setActiveChapter] = useState<ChapterId>('top');
  const [chromeProgress, setChromeProgress] = useState<number>(0);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [productModalOpen, setProductModalOpen] = useState<boolean>(false);
  const [spiceModalOpen, setSpiceModalOpen] = useState<boolean>(false);
  const [bagOpen, setBagOpen] = useState<boolean>(false);
  const [selectedSpiceId, setSelectedSpiceId] = useState<string>(SPICES[0].id);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);

  const { totalCount: bagCount } = getBagSummary(bagItems);

  // Keep 3D highlight synced when Spice Archive modal is open
  useEffect(() => {
    if (!spiceModalOpen) {
      highlightedSpiceRef.current = null;
      return;
    }
    const found = SPICES.find((s) => s.id === selectedSpiceId);
    highlightedSpiceRef.current = found ? found.kind : null;
  }, [spiceModalOpen, selectedSpiceId]);

  // Escape closes any active modal / drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (bagOpen) setBagOpen(false);
      else if (productModalOpen) setProductModalOpen(false);
      else if (spiceModalOpen) setSpiceModalOpen(false);
      else if (menuOpen) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bagOpen, productModalOpen, spiceModalOpen, menuOpen]);

  // GSAP ScrollTrigger master timeline + section choreography
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastUiUpdate = 0;

    const updateProgress = (p: number) => {
      const clamped = clamp01(p);
      scrollProgressRef.current = clamped;
      const now = performance.now();
      if (now - lastUiUpdate > 55 || clamped === 0 || clamped === 1) {
        lastUiUpdate = now;
        setChromeProgress(clamped);
        const nextChapter = getActiveChapter(clamped);
        setActiveChapter((prev) => (prev === nextChapter ? prev : nextChapter));
      }
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: scrollContainerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => updateProgress(self.progress),
      });

      if (!prefersReduced) {
        // Silky scrubbed editorial reveals matching the reference video's fade-and-glide pacing
        const revealEls = gsap.utils.toArray<HTMLElement>('[data-reveal]');
        revealEls.forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 84%',
                end: 'top 48%',
                scrub: 0.45,
              },
            },
          );
        });
      }
    }, scrollContainerRef);

    // Sync initial scroll position (e.g. after reload or deep link)
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    updateProgress(window.scrollY / maxScroll);

    return () => {
      ctx.revert();
    };
  }, []);

  const handleSelectChapter = useCallback((id: ChapterId) => {
    const chapter = CHAPTERS.find((c) => c.id === id);
    if (!chapter) return;
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const targetY = chapter.scrollProgress * maxScroll;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      window.scrollTo({ top: targetY, behavior: 'auto' });
      scrollProgressRef.current = chapter.scrollProgress;
      setChromeProgress(chapter.scrollProgress);
      setActiveChapter(id);
      return;
    }

    gsap.to(window, {
      duration: 1.05,
      scrollTo: { y: targetY, autoKill: true },
      ease: 'power3.inOut',
      onComplete: () => {
        scrollProgressRef.current = chapter.scrollProgress;
        setChromeProgress(chapter.scrollProgress);
        setActiveChapter(id);
      },
    });
  }, []);

  const handleAddToBag = useCallback((product: ProductItem) => {
    setBagItems((prev) =>
      addBagItem(prev, {
        productId: product.id,
        nameJa: product.nameJa,
        lineLabel: product.lineLabel,
        priceYen: product.priceYen,
        volume: product.volume,
        liquidHex: product.liquidHex,
      }),
    );
  }, []);

  const handleUpdateQty = useCallback((productId: string, delta: number) => {
    setBagItems((prev) => updateBagQuantity(prev, productId, delta));
  }, []);

  const handleClearBag = useCallback(() => {
    setBagItems([]);
  }, []);

  const handleSelectSpice = useCallback((spice: SpiceInfo) => {
    setSelectedSpiceId(spice.id);
    highlightedSpiceRef.current = spice.kind;
  }, []);

  const topBrandVisible = chromeProgress > 0.08;
  const heroWordmarkOpacity = Math.max(0, 1 - chromeProgress * 9.5);

  return (
    <div className="relative min-h-screen w-full text-[#1e1a16]">
      {/* Fixed luminous warm champagne editorial backdrop */}
      <div aria-hidden="true" className="fixed inset-0 z-0 rooth-backdrop" />
      <div aria-hidden="true" className="fixed inset-0 z-0 rooth-paper-grain pointer-events-none" />

      {/* Persistent minimal header, left vertical 5-node rail, bottom-right SCROLL cue */}
      <FrameChrome
        activeChapter={activeChapter}
        scrollProgress={chromeProgress}
        topBrandVisible={topBrandVisible}
        bagCount={bagCount}
        menuOpen={menuOpen}
        onSelectChapter={handleSelectChapter}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
        onOpenBag={() => setBagOpen(true)}
      />

      {/* Real-time Three.js 3D bottles & botanical spice field (z-20 pointer-events-none allows
          authentic foreground star anise overlap across the PRODUCT wordmark like video 00:04) */}
      <RoothCanvas
        scrollProgressRef={scrollProgressRef}
        highlightedSpiceRef={highlightedSpiceRef}
      />

      {/* Scrollable multi-chapter editorial narrative (above WebGL canvas for crisp legibility) */}
      <main
        ref={scrollContainerRef}
        data-active-chapter={activeChapter}
        data-scroll-progress={chromeProgress.toFixed(3)}
        className="relative z-20 w-full"
      >
        {/* CHAPTER 0: PAGE TOP (Video 00:00) */}
        <section
          id="section-top"
          aria-label="Page top"
          className="relative flex h-screen min-h-[680px] w-full flex-col items-center justify-end pb-14 md:pb-20 px-6"
        >
          <div
            className="flex flex-col items-center text-center transition-opacity duration-200"
            style={{ opacity: heroWordmarkOpacity }}
          >
            <p className="font-display text-[11px] md:text-xs tracking-[0.38em] text-[#7c705c] mb-5">
              BOTANIST AGING CARE LINE
            </p>
            <h1 className="font-display text-[clamp(3.6rem,11.5vw,9.4rem)] font-light leading-none tracking-[0.28em] text-[#8d7f69]/70 pl-[0.28em] select-none">
              ROOTH
            </h1>
            <p className="mt-5 font-display text-xs md:text-[13px] tracking-[0.28em] text-[#6d6250]">
              A TOUCH OF SPICE FOR MATURE HAIR
            </p>
          </div>
        </section>

        {/* CHAPTER 1: ABOUT Part 1 (Video 00:01) */}
        <section
          id="section-about"
          aria-label="About ROOTH"
          className="relative flex min-h-[108vh] w-full items-center py-24 pl-8 pr-6 sm:pl-36 md:pl-[20vw]"
        >
          <div data-reveal className="max-w-md md:max-w-lg">
            <h2 className="font-display text-[clamp(1.9rem,3.1vw,2.75rem)] font-medium leading-[1.28] tracking-[0.01em] text-[#1e1a16] text-balance">
              From BOTANIST:
              <br />
              Authentic Scalp-First
              <br />
              Aging Care*
            </h2>
            <p className="mt-3 text-[11px] tracking-[0.04em] text-[#847866]">
              *Age-appropriate botanical nourishment for hair and scalp.
            </p>

            <p className="mt-10 text-[14px] md:text-[15px] font-normal leading-[2.0] tracking-[0.01em] text-[#4a4338]">
              Born from the philosophy of living in harmony with plants,
              <br className="hidden md:inline" /> BOTANIST has always dedicated its
              research
              <br className="hidden md:inline" /> to unlocking the quiet strength of
              botanicals.
            </p>
          </div>
        </section>

        {/* CHAPTER 2: ABOUT Part 2 (Video 00:02) */}
        <section
          aria-label="The power of spices"
          className="relative flex min-h-[108vh] w-full items-center py-24 pl-8 pr-6 sm:pl-36 md:pl-[20vw]"
        >
          <div data-reveal className="max-w-md md:max-w-lg space-y-10">
            <p className="text-[14px] md:text-[15px] leading-[2.0] tracking-[0.01em] text-[#4a4338]">
              Our focus turned to &ldquo;spice.&rdquo;
              <br />
              Distilling the concentrated vitality of whole botanical spices,
              <br />
              we created ROOTH—a new generation of restorative hair care.
            </p>

            <p className="text-[14px] md:text-[15px] leading-[2.0] tracking-[0.01em] text-[#4a4338]">
              Radiant hair at every stage of life.
              <br />
              Through the warming clarity of spices,
              <br />
              ROOTH cares from the scalp outward—for naturally luminous shine.
            </p>

            <p className="pt-8 font-display text-[clamp(1.75rem,2.8vw,2.45rem)] font-medium leading-[1.32] tracking-[0.02em] text-[#28221b]">
              A touch of spice
              <br />
              for mature hair.
            </p>
          </div>
        </section>

        {/* CHAPTER 3: CONTENTS 01 / PRODUCT (Video 00:03 -> 00:05) */}
        <section
          id="section-product"
          aria-label="Product"
          className="relative flex min-h-[132vh] w-full items-center py-28 pl-8 pr-6 sm:pl-36 md:pl-[20vw]"
        >
          <div data-reveal className="max-w-lg">
            <p className="font-display text-[11px] font-medium tracking-[0.24em] text-[#3a3329]">
              CONTENTS 01
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.8rem,5.4vw,4.5rem)] font-medium leading-[1.06] tracking-[0.14em] text-[#1e1a16]">
              PRODUCT
            </h2>
            <p className="mt-4 text-[13px] md:text-[14px] tracking-[0.03em] text-[#474036]">
              Nourished from the scalp with the blessings of spice
            </p>
            <div className="relative z-30 mt-9">
              <button
                type="button"
                onClick={() => setProductModalOpen(true)}
                className="rooth-cta-btn px-11 py-3.5 font-display text-[12px] font-medium tracking-[0.18em] whitespace-nowrap"
              >
                VIEW DETAILS
              </button>
            </div>
          </div>
        </section>

        {/* CHAPTER 4: CONTENTS 02 / SPICE (Video 00:06 -> 00:07) */}
        <section
          id="section-spice"
          aria-label="Spice"
          className="relative flex min-h-[132vh] w-full items-center py-28 pl-8 pr-6 sm:pl-36 md:pl-[20vw]"
        >
          <div data-reveal className="max-w-lg">
            <p className="font-display text-[11px] font-medium tracking-[0.24em] text-[#3a3329]">
              CONTENTS 02
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.8rem,5.4vw,4.5rem)] font-medium leading-[1.06] tracking-[0.14em] text-[#1e1a16]">
              SPICE
            </h2>
            <p className="mt-4 text-[13px] md:text-[14px] tracking-[0.03em] text-[#474036]">
              Discover the restorative allure of botanical spices
            </p>
            <div className="relative z-30 mt-9">
              <button
                type="button"
                onClick={() => setSpiceModalOpen(true)}
                className="rooth-cta-btn px-11 py-3.5 font-display text-[12px] font-medium tracking-[0.18em] whitespace-nowrap"
              >
                VIEW DETAILS
              </button>
            </div>
          </div>
        </section>

        {/* CHAPTER 5: SHOP / CLOSING LINEUP & FOOTER */}
        <section
          id="section-shop"
          aria-label="Online store"
          className="relative flex min-h-screen w-full flex-col justify-between pt-28 pb-10 pl-8 pr-8 sm:pl-36 md:pl-[20vw] md:pr-20"
        >
          <div data-reveal className="max-w-xl my-auto">
            <p className="font-display text-[11px] font-medium tracking-[0.24em] text-[#5e5445]">
              ONLINE STORE
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.2rem,4vw,3.4rem)] font-medium leading-[1.12] tracking-[0.12em] text-[#1e1a16]">
              LINEUP
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[#4a4338]">
              Choose STRAIGHT for calm, sleek manageability or AIRY for weightless root lift.
              <br />
              Bring the aromatic warmth of botanical spices to your daily ritual.
            </p>

            <div className="relative z-30 mt-9 divide-y divide-[#c2b49c]/70 border-y border-[#c2b49c]/70">
              {PRODUCTS.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="font-display text-[10px] tracking-[0.18em] text-[#756957]">
                      {item.lineLabel} · {item.category} · {item.volume}
                    </p>
                    <p className="mt-0.5 text-[13px] font-medium text-[#1e1a16]">
                      {item.nameJa}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-display text-sm text-[#2d2720] tabular-nums">
                      ¥{item.priceYen.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddToBag(item)}
                      className="rounded-full border border-[#1e1a16]/75 px-4 py-1.5 font-display text-[11px] font-medium tracking-[0.12em] text-[#1e1a16] hover:bg-[#1e1a16] hover:text-[#f4eee1] transition-colors whitespace-nowrap"
                    >
                      ADD
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="relative z-30 mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setProductModalOpen(true)}
                className="rooth-cta-btn px-9 py-3 font-display text-[12px] font-medium tracking-[0.16em] whitespace-nowrap"
              >
                VIEW ALL ITEMS
              </button>
              <button
                type="button"
                onClick={() => setSpiceModalOpen(true)}
                className="px-4 py-3 font-display text-[12px] tracking-[0.12em] text-[#3a3329] underline underline-offset-4 hover:text-[#1e1a16] whitespace-nowrap"
              >
                Explore Spice Archive
              </button>
            </div>
          </div>

          <footer className="relative z-30 mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#c2b49c]/50 pt-6 text-[11px] font-display tracking-[0.16em] text-[#7a6e5b]">
            <span>© ROOTH by BOTANIST</span>
            <button
              type="button"
              onClick={() => handleSelectChapter('top')}
              className="hover:text-[#1e1a16] transition-colors"
            >
              BACK TO TOP ↑
            </button>
          </footer>
        </section>
      </main>

      {/* Modals & Drawers */}
      <NavigationOverlay
        open={menuOpen}
        activeChapter={activeChapter}
        bagCount={bagCount}
        onClose={() => setMenuOpen(false)}
        onSelectChapter={handleSelectChapter}
        onOpenProducts={() => setProductModalOpen(true)}
        onOpenSpices={() => setSpiceModalOpen(true)}
        onOpenBag={() => setBagOpen(true)}
      />

      <ProductModal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        onAddToBag={handleAddToBag}
        onOpenBag={() => setBagOpen(true)}
        bagCount={bagCount}
      />

      <SpiceModal
        open={spiceModalOpen}
        selectedSpiceId={selectedSpiceId}
        onSelectSpice={handleSelectSpice}
        onClose={() => setSpiceModalOpen(false)}
      />

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onClearBag={handleClearBag}
      />
    </div>
  );
}
