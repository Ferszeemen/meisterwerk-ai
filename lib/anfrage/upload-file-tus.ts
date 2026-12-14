import * as tus from "tus-js-client";

const CHUNK_SIZE = 6 * 1024 * 1024;

type UploadInfo = {
  storagePath: string;
  token: string;
};

type UploadFileOptions = {
  file: File;
  uploadInfo: UploadInfo;
  onProgress?: (percentage: number) => void;
};

export function uploadFileWithTus({
  file,
  uploadInfo,
  onProgress,
}: UploadFileOptions): Promise<void> {
  const storageUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");

  if (!storageUrl) {
    return Promise.reject(
      new Error("NEXT_PUBLIC_SUPABASE_URL is not configured."),
    );
  }

  return new Promise((resolve, reject) => {
    const upload = new tus.Upload(file, {
      endpoint: `${storageUrl}/storage/v1/upload/resumable/sign`,

      retryDelays: [0, 1000, 3000, 5000, 10000],

      headers: {
        "x-signature": uploadInfo.token,
      },

      metadata: {
        bucketName: "order-attachments",
        objectName: uploadInfo.storagePath,
        contentType: file.type,
        cacheControl: "3600",
      },

      chunkSize: CHUNK_SIZE,

      removeFingerprintOnSuccess: true,

      onError(error) {
        reject(error);
      },

      onProgress(bytesUploaded, bytesTotal) {
        if (bytesTotal === 0) {
          onProgress?.(0);
          return;
        }

        const percentage = (bytesUploaded / bytesTotal) * 100;

        onProgress?.(percentage);
      },

      onSuccess() {
        onProgress?.(100);
        resolve();
      },
    });

    upload
      .findPreviousUploads()
      .then((previousUploads) => {
        if (previousUploads.length > 0) {
          upload.resumeFromPreviousUpload(previousUploads[0]);
        }

        upload.start();
      })
      .catch(reject);
  });
}
