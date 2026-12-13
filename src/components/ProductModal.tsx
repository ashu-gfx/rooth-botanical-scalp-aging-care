import { useState } from 'react';
import { X, Plus, Check } from 'lucide-react';
import { ProductItem, ProductLine, PRODUCTS } from '../data/roothData';

interface ProductModalProps {
  open: boolean;
  onClose: () => void;
  onAddToBag: (product: ProductItem) => void;
  onOpenBag: () => void;
  bagCount: number;
}

type LineFilter = 'all' | ProductLine;

export function ProductModal({
  open,
  onClose,
  onAddToBag,
  onOpenBag,
  bagCount,
}: ProductModalProps) {
  const [filter, setFilter] = useState<LineFilter>('all');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  if (!open) return null;

  const visibleProducts =
    filter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.line === filter);

  const handleAdd = (product: ProductItem) => {
    onAddToBag(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1100);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e1a16]/45 p-4 md:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#f3ede0] text-[#1e1a16] shadow-2xl border border-[#cfc2aa]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#d5c8b1] px-6 md:px-10 py-6">
          <div>
            <p className="font-display text-[11px] tracking-[0.24em] text-[#7a6e5b]">
              CONTENTS 01
            </p>
            <h2
              id="product-modal-title"
              className="mt-1 font-display text-2xl md:text-3xl font-medium tracking-[0.14em]"
            >
              PRODUCT LINEUP
            </h2>
            <p className="mt-1 text-xs md:text-sm text-[#574f43]">
              Nourished from the scalp with botanical spices. Two tailored lines for your hair texture.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product lineup"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#cbbda4] text-[#2e2820] hover:bg-[#e8decb] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dfd4bf] px-6 md:px-10 py-4 bg-[#efe7d7]">
          <div className="flex items-center gap-1 rounded-lg bg-[#e4d9c4] p-1">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'straight', label: 'STRAIGHT (Sleek)' },
                { id: 'airy', label: 'AIRY (Volume)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#ffffff] text-[#1e1a16] font-medium shadow-xs'
                    : 'text-[#5b5245] hover:text-[#1e1a16]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {bagCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBag();
              }}
              className="font-display text-xs tracking-[0.16em] text-[#1e1a16] underline underline-offset-4 hover:text-[#634c2e] tabular-nums"
            >
              View Bag ({bagCount})
            </button>
          )}
        </div>

        {/* Product List */}
        <div className="overflow-y-auto px-6 md:px-10 py-6 space-y-6">
          {visibleProducts.map((product) => {
            const added = justAddedId === product.id;
            return (
              <article
                key={product.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center pb-6 border-b border-[#dfd4bf] last:border-b-0 last:pb-0"
              >
                {/* Minimal editorial apothecary bottle illustration */}
                <div className="sm:col-span-3 flex items-center justify-center rounded-xl bg-[#e9dfcb] py-6 px-4">
                  <svg
                    viewBox="0 0 110 170"
                    className="h-32 w-auto"
                    role="img"
                    aria-label={product.nameJa}
                  >
                    {/* Pump head */}
                    <path
                      d="M44 18 H64 V27 H44 Z M44 21 H26 C22 21 20 24 19 28 H24 C25 25 26 25 29 25 H44 Z"
                      fill="#faf7f0"
                    />
                    <rect x="49" y="27" width="12" height="10" rx="2" fill="#f3eee2" />
                    <rect x="44" y="37" width="22" height="11" rx="3" fill="#f7f3ea" />
                    {/* Outer glass body */}
                    <rect
                      x="25"
                      y="48"
                      width="60"
                      height="110"
                      rx="14"
                      fill={product.liquidHex}
                      stroke="#fbf8f0"
                      strokeWidth="2.5"
                    />
                    {/* Liquid specular highlight */}
                    <rect
                      x="32"
                      y="56"
                      width="8"
                      height="92"
                      rx="4"
                      fill="#ffffff"
                      opacity="0.32"
                    />
                    {/* Label band */}
                    <rect
                      x="27"
                      y="76"
                      width="56"
                      height="52"
                      fill={product.labelTone}
                      opacity="0.45"
                    />
                    <text
                      x="55"
                      y="97"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      letterSpacing="2.4"
                      fill="#1e1a16"
                      fontFamily="Outfit, sans-serif"
                    >
                      ROOTH
                    </text>
                    <text
                      x="55"
                      y="113"
                      textAnchor="middle"
                      fontSize="5.5"
                      letterSpacing="1.2"
                      fill="#3b342b"
                      fontFamily="Outfit, sans-serif"
                    >
                      {product.lineLabel}
                    </text>
                  </svg>
                </div>

                {/* Product Specs */}
                <div className="sm:col-span-9 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-display tracking-[0.16em] text-[#7a6e5b]">
                    <span>{product.lineLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.volume}</span>
                  </div>

                  <h3 className="text-base md:text-lg font-medium text-[#1e1a16]">
                    {product.nameJa}
                  </h3>

                  <p className="text-xs text-[#6a5e4d]">
                    {product.scentJa} — {product.finishNote}
                  </p>

                  <p className="text-xs md:text-[13px] leading-relaxed text-[#474036] mt-0.5">
                    {product.description}
                  </p>

                  <div className="text-[11px] text-[#756957] mt-1">
                    Key Spices: {product.keySpices.join(' · ')}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                    <p className="font-display text-lg font-medium text-[#1e1a16] tabular-nums">
                      ¥{product.priceYen.toLocaleString()}
                      <span className="ml-1.5 font-sans text-[11px] font-normal text-[#7a6e5b]">
                        (tax incl.)
                      </span>
                    </p>

                    <button
                      type="button"
                      onClick={() => handleAdd(product)}
                      className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                        added
                          ? 'bg-[#4f5c2f] text-white'
                          : 'bg-[#1e1a16] text-[#f5efe2] hover:bg-[#383129]'
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Add to Bag
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
