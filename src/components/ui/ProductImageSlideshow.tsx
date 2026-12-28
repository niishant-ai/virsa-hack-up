"use client";

import React, { useState, useEffect } from "react";

interface SlideFrame {
  src: string;
  objectPosition: string;
  scaleClass: string;
  label: string;
}

interface ProductImageSlideshowProps {
  primaryImage: string;
  extraImages?: string[];
  alt: string;
  intervalMs?: number;
  aspectClass?: string;
  roundedClass?: string;
  showDots?: boolean;
  showControls?: boolean;
}

/**
 * Auto-sliding editorial product image showcase.
 * When a product has multiple gallery images, cycles through all of them;
 * when a product has a single primary photo, generates subtle curated
 * detail/angle crops (full view, craft detail zoom, weave angle) so every
 * card & product page feels alive and tactile without jarring motion.
 */
export function ProductImageSlideshow({
  primaryImage,
  extraImages = [],
  alt,
  intervalMs = 3600,
  aspectClass = "aspect-square",
  roundedClass = "rounded-[16px]",
  showDots = true,
  showControls = false,
}: ProductImageSlideshowProps) {
  const uniqueUrls = Array.from(
    new Set([primaryImage, ...extraImages.filter(Boolean)])
  );

  const slides: SlideFrame[] =
    uniqueUrls.length >= 2
      ? uniqueUrls.map((src, i) => ({
          src,
          objectPosition: "center center",
          scaleClass: "scale-100",
          label: `View ${i + 1}`,
        }))
      : [
          {
            src: primaryImage,
            objectPosition: "50% 50%",
            scaleClass: "scale-100",
            label: "Full view",
          },
          {
            src: primaryImage,
            objectPosition: "32% 38%",
            scaleClass: "scale-[1.18]",
            label: "Craft detail",
          },
          {
            src: primaryImage,
            objectPosition: "68% 62%",
            scaleClass: "scale-[1.14]",
            label: "Texture close-up",
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [paused, slides.length, intervalMs]);

  return (
    <div
      className={`relative w-full ${aspectClass} ${roundedClass} overflow-hidden bg-[#f3e9cf] select-none`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      {slides.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={`${slide.src}-${idx}`}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.src}
              alt={idx === 0 ? alt : `${alt} — ${slide.label}`}
              loading={idx === 0 ? "eager" : "lazy"}
              style={{ objectPosition: slide.objectPosition }}
              className={`w-full h-full object-cover transition-transform duration-[1400ms] ease-out ${
                isActive ? slide.scaleClass : "scale-100"
              }`}
            />
          </div>
        );
      })}

      {/* Subtle bottom gradient for dot legibility */}
      {showDots && slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/25 to-transparent pointer-events-none z-20" />
      )}

      {/* Minimal indicator dots */}
      {showDots && slides.length > 1 && (
        <div
          className="absolute bottom-2 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5"
          role="tablist"
          aria-label="Product image slides"
        >
          {slides.map((s, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Show ${s.label}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActiveIndex(idx);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? "w-4 bg-[#fffdf6] shadow-sm"
                  : "w-1.5 bg-[#fffdf6]/55 hover:bg-[#fffdf6]/85"
              }`}
            />
          ))}
        </div>
      )}

      {/* Optional subtle angle label on detail pages */}
      {showControls && slides.length > 1 && (
        <span className="absolute top-3 right-3 z-30 px-2.5 py-1 rounded-full bg-[#2b251f]/70 backdrop-blur-sm text-[#fffdf6] text-[10px] font-semibold tracking-wide">
          {slides[activeIndex]?.label}
        </span>
      )}
    </div>
  );
}
