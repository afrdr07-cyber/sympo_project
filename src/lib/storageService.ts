import {
  deleteObject,
  getDownloadURL,
  getMetadata,
  listAll,
  ref,
  updateMetadata,
  uploadBytesResumable,
  type FullMetadata,
  type UploadMetadata,
} from 'firebase/storage';
import { storage } from './firebase';

export type StorageUploadPayload = Blob | Uint8Array | ArrayBuffer;

export type StorageUploadOptions = {
  path: string;
  file: StorageUploadPayload;
  contentType?: string;
  metadata?: Record<string, string>;
  maxRetries?: number;
  onProgress?: (progress: number) => void;
};

export type StorageUploadResult = {
  path: string;
  downloadUrl: string;
  metadata?: FullMetadata;
};

export async function uploadFileToStorage({
  path,
  file,
  contentType = 'application/octet-stream',
  metadata,
  maxRetries = 2,
  onProgress,
}: StorageUploadOptions): Promise<StorageUploadResult> {
  const storageRef = ref(storage, path);
  const uploadMetadata: UploadMetadata = {
    contentType,
    customMetadata: metadata,
  };

  return await new Promise<StorageUploadResult>((resolve, reject) => {
    let attempts = 0;

    const attemptUpload = () => {
      attempts += 1;
      const task = uploadBytesResumable(storageRef, normalizePayload(file), uploadMetadata);

      task.on(
        'state_changed',
        (snapshot) => {
          const progress = snapshot.totalBytes > 0 ? (snapshot.bytesTransferred / snapshot.totalBytes) * 100 : 0;
          onProgress?.(progress);
        },
        (error) => {
          if (attempts <= maxRetries) {
            attemptUpload();
            return;
          }
          reject(error);
        },
        async () => {
          try {
            const downloadUrl = await getDownloadURL(storageRef);
            const storedMetadata = await getMetadata(storageRef);
            resolve({ path, downloadUrl, metadata: storedMetadata });
          } catch (error) {
            reject(error);
          }
        },
      );
    };

    attemptUpload();
  });
}

export async function getStorageDownloadUrl(path: string) {
  const storageRef = ref(storage, path);
  return await getDownloadURL(storageRef);
}

export async function deleteStorageFile(path: string) {
  const storageRef = ref(storage, path);
  await deleteObject(storageRef);
}

export async function listStorageFiles(prefix: string) {
  const folderRef = ref(storage, prefix);
  const snapshot = await listAll(folderRef);
  return snapshot.items.map((item) => item.fullPath);
}

export async function updateStorageMetadata(path: string, metadata: Record<string, string>) {
  const storageRef = ref(storage, path);
  const result = await updateMetadata(storageRef, { customMetadata: metadata });
  return result;
}

function normalizePayload(payload: StorageUploadPayload) {
  if (payload instanceof ArrayBuffer) {
    return new Uint8Array(payload);
  }
  return payload;
}
