import { CHAPTERS, ChapterId } from '../data/roothData';

interface FrameChromeProps {
  activeChapter: ChapterId;
  scrollProgress: number;
  topBrandVisible: boolean;
  bagCount: number;
  menuOpen: boolean;
  onSelectChapter: (id: ChapterId) => void;
  onToggleMenu: () => void;
  onOpenBag: () => void;
}

export function FrameChrome({
  activeChapter,
  scrollProgress,
  topBrandVisible,
  bagCount,
  menuOpen,
  onSelectChapter,
  onToggleMenu,
  onOpenBag,
}: FrameChromeProps) {
  const showScrollHint = scrollProgress < 0.92;

  return (
    <>
      {/* Top minimal chrome matching reference video */}
      <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 md:px-12 py-6 md:py-8 pointer-events-none">
        <button
          type="button"
          onClick={() => onSelectChapter('top')}
          aria-label="ROOTH back to top"
          className={`pointer-events-auto font-display text-[17px] md:text-[19px] font-medium tracking-[0.26em] text-[#1e1a16] whitespace-nowrap shrink-0 transition-opacity duration-500 ${
            topBrandVisible || menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        >
          ROOTH
        </button>

        <div className="flex items-center gap-6 pointer-events-auto shrink-0">
          {bagCount > 0 && (
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Open shopping bag (${bagCount} items)`}
              className="font-display text-[11px] tracking-[0.18em] text-[#1e1a16] hover:text-[#634c2e] transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              BAG ({bagCount})
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMenu}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="group relative flex h-10 w-10 items-center justify-center focus-visible:rounded-full"
          >
            <span
              className={`absolute h-[1.25px] w-7 bg-[#2d2720] transition-transform duration-300 ease-out ${
                menuOpen ? 'rotate-45 translate-y-0' : '-translate-y-[4px] group-hover:w-8'
              }`}
            />
            <span
              className={`absolute h-[1.25px] w-7 bg-[#2d2720] transition-transform duration-300 ease-out ${
                menuOpen ? '-rotate-45 translate-y-0' : 'translate-y-[4px] group-hover:w-6'
              }`}
            />
          </button>
        </div>
      </header>

      {/* Left vertical timeline scrubber matching video frames 00:00 -> 00:07 */}
      <nav
        aria-label="Section navigation"
        className="hidden sm:flex fixed left-5 md:left-9 top-1/2 -translate-y-1/2 z-40 flex-col items-start"
      >
        <div className="relative flex flex-col justify-between h-[240px] md:h-[268px]">
          {/* Vertical hairline track */}
          <div
            aria-hidden="true"
            className="absolute left-[3px] top-1.5 bottom-1.5 w-[1px] bg-[#b5a78f]/65"
          />
          {/* Smooth progress fill line */}
          <div
            aria-hidden="true"
            className="absolute left-[3px] top-1.5 w-[1px] bg-[#2a241d] origin-top transition-transform duration-150"
            style={{
              height: 'calc(100% - 12px)',
              transform: `scaleY(${Math.max(0.02, Math.min(1, scrollProgress))})`,
            }}
          />

          {CHAPTERS.map((chapter) => {
            const isActive = activeChapter === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onSelectChapter(chapter.id)}
                aria-current={isActive ? 'location' : undefined}
                className="group relative flex items-center gap-3 py-1 text-left focus-visible:outline-offset-4"
              >
                <span
                  aria-hidden="true"
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? 'h-[7px] w-[7px] bg-[#1e1a16] scale-110'
                      : 'h-[5px] w-[5px] ml-[1px] bg-[#a49680] group-hover:bg-[#474036]'
                  }`}
                />
                <span
                  className={`font-display text-[9px] md:text-[10px] tracking-[0.2em] whitespace-nowrap transition-colors duration-300 ${
                    isActive
                      ? 'text-[#1e1a16] font-medium'
                      : 'text-[#9c907b] group-hover:text-[#474036]'
                  }`}
                >
                  {chapter.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom-right vertical SCROLL indicator matching video */}
      <div
        aria-hidden="true"
        className={`fixed right-5 md:right-10 bottom-7 md:bottom-9 z-40 flex flex-col items-center gap-2 pointer-events-none transition-opacity duration-500 ${
          showScrollHint && !menuOpen ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="writing-vertical font-display text-[9px] tracking-[0.24em] text-[#4d453a]">
          SCROLL
        </span>
        <span className="block h-5 w-[1px] bg-[#4d453a]/65" />
      </div>
    </>
  );
}
