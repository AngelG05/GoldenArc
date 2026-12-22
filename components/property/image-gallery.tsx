"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface ImageGalleryProps {
  images: string[];
  title: string;
  purposeLabel: string;
  possessionLabel?: string | null;
  isSold?: boolean;
}

export function ImageGallery({
  images,
  title,
  purposeLabel,
  possessionLabel,
  isSold = false,
}: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = images.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    if (!lightboxOpen || count <= 1) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, count, goPrev, goNext]);

  if (count === 0) {
    return (
      <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-100 to-emerald-50/70 text-slate-400">
        <Building2 className="size-16 stroke-[1.25]" />
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          {isSold ? (
            <Badge className="bg-red-600 text-white hover:bg-red-600">SOLD</Badge>
          ) : (
            <Badge className="bg-emerald-700 text-white hover:bg-emerald-700">
              {purposeLabel}
            </Badge>
          )}
          {possessionLabel && !isSold ? (
            <Badge variant="secondary" className="bg-white/95 text-slate-800">
              {possessionLabel}
            </Badge>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Main Carousel Stage */}
      <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="relative block size-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          aria-label={`View photo ${safeIndex + 1} of ${count} in full screen`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[safeIndex]}
            alt={`${title} - Photo ${safeIndex + 1}`}
            className={`size-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${
              isSold ? "grayscale-[25%] opacity-90" : ""
            }`}
          />
        </button>

        {isSold ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-900/30">
            <span className="-rotate-6 rounded-xl border-2 border-white/90 bg-red-600/95 px-7 py-2 text-lg font-extrabold tracking-[0.22em] text-white uppercase shadow-xl">
              Sold
            </span>
          </div>
        ) : null}

        <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap gap-2">
          {isSold ? (
            <Badge className="bg-red-600 text-white shadow-xs hover:bg-red-600">
              SOLD
            </Badge>
          ) : (
            <Badge className="bg-emerald-700 text-white shadow-xs hover:bg-emerald-700">
              {purposeLabel}
            </Badge>
          )}
          {possessionLabel && !isSold ? (
            <Badge
              variant="secondary"
              className="bg-white/95 text-slate-800 shadow-xs backdrop-blur-xs"
            >
              {possessionLabel}
            </Badge>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open full-screen gallery"
          className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-slate-900/90"
        >
          <Expand className="size-3.5" />
          <span className="hidden sm:inline">Enlarge</span>
        </button>

        {count > 1 ? (
          <>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={goPrev}
              aria-label="Previous photo"
              className="absolute top-1/2 left-3 size-9 -translate-y-1/2 rounded-full bg-white/90 text-slate-900 shadow-md backdrop-blur-xs hover:bg-white"
            >
              <ChevronLeft className="size-5" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={goNext}
              aria-label="Next photo"
              className="absolute top-1/2 right-3 size-9 -translate-y-1/2 rounded-full bg-white/90 text-slate-900 shadow-md backdrop-blur-xs hover:bg-white"
            >
              <ChevronRight className="size-5" />
            </Button>

            <div className="pointer-events-none absolute right-4 bottom-4 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
              {safeIndex + 1} / {count}
            </div>
          </>
        ) : null}
      </div>

      {/* Thumbnail Strip */}
      {count > 1 ? (
        <div
          className="flex gap-2.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Property photo thumbnails"
        >
          {images.map((src, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={`${src}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View photo ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all sm:h-18 sm:w-28 ${
                  isActive
                    ? "border-emerald-700 ring-2 ring-emerald-600/20"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${title} thumbnail ${idx + 1}`}
                  loading="lazy"
                  className="size-full object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Full-screen Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-w-5xl border-none bg-slate-950/95 p-2 text-white sm:max-w-5xl sm:p-4"
        >
          <DialogTitle className="sr-only">
            {title} photo gallery ({safeIndex + 1} of {count})
          </DialogTitle>
          <div className="relative flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <p className="truncate text-sm font-medium text-slate-200">
                {title} · {safeIndex + 1} / {count}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close lightbox"
                className="size-9 rounded-full text-slate-200 hover:bg-white/10 hover:text-white"
              >
                <X className="size-5" />
              </Button>
            </div>

            <div className="relative flex h-[68vh] items-center justify-center overflow-hidden rounded-xl bg-black/50 sm:h-[75vh]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images[safeIndex]}
                alt={`${title} - Photo ${safeIndex + 1}`}
                className="max-h-full max-w-full object-contain"
              />

              {count > 1 ? (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    className="absolute top-1/2 left-3 size-10 -translate-y-1/2 rounded-full bg-white/90 text-slate-900 hover:bg-white"
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    onClick={goNext}
                    aria-label="Next photo"
                    className="absolute top-1/2 right-3 size-10 -translate-y-1/2 rounded-full bg-white/90 text-slate-900 hover:bg-white"
                  >
                    <ChevronRight className="size-5" />
                  </Button>
                </>
              ) : null}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

