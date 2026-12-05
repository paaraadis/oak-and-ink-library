import type { KnickKnackSize } from "@/data/types";
import { cn } from "@/lib/utils";

export const KNICK_KNACK_SIZES: {
  value: KnickKnackSize;
  label: string;
  shelfClass: string;
  previewClass: string;
}[] = [
  { value: "small", label: "Small", shelfClass: "h-[76px] max-w-[72px]", previewClass: "h-20 w-20" },
  { value: "medium", label: "Medium", shelfClass: "h-[124px] max-w-[112px]", previewClass: "h-28 w-28" },
  { value: "large", label: "Large", shelfClass: "h-[172px] max-w-[152px]", previewClass: "h-36 w-36" },
  { value: "xlarge", label: "Extra Large", shelfClass: "h-[218px] max-w-[196px]", previewClass: "h-44 w-44" },
];

export function getKnickKnackSizeOption(size?: KnickKnackSize) {
  return KNICK_KNACK_SIZES.find((opt) => opt.value === size) ?? KNICK_KNACK_SIZES[1]!;
}

export function KnickKnackImage({
  imageUrl,
  label,
  className,
}: {
  imageUrl: string;
  label: string;
  className?: string;
}) {
  return (
    <img
      src={imageUrl}
      alt={label || "My Knick-Knack"}
      draggable={false}
      className={cn(
        "pointer-events-none select-none rounded-md object-contain object-bottom",
        className,
      )}
    />
  );
}

export function compressUploadedTrinket(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please pick an image file (PNG, JPG, or WebP)."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that photo."));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== "string") {
        reject(new Error("Could not read that photo."));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error("That file could not be opened as an image."));
      img.onload = () => {
        const maxDim = 400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const keepAlpha = file.type === "image/png" || file.type === "image/webp";
        resolve(canvas.toDataURL(keepAlpha ? "image/webp" : "image/jpeg", 0.82));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}