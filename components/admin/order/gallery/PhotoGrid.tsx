import DeleteAttachmentButton from "@/components/admin/order/DeleteAttachmentButton";

export type GalleryPhoto = {
  id: string;
  originalName: string;
  thumbnailUrl: string;
  originalUrl: string;
};

type Props = {
  orderId: string;
  photos: GalleryPhoto[];
  onOpen: (index: number) => void;
};

export default function PhotoGrid({ orderId, photos, onOpen }: Props) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {photos.map((photo, index) => (
        <div key={photo.id} className="min-w-0">
          <button
            type="button"
            onClick={() => onOpen(index)}
            className="group block w-full cursor-pointer text-left"
          >
            <div className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <img
                src={photo.thumbnailUrl}
                alt={photo.originalName}
                draggable={false}
                className="h-full w-full cursor-pointer object-cover transition duration-200 group-hover:scale-[1.02]"
              />
            </div>

            <p className="mt-2 truncate text-xs text-slate-500">
              {photo.originalName}
            </p>
          </button>

          <div className="mt-2">
            <DeleteAttachmentButton
              orderId={orderId}
              attachmentId={photo.id}
              fileName={photo.originalName}
              compact
            />
          </div>
        </div>
      ))}
    </div>
  );
}
