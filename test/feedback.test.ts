import assert from "node:assert";
import { ListFeedback } from "../app/application/feedback/list-feedback.ts";
import { SendFeedback } from "../app/application/feedback/send-feedback.ts";
import { AppError } from "../app/domain/errors.ts";
import { InMemoryFeedbackRepository } from "./helpers/in-memory-feedback.repository.ts";

const { describe, test } = await import("node:test");

const USER_ID = "user-1";

describe("feedback use cases", () => {
  test("SendFeedback trims description and persists requested feedback", async () => {
    const repo = new InMemoryFeedbackRepository();
    const sendFeedback = new SendFeedback(repo);

    const feedback = await sendFeedback.execute({
      userId: USER_ID,
      description: "  Tolong tambah fitur ekspor  ",
      type: "feature",
    });

    assert.strictEqual(feedback.description, "Tolong tambah fitur ekspor");
    assert.strictEqual(feedback.type, "feature");
    assert.strictEqual(feedback.status, "requested");
    assert.strictEqual(feedback.user_id, USER_ID);
  });

  test("SendFeedback rejects description shorter than 4 characters", async () => {
    const repo = new InMemoryFeedbackRepository();
    const sendFeedback = new SendFeedback(repo);

    await assert.rejects(
      () =>
        sendFeedback.execute({
          userId: USER_ID,
          description: "  abc ",
          type: "bug",
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.strictEqual(err.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });

  test("ListFeedback only returns feedback of the given user", async () => {
    const repo = new InMemoryFeedbackRepository();
    const sendFeedback = new SendFeedback(repo);
    const listFeedback = new ListFeedback(repo);

    await sendFeedback.execute({
      userId: USER_ID,
      description: "Masukan user satu",
      type: "feature",
    });
    await sendFeedback.execute({
      userId: "user-2",
      description: "Masukan user dua",
      type: "bug",
    });

    const items = await listFeedback.execute({ userId: USER_ID });
    assert.strictEqual(items.length, 1);
    assert.strictEqual(items[0].description, "Masukan user satu");
  });
});
