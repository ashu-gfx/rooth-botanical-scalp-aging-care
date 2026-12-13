import { useState } from 'react';
import { X, Minus, Plus, CheckCircle2 } from 'lucide-react';
import { BagItem, getBagSummary } from '../utils/choreography';

interface BagDrawerProps {
  open: boolean;
  items: readonly BagItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearBag: () => void;
}

export function BagDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onClearBag,
}: BagDrawerProps) {
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;

  const { totalCount, subtotalYen } = getBagSummary(items);
  const freeShippingThreshold = 3300;
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotalYen);

  const handleCheckout = () => {
    setCheckedOut(true);
    onClearBag();
  };

  const handleClose = () => {
    setCheckedOut(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#1e1a16]/40"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#f3ede0] text-[#1e1a16] shadow-2xl border-l border-[#cfc2aa]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#d5c8b1] px-6 py-5">
          <h2
            id="bag-drawer-title"
            className="font-display text-sm font-medium tracking-[0.22em] tabular-nums"
          >
            SHOPPING BAG ({totalCount})
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#cbbda4] hover:bg-[#e8decb] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {checkedOut ? (
            <div className="flex h-full flex-col items-center justify-center text-center space-y-4">
              <CheckCircle2 className="h-10 w-10 text-[#596836]" />
              <h3 className="text-lg font-medium">Order Confirmed</h3>
              <p className="text-xs leading-relaxed text-[#5c5346] max-w-xs">
                Your demo order in the ROOTH online experience is complete. No real charge was made.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-2 rounded-full bg-[#1e1a16] px-6 py-2.5 text-xs tracking-wider text-[#f4eee1] hover:bg-[#383129]"
              >
                Return to Site
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-sm text-[#7a6e5b]">
              <p>Your shopping bag is currently empty.</p>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center gap-4 border-b border-[#dfd4bf] pb-5 last:border-b-0"
                >
                  <div
                    aria-hidden="true"
                    className="h-16 w-12 shrink-0 rounded-lg border border-white/70"
                    style={{ backgroundColor: item.liquidHex }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[10px] tracking-[0.16em] text-[#7a6e5b]">
                      {item.lineLabel} · {item.volume}
                    </p>
                    <p className="truncate text-xs font-medium text-[#1e1a16] mt-0.5">
                      {item.nameJa}
                    </p>
                    <p className="font-display text-xs text-[#474036] mt-1 tabular-nums">
                      ¥{(item.priceYen * item.quantity).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.productId, -1)}
                      aria-label={`Decrease quantity of ${item.nameJa}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#c7b89e] hover:bg-[#e7ddca]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center font-display text-xs tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.productId, 1)}
                      aria-label={`Increase quantity of ${item.nameJa}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#c7b89e] hover:bg-[#e7ddca]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!checkedOut && items.length > 0 && (
          <div className="border-t border-[#d5c8b1] bg-[#efe7d7] px-6 py-5 space-y-4">
            <p className="text-[11px] text-[#6a5e4d] tabular-nums">
              {remainingForFree === 0
                ? 'You qualify for complimentary shipping.'
                : `Add ¥${remainingForFree.toLocaleString()} more for complimentary shipping`}
            </p>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-[#474036]">Subtotal (tax incl.)</span>
              <span className="font-display text-xl font-medium tabular-nums">
                ¥{subtotalYen.toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-full bg-[#1e1a16] py-3 text-xs font-medium tracking-[0.16em] text-[#f5efe2] hover:bg-[#383129] transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
