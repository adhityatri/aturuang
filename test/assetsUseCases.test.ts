import assert from "node:assert";
import { AddAsset } from "../app/application/assets/add-asset.ts";
import { ListAssets } from "../app/application/assets/list-assets.ts";
import { RemoveAsset } from "../app/application/assets/remove-asset.ts";
import { UpdateAsset } from "../app/application/assets/update-asset.ts";
import { AppError } from "../app/domain/errors.ts";
import { InMemoryAssetRepository } from "./helpers/in-memory-asset.repository.ts";

const { describe, test } = await import("node:test");

const USER_ID = "user-1";

describe("assets use cases", () => {
  test("AddAsset trims name and persists asset", async () => {
    const repo = new InMemoryAssetRepository();
    const addAsset = new AddAsset(repo);

    const asset = await addAsset.execute({
      userId: USER_ID,
      asset: {
        name: "  Rumah Bandung  ",
        type: "rumah",
        payment_type: "cash",
        stnk_renewal_date: null,
        credit_installment_date: null,
      },
    });

    assert.strictEqual(asset.name, "Rumah Bandung");
    assert.strictEqual(asset.type, "rumah");
    assert.strictEqual((await repo.listByUser(USER_ID)).length, 1);
  });

  test("AddAsset rejects invalid payload", async () => {
    const repo = new InMemoryAssetRepository();
    const addAsset = new AddAsset(repo);

    await assert.rejects(
      () =>
        addAsset.execute({
          userId: USER_ID,
          asset: {
            name: "A",
            type: "rumah",
            payment_type: "cash",
          },
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.strictEqual(err.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });

  test("AddAsset rejects kredit without installment day", async () => {
    const repo = new InMemoryAssetRepository();
    const addAsset = new AddAsset(repo);

    await assert.rejects(() =>
      addAsset.execute({
        userId: USER_ID,
        asset: {
          name: "Honda Civic",
          type: "kendaraan",
          payment_type: "kredit",
          stnk_renewal_date: "2025-12-31",
          credit_installment_date: null,
        },
      }),
    );
  });

  test("ListAssets only returns assets of the given user", async () => {
    const repo = new InMemoryAssetRepository();
    const addAsset = new AddAsset(repo);
    const listAssets = new ListAssets(repo);

    await addAsset.execute({
      userId: USER_ID,
      asset: { name: "Rumah A", type: "rumah", payment_type: "cash" },
    });
    await addAsset.execute({
      userId: "user-2",
      asset: { name: "Tanah B", type: "tanah", payment_type: "cash" },
    });

    const assets = await listAssets.execute({ userId: USER_ID });
    assert.strictEqual(assets.length, 1);
    assert.strictEqual(assets[0].name, "Rumah A");
  });

  test("UpdateAsset updates asset and keeps normalized dates", async () => {
    const repo = new InMemoryAssetRepository();
    const addAsset = new AddAsset(repo);
    const updateAsset = new UpdateAsset(repo);

    const created = await addAsset.execute({
      userId: USER_ID,
      asset: { name: "Honda", type: "kendaraan", payment_type: "cash" },
    });

    const updated = await updateAsset.execute({
      userId: USER_ID,
      id: created.id,
      changes: {
        name: " Honda Civic ",
        type: "kendaraan",
        payment_type: "kredit",
        stnk_renewal_date: "2025-12-31",
        credit_installment_date: 25,
      },
    });

    assert.strictEqual(updated.name, "Honda Civic");
    assert.strictEqual(updated.payment_type, "kredit");
    assert.strictEqual(updated.stnk_renewal_date, "2025-12-31");
    assert.strictEqual(updated.credit_installment_date, 25);
  });

  test("UpdateAsset rejects invalid complete payload", async () => {
    const repo = new InMemoryAssetRepository();
    const addAsset = new AddAsset(repo);
    const updateAsset = new UpdateAsset(repo);

    const created = await addAsset.execute({
      userId: USER_ID,
      asset: { name: "Rumah A", type: "rumah", payment_type: "cash" },
    });

    await assert.rejects(() =>
      updateAsset.execute({
        userId: USER_ID,
        id: created.id,
        changes: { name: "R", type: "rumah", payment_type: "cash" },
      }),
    );
  });

  test("RemoveAsset removes asset from repository", async () => {
    const repo = new InMemoryAssetRepository();
    const addAsset = new AddAsset(repo);
    const removeAsset = new RemoveAsset(repo);

    const created = await addAsset.execute({
      userId: USER_ID,
      asset: { name: "Emas", type: "perhiasan", payment_type: "cash" },
    });

    await removeAsset.execute({ userId: USER_ID, id: created.id });
    assert.strictEqual((await repo.listByUser(USER_ID)).length, 0);
  });
});
