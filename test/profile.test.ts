import assert from "node:assert";
import { GetProfile } from "../app/application/profile/get-profile.ts";
import { UpdateProfile } from "../app/application/profile/update-profile.ts";
import { InMemoryAccountRepository } from "./helpers/in-memory-account.repository.ts";
import { InMemoryProfileRepository } from "./helpers/in-memory-profile.repository.ts";

const { describe, test } = await import("node:test");

const USER_ID = "user-1";

describe("profile use cases", () => {
  test("GetProfile returns only profile of the given user", async () => {
    const repo = new InMemoryProfileRepository([
      { id: USER_ID, full_name: "User Satu", avatar: "a.png" },
      { id: "user-2", full_name: "User Dua", avatar: "b.png" },
    ]);
    const getProfile = new GetProfile(repo);

    const profiles = await getProfile.execute({ userId: USER_ID });

    assert.strictEqual(profiles.length, 1);
    assert.strictEqual(profiles[0].full_name, "User Satu");
  });

  test("UpdateProfile sends full name and avatar to account repository", async () => {
    const accountRepo = new InMemoryAccountRepository();
    const updateProfile = new UpdateProfile(accountRepo);

    await updateProfile.execute({
      fullName: "Nama Baru",
      avatar: "avatar.png",
    });

    assert.deepStrictEqual(accountRepo.lastUpdate, {
      fullName: "Nama Baru",
      avatar: "avatar.png",
    });
  });
});
