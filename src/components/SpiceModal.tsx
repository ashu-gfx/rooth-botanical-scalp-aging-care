import { X } from 'lucide-react';
import { SpiceInfo, SPICES } from '../data/roothData';

interface SpiceModalProps {
  open: boolean;
  selectedSpiceId: string;
  onSelectSpice: (spice: SpiceInfo) => void;
  onClose: () => void;
}

export function SpiceModal({
  open,
  selectedSpiceId,
  onSelectSpice,
  onClose,
}: SpiceModalProps) {
  if (!open) return null;

  const active = SPICES.find((s) => s.id === selectedSpiceId) ?? SPICES[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="spice-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e1a16]/40 p-4 md:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#f3ede0] text-[#1e1a16] shadow-2xl border border-[#cfc2aa]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#d5c8b1] px-6 md:px-10 py-6">
          <div>
            <p className="font-display text-[11px] tracking-[0.24em] text-[#7a6e5b]">
              CONTENTS 02 · MOISTURE SPICE SERUM
            </p>
            <h2
              id="spice-modal-title"
              className="mt-1 font-display text-2xl md:text-3xl font-medium tracking-[0.14em]"
            >
              SPICE ARCHIVE
            </h2>
            <p className="mt-1 text-xs md:text-sm text-[#574f43]">
              Select a botanical spice to highlight it in the 3D scene behind you.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close spice archive"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#cbbda4] text-[#2e2820] hover:bg-[#e8decb] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Spice selector tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#dfd4bf] bg-[#efe7d7] px-6 md:px-10 py-3.5">
          {SPICES.map((spice) => {
            const isSelected = spice.id === active.id;
            return (
              <button
                key={spice.id}
                type="button"
                onClick={() => onSelectSpice(spice)}
                className={`rounded-md px-3.5 py-2 text-xs tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#1e1a16] text-[#f4eee1] font-medium'
                    : 'bg-[#e4d9c4] text-[#4b4338] hover:bg-[#dad0b9]'
                }`}
              >
                {spice.nameJa}
              </button>
            );
          })}
        </div>

        {/* Selected spice detail */}
        <div className="overflow-y-auto px-6 md:px-10 py-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-block h-3.5 w-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: active.accentHex }}
                />
                <span className="font-display text-xs tracking-[0.2em] text-[#7a6e5b]">
                  {active.nameEn}
                </span>
              </div>

              <h3 className="text-2xl font-medium tracking-wide text-[#1e1a16]">
                {active.nameJa}
              </h3>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6f6351]">
                <span className="italic font-display">{active.scientificName}</span>
                <span aria-hidden="true">·</span>
                <span>Origin: {active.origin}</span>
                <span aria-hidden="true">·</span>
                <span>Part used: {active.partUsed}</span>
              </div>

              <p className="pt-2 text-sm font-medium text-[#2c251d]">
                {active.benefitTitle}
              </p>

              <p className="text-[13px] leading-[1.9] text-[#474036]">
                {active.description}
              </p>
            </div>

            <div className="md:col-span-5 rounded-xl bg-[#e9dfcb] p-6 space-y-5">
              <div>
                <p className="font-display text-[10px] tracking-[0.2em] text-[#7a6e5b]">
                  AROMA PROFILE
                </p>
                <p className="mt-1 text-xs font-medium text-[#2a241c]">
                  {active.aromaNote}
                </p>
              </div>

              <div className="space-y-3.5 pt-2 border-t border-[#d4c6ad]">
                {(
                  [
                    { label: 'Warmth & Depth', val: active.intensity.warmth },
                    { label: 'Freshness', val: active.intensity.freshness },
                    { label: 'Moisture', val: active.intensity.moisture },
                  ] as const
                ).map((metric) => (
                  <div key={metric.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-[#4d4438]">
                      <span>{metric.label}</span>
                      <span className="font-display tabular-nums">{metric.val}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#d8cbb4] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${metric.val}%`,
                          backgroundColor: active.accentHex,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
