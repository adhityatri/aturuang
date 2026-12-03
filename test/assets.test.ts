import assert from "node:assert";
import { buildAssetPayload, isValidAssetInput, filterAssets, assetTypeLabel } from "../app/utils/assets.ts";

const { test, describe } = await import("node:test");

describe("assets utils", () => {
  describe("isValidAssetInput", () => {
    test("valid when name >= 2 and not kredit", () => {
      assert.strictEqual(
        isValidAssetInput({ name: "Rumah A", type: "rumah" as const, paymentType: "cash" as const, stnkDate: "", installmentDate: null }),
        true,
      );
    });

    test("invalid when name too short", () => {
      assert.strictEqual(
        isValidAssetInput({ name: "R", type: "rumah" as const, paymentType: "cash" as const, stnkDate: "", installmentDate: null }),
        false,
      );
    });

    test("valid kredit with installment 1", () => {
      assert.strictEqual(
        isValidAssetInput({ name: "Honda", type: "kendaraan" as const, paymentType: "kredit" as const, stnkDate: "2025-12-31", installmentDate: 1 }),
        true,
      );
    });

    test("valid kredit with installment 31", () => {
      assert.strictEqual(
        isValidAssetInput({ name: "Honda", type: "kendaraan" as const, paymentType: "kredit" as const, stnkDate: "2025-12-31", installmentDate: 31 }),
        true,
      );
    });

    test("invalid kredit with installment 0", () => {
      assert.strictEqual(
        isValidAssetInput({ name: "Honda", type: "kendaraan" as const, paymentType: "kredit" as const, stnkDate: "2025-12-31", installmentDate: 0 }),
        false,
      );
    });

    test("invalid kredit with installment 32", () => {
      assert.strictEqual(
        isValidAssetInput({ name: "Honda", type: "kendaraan" as const, paymentType: "kredit" as const, stnkDate: "2025-12-31", installmentDate: 32 }),
        false,
      );
    });

    test("invalid kredit with installment null", () => {
      assert.strictEqual(
        isValidAssetInput({ name: "Honda", type: "kendaraan" as const, paymentType: "kredit" as const, stnkDate: "2025-12-31", installmentDate: null }),
        false,
      );
    });
  });

  describe("buildAssetPayload", () => {
    test("rumen with cash", () => {
      const payload = buildAssetPayload({
        name: "Rumah Bandung",
        type: "rumah" as const,
        paymentType: "cash" as const,
        stnkDate: "",
        installmentDate: null,
      });
      assert.strictEqual(payload.name, "Rumah Bandung");
      assert.strictEqual(payload.type, "rumah");
      assert.strictEqual(payload.payment_type, "cash");
      assert.strictEqual(payload.stnk_renewal_date, null);
      assert.strictEqual(payload.credit_installment_date, null);
    });

    test("kendaraan with STNK and kredit", () => {
      const payload = buildAssetPayload({
        name: "Honda Civic",
        type: "kendaraan" as const,
        paymentType: "kredit" as const,
        stnkDate: "2025-12-31",
        installmentDate: 25,
      });
      assert.strictEqual(payload.name, "Honda Civic");
      assert.strictEqual(payload.type, "kendaraan");
      assert.strictEqual(payload.payment_type, "kredit");
      assert.strictEqual(payload.stnk_renewal_date, "2025-12-31");
      assert.strictEqual(payload.credit_installment_date, 25);
    });

    test("tanah with cash", () => {
      const payload = buildAssetPayload({
        name: "Tanah Bekasi",
        type: "tanah" as const,
        paymentType: "cash" as const,
        stnkDate: "",
        installmentDate: null,
      });
      assert.strictEqual(payload.stnk_renewal_date, null);
      assert.strictEqual(payload.credit_installment_date, null);
    });

    test("perhiasan with kredit but payload disables installment", () => {
      const payload = buildAssetPayload({
        name: "Emas Kawin",
        type: "perhiasan" as const,
        paymentType: "kredit" as const,
        stnkDate: "",
        installmentDate: 5,
      });
      assert.strictEqual(payload.payment_type, "kredit");
      assert.strictEqual(payload.credit_installment_date, 5);
    });
  });

  describe("filterAssets", () => {
    const mockAssets: iAsset[] = [
      { id: "1", user_id: "u1", name: "Rumah Jakarta", type: "rumah", payment_type: "cash" as const, stnk_renewal_date: null, credit_installment_date: null, created_at: "2024-01-01" },
      { id: "2", user_id: "u1", name: "Kendaraan A", type: "kendaraan", payment_type: "kredit" as const, stnk_renewal_date: "2025-12-31", credit_installment_date: 20, created_at: "2024-02-01" },
      { id: "3", user_id: "u1", name: "Tanah Bogor", type: "tanah", payment_type: "cash" as const, stnk_renewal_date: null, credit_installment_date: null, created_at: "2024-03-01" },
      { id: "4", user_id: "u1", name: "Perhiasan Emas", type: "perhiasan", payment_type: "cash" as const, stnk_renewal_date: null, credit_installment_date: null, created_at: "2024-04-01" },
    ];

    test("filter by type rumah only", () => {
      const result = filterAssets(mockAssets, { type: "rumah" as const, search: "" });
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0].name, "Rumah Jakarta");
    });

    test("filter by type all", () => {
      const result = filterAssets(mockAssets, { type: "all" as const, search: "" });
      assert.strictEqual(result.length, 4);
    });

    test("filter by name search", () => {
      const result = filterAssets(mockAssets, { type: "all" as const, search: "Kendaraan" });
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0].name, "Kendaraan A");
    });

    test("filter by type and search combined", () => {
      const result = filterAssets(mockAssets, { type: "kendaraan" as const, search: "A" });
      assert.strictEqual(result.length, 1);
      assert.strictEqual(result[0].name, "Kendaraan A");
    });
  });

  describe("assetTypeLabel", () => {
    test("returns label for each type", () => {
      assert.strictEqual(assetTypeLabel.rumah, "Rumah");
      assert.strictEqual(assetTypeLabel.kendaraan, "Kendaraan");
      assert.strictEqual(assetTypeLabel.tanah, "Tanah");
      assert.strictEqual(assetTypeLabel.perhiasan, "Perhiasan");
    });
  });
});
