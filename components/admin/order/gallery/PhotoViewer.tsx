import type { PointerEvent as ReactPointerEvent, RefObject } from "react";

import type { GalleryPhoto } from "./PhotoGrid";

type Position = {
  x: number;
  y: number;
};

type Props = {
  photo: GalleryPhoto;
  selectedIndex: number;
  photoCount: number;

  zoom: number;
  position: Position;
  dragging: boolean;

  minZoom: number;
  maxZoom: number;

  viewerRef: RefObject<HTMLDivElement | null>;

  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;

  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;

  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerEnd: (event: ReactPointerEvent<HTMLDivElement>) => void;
};

export default function PhotoViewer({
  photo,
  selectedIndex,
  photoCount,

  zoom,
  position,
  dragging,

  minZoom,
  maxZoom,

  viewerRef,

  onClose,
  onPrevious,
  onNext,

  onZoomIn,
  onZoomOut,
  onResetView,

  onPointerDown,
  onPointerMove,
  onPointerEnd,
}: Props) {
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label="Fotovorschau"
    >
      <div className="relative z-30 flex h-16 shrink-0 items-center justify-between border-b border-white/10 bg-black/60 px-4 backdrop-blur sm:px-6">
        <div className="min-w-0 pr-4">
          <p className="truncate text-sm font-medium text-white">
            {photo.originalName}
          </p>

          <p className="mt-0.5 text-xs text-white/60">
            {selectedIndex + 1} / {photoCount}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onZoomOut}
            disabled={zoom <= minZoom}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-xl text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Verkleinern"
            title="Verkleinern"
          >
            −
          </button>

          <button
            type="button"
            onClick={onResetView}
            className="h-10 min-w-16 cursor-pointer rounded-lg bg-white/10 px-3 text-sm font-semibold text-white transition hover:bg-white/20"
            aria-label="Ansicht zurücksetzen"
            title="Ansicht zurücksetzen"
          >
            {Math.round(zoom * 100)} %
          </button>

          <button
            type="button"
            onClick={onZoomIn}
            disabled={zoom >= maxZoom}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-xl text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Vergrößern"
            title="Vergrößern"
          >
            +
          </button>

          <button
            type="button"
            onClick={onClose}
            className="ml-2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-2xl text-white transition hover:bg-white/20"
            aria-label="Schließen"
            title="Schließen"
          >
            ×
          </button>
        </div>
      </div>

      <div
        ref={viewerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        className={`relative min-h-0 flex-1 overflow-hidden touch-none select-none ${
          zoom > minZoom
            ? dragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : "cursor-default"
        }`}
      >
        <img
          key={photo.id}
          src={photo.originalUrl}
          alt={photo.originalName}
          draggable={false}
          className="pointer-events-none absolute left-1/2 top-1/2 max-h-[calc(100%-2rem)] max-w-[calc(100%-2rem)] select-none object-contain will-change-transform"
          style={{
            transform: `
              translate(-50%, -50%)
              translate(${position.x}px, ${position.y}px)
              scale(${zoom})
            `,
            transformOrigin: "center center",
          }}
        />

        {photoCount > 1 && zoom === minZoom && (
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={onPrevious}
            className="absolute left-3 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-3xl text-white backdrop-blur transition hover:bg-black/70 sm:left-6 sm:h-14 sm:w-14"
            aria-label="Vorheriges Foto"
            title="Vorheriges Foto"
          >
            ‹
          </button>
        )}

        {photoCount > 1 && zoom === minZoom && (
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={onNext}
            className="absolute right-3 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-3xl text-white backdrop-blur transition hover:bg-black/70 sm:right-6 sm:h-14 sm:w-14"
            aria-label="Nächstes Foto"
            title="Nächstes Foto"
          >
            ›
          </button>
        )}
      </div>

      <div className="relative z-30 hidden shrink-0 border-t border-white/10 bg-black/60 px-6 py-3 text-center text-xs text-white/50 backdrop-blur sm:block">
        Mausrad: Zoom · Ziehen: Bild verschieben · ← → Foto wechseln · 0:
        Ansicht zurücksetzen · ESC: schließen
      </div>
    </div>
  );
}
