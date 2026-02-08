import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { storage } from "@/lib/upload/storage";
import {
  validateImage,
  processAvatar,
  processThumbnail,
} from "@/lib/upload/image";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

type UploadType = "avatar" | "thumbnail";

const UPLOAD_CONFIG: Record<UploadType, { maxSizeMB: number }> = {
  avatar: { maxSizeMB: 5 },
  thumbnail: { maxSizeMB: 10 },
};

const ALLOWED_TYPES = new Set(["avatar", "thumbnail"]);

// ---------------------------------------------------------------------------
// POST /api/upload
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  try {
    // Auth check
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse multipart form data
    const formData = await request.formData();
    const file = formData.get("file");
    const type = formData.get("type") as string | null;

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided." },
        { status: 400 }
      );
    }

    if (!type || !ALLOWED_TYPES.has(type)) {
      return NextResponse.json(
        { error: 'Invalid upload type. Must be "avatar" or "thumbnail".' },
        { status: 400 }
      );
    }

    const uploadType = type as UploadType;
    const config = UPLOAD_CONFIG[uploadType];

    // Read file into buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Validate image
    const validation = await validateImage(buffer, config.maxSizeMB);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Process image based on type
    const processed =
      uploadType === "avatar"
        ? await processAvatar(buffer)
        : await processThumbnail(buffer);

    // Generate unique storage key
    const key = `${uploadType}/${user.id}/${uuidv4()}.webp`;

    // Upload to storage
    const url = await storage.upload(processed, key, "image/webp");

    // Save Upload record in database
    const upload = await prisma.upload.create({
      data: {
        userId: user.id,
        filename: file.name,
        mimeType: "image/webp",
        size: processed.length,
        url,
        key,
      },
    });

    // If avatar upload, also update the user's profile image
    if (uploadType === "avatar") {
      await prisma.user.update({
        where: { id: user.id },
        data: { image: url },
      });
    }

    return NextResponse.json({ url, id: upload.id }, { status: 201 });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json(
      { error: "Upload failed. Please try again." },
      { status: 500 }
    );
  }
}
