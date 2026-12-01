/**
 * Nén và thu nhỏ ảnh ngay trên trình duyệt bằng Canvas trước khi tải lên server.
 * Giúp giảm dung lượng lưu trữ Supabase Free Tier và tăng tốc độ hiển thị thiệp trên mạng 4G.
 * @param file Tệp ảnh gốc từ input[type=file].
 * @param maxDimension Cạnh dài tối đa (mặc định 1600px).
 * @param quality Chất lượng nén (0..1, mặc định 0.85).
 * @returns File ảnh đã tối ưu dung lượng (hoặc giữ nguyên file gốc nếu đã nhỏ hoặc là PNG cần giữ nền trong suốt).
 */
export async function compressImageOnClient(
  file: File,
  maxDimension = 1600,
  quality = 0.85
): Promise<File> {
  if (typeof window === "undefined" || !file.type.startsWith("image/")) {
    return file;
  }

  // Nếu file dưới 280KB và là PNG (có thể có kênh alpha), giữ nguyên để đảm bảo chất lượng
  if (file.size <= 280 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const outputMime =
        file.type === "image/png" ? "image/png" : "image/webp";

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const ext = outputMime === "image/png" ? "png" : "webp";
          const cleanBase = file.name.replace(/\.[^.]+$/, "");
          resolve(
            new File([blob], `${cleanBase}.${ext}`, {
              type: outputMime,
              lastModified: Date.now(),
            })
          );
        },
        outputMime,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}
