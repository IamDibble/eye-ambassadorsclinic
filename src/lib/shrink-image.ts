/**
 * Browser-only: scales a photo down so it fits within `maxSide` pixels and re-encodes it.
 * Phone photos are often 3–8 MB; hosting platforms cap request bodies at about 4.5 MB,
 * so images are shrunk before they are uploaded. Non-images (PDFs) are returned as-is,
 * and so is the original if shrinking fails or would not make the file smaller.
 */
export async function shrinkImage(
  file: File,
  { maxSide = 2000, type = "image/jpeg", quality = 0.85 }: { maxSide?: number; type?: string; quality?: number } = {},
): Promise<File> {
  if (!file.type.startsWith("image/") || typeof createImageBitmap !== "function") return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    if (type === "image/jpeg") {
      // JPEG has no transparency: paint white behind transparent PNGs instead of black.
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
    if (!blob || (blob.size >= file.size && scale === 1)) return file;
    // Some browsers can't encode every format and fall back to PNG; name the file to match.
    const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "image"}.${ext}`, { type: blob.type });
  } catch {
    return file;
  }
}
