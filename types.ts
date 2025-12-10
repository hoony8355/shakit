export interface UserDoc {
  uid: string;
  handle: string;
  displayName: string;
  photoURL?: string;
  createdAt: number;
}

export type CanvasItemType = "link_card" | "text" | "pixel_image" | "sticker";

export interface BaseCanvasItem {
  id: string;
  type: CanvasItemType;
  x: number; // 0 ~ 1 (Percentage of canvas width)
  y: number; // 0 ~ 1 (Percentage of canvas height)
  width: number; // 0 ~ 1
  height: number; // 0 ~ 1
  rotation: number; // degrees
  zIndex: number;
}

export interface LinkCardItem extends BaseCanvasItem {
  type: "link_card";
  url: string;
  cardVariant: "large" | "text" | "badge";
  title: string;
  description?: string;
  thumbnailUrl?: string;
  siteName?: string;
}

export interface TextItem extends BaseCanvasItem {
  type: "text";
  text: string;
  fontFamily: "gaegu" | "dodum" | "nanum" | "sans";
  fontSize: number; // Relative scale or px
  fontWeight: "normal" | "bold";
  color: string;
  textAlign: "left" | "center" | "right";
}

export interface PixelImageItem extends BaseCanvasItem {
  type: "pixel_image";
  imageUrl: string;
}

export interface StickerItem extends BaseCanvasItem {
  type: "sticker";
  stickerId: string; // e.g., "star_1", "heart_1"
}

export type CanvasItem = LinkCardItem | TextItem | PixelImageItem | StickerItem;

export interface ShakitDoc {
  id: string;
  ownerId: string;
  handle: string;
  title: string;
  isPublic: boolean;
  items: CanvasItem[];
  backgroundColor: string;
  backgroundImageUrl?: string;
  createdAt: number;
  updatedAt: number;
  likeCount: number;
}

export interface OgMeta {
  title: string;
  description: string;
  image: string;
  site_name: string;
}
