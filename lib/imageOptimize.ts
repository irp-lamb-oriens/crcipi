import "server-only";

// ============================================================
// Public images (logos, article covers) are downloaded by every visitor who
// sees them, so they are resized and recompressed once, at upload.
//
// The format never changes (a JPEG stays a JPEG), so every place that already
// accepts the upload keeps working. If anything fails, the original bytes are
// returned and the upload is stored exactly as it arrived.
// ============================================================

// Longest edge kept. Article covers render at most ~1200 px wide.
const MAX_EDGE_PX = 1600;
const JPEG_QUALITY = 82;
const WEBP_QUALITY = 82;

type SharpInstance = import("sharp").Sharp;
type Encoder = (image: SharpInstance) => SharpInstance;

const ENCODERS: Record<string, Encoder> = {
  "image/jpeg": (image) => image.jpeg({ quality: JPEG_QUALITY, mozjpeg: true }),
  "image/png": (image) => image.png({ compressionLevel: 9 }),
  "image/webp": (image) => image.webp({ quality: WEBP_QUALITY }),
};

// Returns a smaller copy of the image in the same format, or the input
// unchanged when it cannot be made smaller.
export async function optimizeImage(bytes: Uint8Array, contentType: string): Promise<Uint8Array> {
  const encode = ENCODERS[contentType];
  if (!encode) return bytes;

  try {
    const { default: sharp } = await import("sharp");
    const resized = sharp(bytes, { animated: true })
      .rotate() // apply the camera orientation before metadata is dropped
      .resize({ width: MAX_EDGE_PX, height: MAX_EDGE_PX, fit: "inside", withoutEnlargement: true });
    const optimized = await encode(resized).toBuffer();
    return optimized.byteLength < bytes.byteLength ? new Uint8Array(optimized) : bytes;
  } catch (error) {
    console.error("storage: image optimization skipped", error);
    return bytes;
  }
}
