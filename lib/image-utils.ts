/**
 * 图片处理工具函数
 * 支持压缩、转 Base64、提取剪贴板图片等
 */

const MAX_DIMENSION = 2048;
const JPEG_QUALITY = 0.85;

export interface ProcessedImage {
  id: string;
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
  originalSize: number;
  compressedSize: number;
}

/**
 * 从剪贴板事件中提取图片文件
 */
export function extractImagesFromPaste(e: React.ClipboardEvent): File[] {
  const files: File[] = [];
  const items = e.clipboardData?.items;
  if (!items) return files;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      if (file) files.push(file);
    }
  }
  return files;
}

/**
 * 从拖拽事件中提取图片文件
 */
export function extractImagesFromDrop(e: React.DragEvent): File[] {
  const files: File[] = [];
  const items = e.dataTransfer?.files;
  if (!items) return files;

  for (let i = 0; i < items.length; i++) {
    const file = items[i];
    if (file.type.startsWith("image/")) {
      files.push(file);
    }
  }
  return files;
}

/**
 * 压缩图片并转为 Base64
 * 使用 Canvas 将图片缩放到最大 2048px，并转为 JPEG
 */
export function compressImage(file: File): Promise<ProcessedImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        let { width, height } = img;

        // 等比缩放到最大尺寸
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context not available"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // 转为 JPEG (更小体积)
        const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
        const base64 = dataUrl.split(",")[1];

        // 计算压缩后大小
        const compressedSize = Math.round((base64.length * 3) / 4);

        resolve({
          id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          file,
          previewUrl: objectUrl,
          base64,
          mimeType: "image/jpeg",
          originalSize: file.size,
          compressedSize,
        });
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to load image"));
    };

    img.src = objectUrl;
  });
}

/**
 * 批量处理图片
 */
export async function processImages(files: File[]): Promise<ProcessedImage[]> {
  const results: ProcessedImage[] = [];
  for (const file of files) {
    try {
      const processed = await compressImage(file);
      results.push(processed);
    } catch (err) {
      console.error("Failed to process image:", file.name, err);
    }
  }
  return results;
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * 计算所有图片的总 Base64 大小（用于判断是否超限）
 */
export function getTotalBase64Size(images: ProcessedImage[]): number {
  return images.reduce((sum, img) => sum + img.compressedSize, 0);
}
