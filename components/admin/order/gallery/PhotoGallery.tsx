"use client";

import PhotoGrid, {
  type GalleryPhoto,
} from "@/components/admin/order/gallery/PhotoGrid";
import PhotoViewer from "@/components/admin/order/gallery/PhotoViewer";
import { usePhotoViewer } from "@/hooks/admin/usePhotoViewer";

type Props = {
  orderId: string;
  photos: GalleryPhoto[];
};

export default function PhotoGallery({ orderId, photos }: Props) {
  const viewer = usePhotoViewer({
    photoCount: photos.length,
  });

  if (photos.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Für diesen Auftrag wurden keine Fotos gespeichert.
      </p>
    );
  }

  const selectedPhoto =
    viewer.selectedIndex !== null ? photos[viewer.selectedIndex] : null;

  return (
    <>
      <PhotoGrid orderId={orderId} photos={photos} onOpen={viewer.openPhoto} />

      {selectedPhoto && viewer.selectedIndex !== null && (
        <PhotoViewer
          photo={selectedPhoto}
          selectedIndex={viewer.selectedIndex}
          photoCount={photos.length}
          zoom={viewer.zoom}
          position={viewer.position}
          dragging={viewer.dragging}
          minZoom={viewer.minZoom}
          maxZoom={viewer.maxZoom}
          viewerRef={viewer.viewerRef}
          onClose={viewer.close}
          onPrevious={viewer.previous}
          onNext={viewer.next}
          onZoomIn={viewer.zoomIn}
          onZoomOut={viewer.zoomOut}
          onResetView={viewer.resetView}
          onPointerDown={viewer.handlePointerDown}
          onPointerMove={viewer.handlePointerMove}
          onPointerEnd={viewer.handlePointerEnd}
        />
      )}
    </>
  );
}
