import sharp from "sharp";

// ---------------------------------------------------------------------------
// Allowed MIME types
// ---------------------------------------------------------------------------

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export async function validateImage(
  buffer: Buffer,
  maxSizeMB: number
): Promise<ValidationResult> {
  // Check file size
  const sizeMB = buffer.length / (1024 * 1024);
  if (sizeMB > maxSizeMB) {
    return {
      valid: false,
      error: `File too large. Maximum size is ${maxSizeMB}MB, got ${sizeMB.toFixed(1)}MB.`,
    };
  }

  // Use sharp to verify the buffer is actually a valid image
  try {
    const metadata = await sharp(buffer).metadata();

    if (!metadata.format) {
      return { valid: false, error: "Unable to determine image format." };
    }

    const mimeType = `image/${metadata.format === "jpg" ? "jpeg" : metadata.format}`;
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return {
        valid: false,
        error: `Unsupported image format: ${metadata.format}. Allowed: JPEG, PNG, WebP, GIF.`,
      };
    }

    if (!metadata.width || !metadata.height) {
      return { valid: false, error: "Image has no valid dimensions." };
    }

    return { valid: true };
  } catch {
    return { valid: false, error: "File is not a valid image." };
  }
}

// ---------------------------------------------------------------------------
// Processing
// ---------------------------------------------------------------------------

/**
 * Process an avatar image: resize to 256x256, convert to WebP.
 */
export async function processAvatar(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .resize(256, 256, {
      fit: "cover",
      position: "centre",
    })
    .webp({ quality: 80 })
    .toBuffer();
}

/**
 * Process a stream thumbnail: resize to 1280x720, convert to WebP.
 */
export async function processThumbnail(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .resize(1280, 720, {
      fit: "cover",
      position: "centre",
    })
    .webp({ quality: 85 })
    .toBuffer();
}
