export const HOME_PICTURE_BUCKET = "home-pictures";
export const HOME_PICTURE_MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/png",
  "image/jpg",
  "image/jpeg",
  "image/jxl",
] as const;

const EXTENSION_MAP: Record<string, string> = {
  "image/png": "png",
  "image/jpg": "jpg",
  "image/jpeg": "jpg",
  "image/jxl": "jxl",
};

export interface HomePictureFileLike {
  type: string;
  size: number;
}

export const isValidHomePicture = (file: HomePictureFileLike): boolean => {
  return (
    ALLOWED_TYPES.includes(file.type as (typeof ALLOWED_TYPES)[number]) &&
    file.size > 0 &&
    file.size <= HOME_PICTURE_MAX_BYTES
  );
};

export const getFileExtension = (mimeType: string): string => {
  return EXTENSION_MAP[mimeType] ?? "png";
};

export const homePicturePath = (userId: string, mimeType: string = "image/png") =>
  `${userId}/home.${getFileExtension(mimeType)}`;

export const withCacheBust = (url: string, timestamp: number) =>
  `${url}?t=${timestamp}`;
