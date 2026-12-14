export type AnfrageDraft = {
  name: string;
  phone: string;
  email: string;
  plz: string;
  location: string;
  description: string;
};

export type AttachmentType = "photo" | "document";

export type UploadPlanItem = {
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

export type UploadFile = {
  file: File;
  attachmentType: AttachmentType;
};
