import bookStackImg from "@/assets/trinkets/book-stack.webp";
import funkoClownImg from "@/assets/trinkets/funko-clown.webp";
import funkoKingImg from "@/assets/trinkets/funko-king.webp";
import funkoOverlookImg from "@/assets/trinkets/funko-overlook.webp";
import mothClocheImg from "@/assets/trinkets/moth-cloche.webp";
import paperBoatImg from "@/assets/trinkets/paper-boat.webp";
import pillarCandleImg from "@/assets/trinkets/pillar-candle.webp";
import pothosPlantImg from "@/assets/trinkets/pothos-plant.webp";
import redBalloonImg from "@/assets/trinkets/red-balloon.webp";
import room237KeyImg from "@/assets/trinkets/room-237-key.webp";
import steamingMugImg from "@/assets/trinkets/steaming-mug.webp";
import vintageTypewriterImg from "@/assets/trinkets/vintage-typewriter.webp";
import type { KnickKnackKind } from "@/data/types";
import { cn } from "@/lib/utils";

export interface KnickKnackMeta {
  kind: Exclude<KnickKnackKind, "custom">;
  label: string;
  description: string;
  image: string;
  shelfHeightClass: string;
}

export const KNICK_KNACK_OPTIONS: KnickKnackMeta[] = [
  {
    kind: "funko-king",
    label: "Stephen King Vinyl Figure",
    description: "Collector vinyl figurine in flannel holding a hardcover",
    image: funkoKingImg,
    shelfHeightClass: "h-[136px] max-w-[104px]",
  },
  {
    kind: "funko-clown",
    label: "Derry Clown Vinyl Figure",
    description: "Vintage circus clown collector figurine",
    image: funkoClownImg,
    shelfHeightClass: "h-[136px] max-w-[116px]",
  },
  {
    kind: "funko-overlook",
    label: "Overlook Caretaker Figure",
    description: "Winter hotel caretaker vinyl figurine",
    image: funkoOverlookImg,
    shelfHeightClass: "h-[136px] max-w-[116px]",
  },
  {
    kind: "paper-boat",
    label: "Folded Paper Boat",
    description: "Newsprint origami sailboat straight from Derry",
    image: paperBoatImg,
    shelfHeightClass: "h-[92px] max-w-[118px]",
  },
  {
    kind: "room-237-key",
    label: "Room 237 Hotel Key",
    description: "Tarnished brass hotel key on a green key tag",
    image: room237KeyImg,
    shelfHeightClass: "h-[112px] max-w-[108px]",
  },
  {
    kind: "moth-cloche",
    label: "Death's-Head Moth Cloche",
    description: "Glass dome specimen curio for your Hannibal shelf",
    image: mothClocheImg,
    shelfHeightClass: "h-[130px] max-w-[114px]",
  },
  {
    kind: "red-balloon",
    label: "Red Balloon",
    description: "Glossy crimson balloon floating above the plank",
    image: redBalloonImg,
    shelfHeightClass: "h-[154px] max-w-[116px]",
  },
  {
    kind: "pothos-plant",
    label: "Potted Pothos Plant",
    description: "Lush trailing green leaves in a terracotta pot",
    image: pothosPlantImg,
    shelfHeightClass: "h-[136px] max-w-[126px]",
  },
  {
    kind: "vintage-typewriter",
    label: "Vintage Typewriter",
    description: "Classic black metal typewriter with manuscript page",
    image: vintageTypewriterImg,
    shelfHeightClass: "h-[118px] max-w-[126px]",
  },
  {
    kind: "steaming-mug",
    label: "Steaming Reading Mug",
    description: "Warm stoneware mug for late-night reading",
    image: steamingMugImg,
    shelfHeightClass: "h-[112px] max-w-[110px]",
  },
  {
    kind: "candle",
    label: "Pillar Candle",
    description: "Warm glowing wax candle in an antique brass dish",
    image: pillarCandleImg,
    shelfHeightClass: "h-[126px] max-w-[112px]",
  },
  {
    kind: "book-stack",
    label: "Stacked Vintage Books",
    description: "Three worn antique hardcovers stacked flat",
    image: bookStackImg,
    shelfHeightClass: "h-[104px] max-w-[122px]",
  },
];

export function getKnickKnackLabel(kind: KnickKnackKind, customLabel?: string): string {
  if (kind === "custom") return customLabel?.trim() || "My Knick-Knack";
  return KNICK_KNACK_OPTIONS.find((k) => k.kind === kind)?.label ?? "Knick-Knack";
}

export function getKnickKnackShelfClass(kind: KnickKnackKind): string {
  if (kind === "custom") return "h-[126px] max-w-[116px]";
  return KNICK_KNACK_OPTIONS.find((k) => k.kind === kind)?.shelfHeightClass ?? "h-[126px] max-w-[112px]";
}

export function KnickKnackSvg({
  kind,
  customImageUrl,
  customLabel,
  className,
}: {
  kind: KnickKnackKind;
  customImageUrl?: string;
  customLabel?: string;
  className?: string;
}) {
  const src =
    kind === "custom"
      ? customImageUrl
      : KNICK_KNACK_OPTIONS.find((k) => k.kind === kind)?.image;

  if (!src) return null;

  return (
    <img
      src={src}
      alt={getKnickKnackLabel(kind, customLabel)}
      draggable={false}
      className={cn(
        "pointer-events-none select-none object-contain object-bottom",
        kind === "custom" && "rounded-md",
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
        const maxDim = 320;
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