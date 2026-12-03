import assert from "node:assert";
import {
  HOME_PICTURE_BUCKET,
  HOME_PICTURE_MAX_BYTES,
  homePicturePath,
  getFileExtension,
  isValidHomePicture,
  withCacheBust,
} from "../app/utils/homePicture.ts";

const { test, describe } = await import("node:test");

const makeFile = (type: string, size: number) =>
  new File([new Uint8Array(size)], "foto.png", { type });

describe("homePicture utils", () => {
  test("bucket constant", () => {
    assert.strictEqual(HOME_PICTURE_BUCKET, "home-pictures");
  });

  test("isValidHomePicture accepts png under limit", () => {
    assert.strictEqual(isValidHomePicture(makeFile("image/png", 1024)), true);
  });

  test("isValidHomePicture accepts jpg under limit", () => {
    assert.strictEqual(isValidHomePicture(makeFile("image/jpg", 1024)), true);
  });

  test("isValidHomePicture accepts jpeg under limit", () => {
    assert.strictEqual(isValidHomePicture(makeFile("image/jpeg", 1024)), true);
  });

  test("isValidHomePicture accepts jxl under limit", () => {
    assert.strictEqual(isValidHomePicture(makeFile("image/jxl", 1024)), true);
  });

  test("isValidHomePicture rejects non-image", () => {
    assert.strictEqual(isValidHomePicture(makeFile("text/plain", 1024)), false);
  });

  test("isValidHomePicture rejects empty file", () => {
    assert.strictEqual(isValidHomePicture(makeFile("image/png", 0)), false);
  });

  test("isValidHomePicture rejects file over limit", () => {
    assert.strictEqual(
      isValidHomePicture(makeFile("image/png", HOME_PICTURE_MAX_BYTES + 1)),
      false,
    );
  });

  test("getFileExtension maps png", () => {
    assert.strictEqual(getFileExtension("image/png"), "png");
  });

  test("getFileExtension maps jpg", () => {
    assert.strictEqual(getFileExtension("image/jpg"), "jpg");
  });

  test("getFileExtension maps jpeg", () => {
    assert.strictEqual(getFileExtension("image/jpeg"), "jpg");
  });

  test("getFileExtension maps jxl", () => {
    assert.strictEqual(getFileExtension("image/jxl"), "jxl");
  });

  test("getFileExtension defaults to png", () => {
    assert.strictEqual(getFileExtension("image/gif"), "png");
  });

  test("homePicturePath uses user folder and mime extension", () => {
    assert.strictEqual(homePicturePath("user-123", "image/png"), "user-123/home.png");
    assert.strictEqual(homePicturePath("user-123", "image/jpg"), "user-123/home.jpg");
    assert.strictEqual(homePicturePath("user-123", "image/jxl"), "user-123/home.jxl");
  });

  test("homePicturePath defaults to png", () => {
    assert.strictEqual(homePicturePath("user-123"), "user-123/home.png");
  });

  test("withCacheBust appends timestamp query", () => {
    assert.strictEqual(
      withCacheBust("https://x.supabase.co/storage/v1/object/public/home-pictures/u/home.png", 123),
      "https://x.supabase.co/storage/v1/object/public/home-pictures/u/home.png?t=123",
    );
  });
});