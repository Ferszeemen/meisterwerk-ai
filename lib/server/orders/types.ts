export type AttachmentType = "photo" | "document";

export type IncomingFile = {
  name: string;
  type: string;
  size: number;
  attachmentType: AttachmentType;
};

export type CreateOrderBody = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  plz?: unknown;
  location?: unknown;
  description?: unknown;
  idempotencyKey?: unknown;
  files?: unknown;
};

export type PendingUpload = {
  id: string;
  order_id: string;
  original_name: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  position: number;
  attachment_type: AttachmentType;
};

export type ExistingOrder = {
  id: string;
  intake_status: string;
  requires_manual_estimate: boolean;
};

export type OrderUpload = {
  attachmentId: string;
  position: number;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  storagePath: string;
  attachmentType: AttachmentType;
  alreadyUploaded: boolean;
  token: string | null;
};

export type CreateOrderResult =
  | {
      ok: true;
      status: 200 | 201;
      data: {
        success: true;
        duplicate: boolean;
        alreadyFinalized: boolean;
        orderId: string;
        intakeStatus: "uploading" | "ready";
        requiresManualEstimate: boolean;
        uploads: OrderUpload[];
      };
    }
  | {
      ok: false;
      status: 409 | 429 | 500;
      error: string;
      code?: string;
    };
