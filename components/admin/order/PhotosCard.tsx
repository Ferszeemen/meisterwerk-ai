import PhotoGallery from "@/components/admin/order/gallery/PhotoGallery";

type Photo = {
  id: string;
  original_name: string;
  originalUrl: string | null;
  thumbnailUrl: string | null;
};

type PhotosCardProps = {
  orderId: string;
  photos: Photo[];
  attachmentsError: boolean;
};

export default function PhotosCard({
  orderId,
  photos,
  attachmentsError,
}: PhotosCardProps) {
  const galleryPhotos = photos
    .filter(
      (
        photo,
      ): photo is Photo & {
        originalUrl: string;
        thumbnailUrl: string;
      } => Boolean(photo.originalUrl) && Boolean(photo.thumbnailUrl),
    )
    .map((photo) => ({
      id: photo.id,
      originalName: photo.original_name,
      originalUrl: photo.originalUrl,
      thumbnailUrl: photo.thumbnailUrl,
    }));

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        Fotos ({photos.length})
      </h2>

      <div className="mt-6">
        {attachmentsError ? (
          <ErrorMessage>Die Fotos konnten nicht geladen werden.</ErrorMessage>
        ) : photos.length === 0 ? (
          <EmptyMessage>Keine Fotos vorhanden.</EmptyMessage>
        ) : (
          <PhotoGallery orderId={orderId} photos={galleryPhotos} />
        )}
      </div>
    </section>
  );
}

function ErrorMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4">
      <p className="text-sm font-medium text-red-700">{children}</p>
    </div>
  );
}

function EmptyMessage({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-slate-500">{children}</p>;
}
