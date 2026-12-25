export interface HomePictureStorage {
  upload(input: { path: string; file: File; contentType: string }): Promise<void>;
  getPublicUrl(path: string): string;
}
