import assert from "node:assert";
import { CreateCategory } from "../app/application/category/create-category.ts";
import { ListCategories } from "../app/application/category/list-categories.ts";
import { AppError } from "../app/domain/errors.ts";
import { isTransferCategory, TRANSFER_CATEGORY_IDS } from "../app/domain/rules/transfer.ts";
import { InMemoryCategoryRepository } from "./helpers/in-memory-category.repository.ts";

const { describe, test } = await import("node:test");

const USER_ID = "user-1";

describe("category use cases", () => {
  test("ListCategories excludes transfer category ids and filters by type", async () => {
    const repo = new InMemoryCategoryRepository();
    const listCategories = new ListCategories(repo);

    const all = await listCategories.execute({ type: "all" });
    assert.deepStrictEqual(
      all.map((item) => item.name),
      ["Gaji", "Makan Siang"],
    );

    const expenses = await listCategories.execute({ type: "expenses" });
    assert.deepStrictEqual(
      expenses.map((item) => item.name),
      ["Makan Siang"],
    );

    const income = await listCategories.execute({ type: "income" });
    assert.deepStrictEqual(
      income.map((item) => item.name),
      ["Gaji"],
    );
  });

  test("CreateCategory trims name and persists new category", async () => {
    const repo = new InMemoryCategoryRepository();
    const createCategory = new CreateCategory(repo);

    const created = await createCategory.execute({
      userId: USER_ID,
      category: {
        name: "  Belanja Bulanan  ",
        type: "expenses",
        icon: "solar:tag-linear",
      },
    });

    assert.strictEqual(created.name, "Belanja Bulanan");
    assert.strictEqual(created.type, "expenses");
    assert.strictEqual(created.icon, "solar:tag-linear");

    const categories = await new ListCategories(repo).execute({ type: "expenses" });
    assert.ok(categories.some((item) => item.name === "Belanja Bulanan"));
  });

  test("CreateCategory rejects name shorter than 4 characters", async () => {
    const repo = new InMemoryCategoryRepository();
    const createCategory = new CreateCategory(repo);

    await assert.rejects(
      () =>
        createCategory.execute({
          userId: USER_ID,
          category: { name: "  abc ", type: "income", icon: "solar:tag-linear" },
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.strictEqual(err.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });
});

describe("transfer category rule", () => {
  test("isTransferCategory matches transfer ids only", () => {
    for (const id of TRANSFER_CATEGORY_IDS) {
      assert.strictEqual(isTransferCategory(id), true);
      assert.strictEqual(isTransferCategory(String(id)), true);
    }

    assert.strictEqual(isTransferCategory(1), false);
    assert.strictEqual(isTransferCategory("2"), false);
    assert.strictEqual(isTransferCategory(null), false);
    assert.strictEqual(isTransferCategory(undefined), false);
    assert.strictEqual(isTransferCategory("bukan-angka"), false);
  });
});
