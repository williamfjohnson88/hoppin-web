import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { writeFile, unlink, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

// ---------------------------------------------------------------------------
// Storage interface
// ---------------------------------------------------------------------------

export interface StorageProvider {
  upload(file: Buffer, key: string, mimeType: string): Promise<string>;
  delete(key: string): Promise<void>;
  getSignedUrl(key: string, expiresIn?: number): Promise<string>;
}

// ---------------------------------------------------------------------------
// S3-compatible storage (AWS S3, Cloudflare R2, MinIO, etc.)
// ---------------------------------------------------------------------------

class S3Storage implements StorageProvider {
  private client: S3Client;
  private bucket: string;
  private publicUrl: string | undefined;

  constructor() {
    this.bucket = process.env.S3_BUCKET!;
    this.publicUrl = process.env.S3_PUBLIC_URL || undefined;

    this.client = new S3Client({
      region: process.env.S3_REGION ?? "us-east-1",
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY!,
        secretAccessKey: process.env.S3_SECRET_KEY!,
      },
      ...(process.env.S3_ENDPOINT
        ? {
            endpoint: process.env.S3_ENDPOINT,
            forcePathStyle: true,
          }
        : {}),
    });
  }

  async upload(file: Buffer, key: string, mimeType: string): Promise<string> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file,
        ContentType: mimeType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );

    // If a public URL is configured (e.g. CDN or R2 public bucket), use it
    if (this.publicUrl) {
      return `${this.publicUrl.replace(/\/+$/, "")}/${key}`;
    }

    // Fallback: construct the standard S3 URL
    const region = process.env.S3_REGION ?? "us-east-1";
    if (process.env.S3_ENDPOINT) {
      return `${process.env.S3_ENDPOINT.replace(/\/+$/, "")}/${this.bucket}/${key}`;
    }
    return `https://${this.bucket}.s3.${region}.amazonaws.com/${key}`;
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );
  }

  async getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    return getSignedUrl(this.client, command, { expiresIn });
  }
}

// ---------------------------------------------------------------------------
// Local filesystem storage (development only)
// ---------------------------------------------------------------------------

class LocalStorage implements StorageProvider {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.join(process.cwd(), "public", "uploads");
  }

  private async ensureDir(filePath: string): Promise<void> {
    const dir = path.dirname(filePath);
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true });
    }
  }

  async upload(file: Buffer, key: string, _mimeType: string): Promise<string> {
    const filePath = path.join(this.uploadDir, key);
    await this.ensureDir(filePath);
    await writeFile(filePath, file);
    // Serve from /uploads/ which maps to public/uploads/
    return `/uploads/${key}`;
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.uploadDir, key);
    try {
      await unlink(filePath);
    } catch {
      // File may already be deleted — ignore
    }
  }

  async getSignedUrl(key: string): Promise<string> {
    // Local storage serves public files — no signing needed
    return `/uploads/${key}`;
  }
}

// ---------------------------------------------------------------------------
// Auto-detect and export singleton
// ---------------------------------------------------------------------------

function isS3Configured(): boolean {
  return !!(
    process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY &&
    process.env.S3_SECRET_KEY
  );
}

function createStorage(): StorageProvider {
  if (isS3Configured()) {
    return new S3Storage();
  }
  return new LocalStorage();
}

export const storage: StorageProvider = createStorage();
