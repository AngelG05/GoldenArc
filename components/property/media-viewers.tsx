"use client";

import { useState } from "react";
import { Expand, ExternalLink, FileText, PlayCircle, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { isSafeUrl } from "@/lib/constants";
import { isPdfUrl, parseVideoUrl } from "@/lib/media";
import { cn } from "@/lib/utils";

interface MediaViewersProps {
  title: string;
  videoUrl?: string | null;
  floorPlanUrl?: string | null;
}

export function MediaViewers({
  title,
  videoUrl,
  floorPlanUrl,
}: MediaViewersProps) {
  const [floorPlanOpen, setFloorPlanOpen] = useState(false);

  const parsedVideo = parseVideoUrl(videoUrl);
  const safeFloorPlan = isSafeUrl(floorPlanUrl) ? floorPlanUrl.trim() : null;
  const floorPlanIsPdf = safeFloorPlan ? isPdfUrl(safeFloorPlan) : false;

  if (!parsedVideo && !safeFloorPlan) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Optional Video Walkthrough */}
      {parsedVideo ? (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900">
            <PlayCircle className="size-5 text-emerald-700" />
            Property Video Tour
          </h2>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-xs">
            {parsedVideo.kind === "iframe" ? (
              <div className="relative aspect-video w-full">
                <iframe
                  src={parsedVideo.src}
                  title={`${title} video tour`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="size-full border-0"
                />
              </div>
            ) : (
              <video
                src={parsedVideo.src}
                controls
                preload="metadata"
                className="aspect-video w-full bg-black"
              >
                Your browser does not support video playback.
              </video>
            )}
          </div>
        </section>
      ) : null}

      {/* Optional Floor Plan Viewer */}
      {safeFloorPlan ? (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900">
              <FileText className="size-5 text-emerald-700" />
              Floor Plan
            </h2>
            <a
              href={safeFloorPlan}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-8 border-slate-300 text-slate-700 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800"
              )}
            >
              Open in new tab
              <ExternalLink className="size-3.5" />
            </a>
          </div>

          {floorPlanIsPdf ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-xs">
              <iframe
                src={safeFloorPlan}
                title={`${title} floor plan`}
                loading="lazy"
                className="h-[460px] w-full border-0 bg-white sm:h-[520px]"
              />
            </div>
          ) : (
            <>
              <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-xs">
                <button
                  type="button"
                  onClick={() => setFloorPlanOpen(true)}
                  className="relative block w-full cursor-zoom-in overflow-hidden rounded-xl bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  aria-label="Enlarge floor plan"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={safeFloorPlan}
                    alt={`${title} floor plan`}
                    loading="lazy"
                    className="mx-auto max-h-[480px] w-auto object-contain"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setFloorPlanOpen(true)}
                  className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs hover:bg-slate-900"
                >
                  <Expand className="size-3.5" />
                  Zoom
                </button>
              </div>

              <Dialog open={floorPlanOpen} onOpenChange={setFloorPlanOpen}>
                <DialogContent
                  showCloseButton={false}
                  className="max-w-5xl border-none bg-slate-950/95 p-2 text-white sm:max-w-5xl sm:p-4"
                >
                  <DialogTitle className="sr-only">
                    {title} floor plan viewer
                  </DialogTitle>
                  <div className="flex items-center justify-between px-1 pb-2">
                    <p className="text-sm font-medium text-slate-200">
                      {title} — Floor Plan
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setFloorPlanOpen(false)}
                      aria-label="Close floor plan"
                      className="size-9 rounded-full text-slate-200 hover:bg-white/10 hover:text-white"
                    >
                      <X className="size-5" />
                    </Button>
                  </div>
                  <div className="flex max-h-[80vh] items-center justify-center overflow-auto rounded-xl bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={safeFloorPlan}
                      alt={`${title} floor plan enlarged`}
                      className="max-h-[76vh] w-auto object-contain"
                    />
                  </div>
                </DialogContent>
              </Dialog>
            </>
          )}
        </section>
      ) : null}
    </div>
  );
}

