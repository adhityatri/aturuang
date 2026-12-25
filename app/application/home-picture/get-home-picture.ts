import type { HomePictureRepository } from "../../domain/ports/home-picture.repository.ts";

export interface GetHomePictureInput {
  userId: string;
}

export class GetHomePicture {
  private readonly repository: HomePictureRepository;

  constructor(repository: HomePictureRepository) {
    this.repository = repository;
  }

  async execute(input: GetHomePictureInput): Promise<string | null> {
    return this.repository.findByUserId(input.userId);
  }
}
