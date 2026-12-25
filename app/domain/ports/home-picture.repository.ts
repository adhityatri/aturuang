export interface HomePictureRepository {
  findByUserId(userId: string): Promise<string | null>;
  updateHomePicture(input: { userId: string; url: string }): Promise<void>;
}
