export type FileType = "photo" | "document";

export type FileStatus = "waiting" | "uploading" | "success" | "error";

export type SelectedFile = {
  id: string;
  file: File;
  type: FileType;

  status: FileStatus;
  error: string | null;
};

export type UploadPlan = {
  attachmentId: string;
  storagePath: string;
  token: string;
  signedUrl: string;

  originalName: string;
  mimeType: string;
  sizeBytes: number;

  attachmentType: FileType;
};

export type ApiResponse = Record<string, unknown>;
