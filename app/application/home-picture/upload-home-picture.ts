import { AppError } from "../../domain/errors.ts";
import type { HomePictureRepository } from "../../domain/ports/home-picture.repository.ts";
import type { HomePictureStorage } from "../../domain/ports/home-picture.storage.ts";
import {
  homePicturePath,
  isValidHomePicture,
  withCacheBust,
} from "../../domain/rules/home-picture.ts";

export interface UploadHomePictureInput {
  userId: string;
  file: File;
}

export class UploadHomePicture {
  private readonly repository: HomePictureRepository;
  private readonly storage: HomePictureStorage;
  private readonly now: () => number;

  constructor(
    repository: HomePictureRepository,
    storage: HomePictureStorage,
    now: () => number = () => Date.now(),
  ) {
    this.repository = repository;
    this.storage = storage;
    this.now = now;
  }

  async execute(input: UploadHomePictureInput): Promise<string> {
    if (!input.userId) {
      throw new AppError("Belum login", "VALIDATION_ERROR");
    }

    if (!isValidHomePicture(input.file)) {
      throw new AppError(
        "File harus PNG/JPG/JXL, maksimal 5 MB",
        "VALIDATION_ERROR",
      );
    }

    const path = homePicturePath(input.userId, input.file.type);
    await this.storage.upload({
      path,
      file: input.file,
      contentType: input.file.type,
    });

    const publicUrl = this.storage.getPublicUrl(path);
    const nextUrl = withCacheBust(publicUrl, this.now());
    await this.repository.updateHomePicture({
      userId: input.userId,
      url: nextUrl,
    });

    return nextUrl;
  }
}
