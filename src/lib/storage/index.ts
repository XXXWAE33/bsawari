import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Swappable file storage. All app code calls `uploadFile()` — moving from
 * local disk to Cloudinary/S3 means implementing one driver function and
 * setting STORAGE_DRIVER. Nothing else changes.
 */

export type UploadResult = { url: string };

type StorageDriver = (
  file: File,
  options: { dir: string; filename: string },
) => Promise<UploadResult>;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

export class UploadError extends Error {}

const localDriver: StorageDriver = async (file, { dir, filename }) => {
  // Statically scoped to public/uploads so the build tracer stays happy;
  // production deployments should switch STORAGE_DRIVER instead of moving
  // this folder.
  const targetDir = path.join(process.cwd(), "public", "uploads", dir);
  await mkdir(targetDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(targetDir, filename), buffer);

  return { url: `/uploads/${dir}/${filename}` };
};

const cloudinaryDriver: StorageDriver = async () => {
  // Implement with the Cloudinary SDK + CLOUDINARY_URL when going live.
  throw new UploadError("Cloudinary storage driver is not configured yet.");
};

const s3Driver: StorageDriver = async () => {
  // Implement with @aws-sdk/client-s3 + the S3_* env vars when going live.
  throw new UploadError("S3 storage driver is not configured yet.");
};

const drivers: Record<string, StorageDriver> = {
  local: localDriver,
  cloudinary: cloudinaryDriver,
  s3: s3Driver,
};

/**
 * Validates and stores an image, returning its public URL.
 * @param dir logical folder, e.g. "products" or "logos"
 */
export async function uploadFile(file: File, dir: string): Promise<UploadResult> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    throw new UploadError("Only JPEG, PNG, WebP or AVIF images are allowed.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UploadError("Images must be 4 MB or smaller.");
  }
  if (file.size === 0) {
    throw new UploadError("The uploaded file is empty.");
  }

  const driverName = process.env.STORAGE_DRIVER ?? "local";
  const driver = drivers[driverName];
  if (!driver) {
    throw new Error(`Unknown STORAGE_DRIVER: "${driverName}"`);
  }

  // Never trust the client filename — generate our own.
  const filename = `${randomUUID()}${ext}`;
  return driver(file, { dir, filename });
}
