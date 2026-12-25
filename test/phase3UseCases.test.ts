import assert from "node:assert";
import { AddDebtPayment } from "../app/application/debts/add-debt-payment.ts";
import { CreateDebt } from "../app/application/debts/create-debt.ts";
import { ListDebtPayments } from "../app/application/debts/list-debt-payments.ts";
import { ListDebts } from "../app/application/debts/list-debts.ts";
import { RemoveDebt } from "../app/application/debts/remove-debt.ts";
import { UpdateDebt } from "../app/application/debts/update-debt.ts";
import { GetHomePicture } from "../app/application/home-picture/get-home-picture.ts";
import { UploadHomePicture } from "../app/application/home-picture/upload-home-picture.ts";
import { AddContribution } from "../app/application/wishlists/add-contribution.ts";
import { AddWishlistMember } from "../app/application/wishlists/add-wishlist-member.ts";
import { AddWishlist } from "../app/application/wishlists/add-wishlist.ts";
import { DeleteContribution } from "../app/application/wishlists/delete-contribution.ts";
import { GetWishlist } from "../app/application/wishlists/get-wishlist.ts";
import { ListContributions } from "../app/application/wishlists/list-contributions.ts";
import { ListWishlistMembers } from "../app/application/wishlists/list-wishlist-members.ts";
import { ListWishlists } from "../app/application/wishlists/list-wishlists.ts";
import { RemoveWishlistMember } from "../app/application/wishlists/remove-wishlist-member.ts";
import { UpdateContribution } from "../app/application/wishlists/update-contribution.ts";
import { UpdateWishlist } from "../app/application/wishlists/update-wishlist.ts";
import type { Debt } from "../app/domain/entities/debt.ts";
import { AppError } from "../app/domain/errors.ts";
import { InMemoryDebtRepository } from "./helpers/in-memory-debt.repository.ts";
import { InMemoryHomePictureRepository } from "./helpers/in-memory-home-picture.repository.ts";
import { InMemoryHomePictureStorage } from "./helpers/in-memory-home-picture.storage.ts";
import { InMemoryWishlistMemberRepository } from "./helpers/in-memory-wishlist-member.repository.ts";
import { InMemoryWishlistContributionRepository } from "./helpers/in-memory-wishlist-contribution.repository.ts";
import { InMemoryWishlistRepository } from "./helpers/in-memory-wishlist.repository.ts";

const { describe, test } = await import("node:test");

const makeDebt = (overrides: Partial<Debt> = {}): Debt => ({
  id: "debt-1",
  user_id: "user-1",
  type: "debt",
  counterparty: "Budi",
  amount: 1000,
  paid_amount: 0,
  remaining_amount: 1000,
  status: "unpaid",
  due_date: null,
  note: null,
  wallet_id: null,
  transaction_id: null,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

describe("debt use cases", () => {
  test("ListDebts only returns debts of the given user", async () => {
    const repository = new InMemoryDebtRepository([
      makeDebt({ id: "debt-1", user_id: "user-1" }),
      makeDebt({ id: "debt-2", user_id: "user-2" }),
    ]);
    const listDebts = new ListDebts(repository);

    const debts = await listDebts.execute({ userId: "user-1" });

    assert.deepStrictEqual(
      debts.map((debt) => debt.id),
      ["debt-1"],
    );
  });

  test("CreateDebt normalizes payload before persisting", async () => {
    const repository = new InMemoryDebtRepository();
    const createDebt = new CreateDebt(repository);

    const created = await createDebt.execute({
      userId: "user-1",
      debt: {
        type: "receivable",
        counterparty: "  Ani  ",
        amount: 750,
        due_date: "",
        note: "  pinjaman  ",
        wallet_id: "",
      },
    });

    assert.strictEqual(created.user_id, "user-1");
    assert.strictEqual(created.counterparty, "Ani");
    assert.strictEqual(created.note, "pinjaman");
    assert.strictEqual(created.due_date, null);
    assert.strictEqual(created.wallet_id, null);
    assert.strictEqual(created.remaining_amount, 750);
  });

  test("UpdateDebt trims fields and preserves updated fields", async () => {
    const repository = new InMemoryDebtRepository([
      makeDebt({ id: "debt-1", note: "lama" }),
    ]);
    const updateDebt = new UpdateDebt(repository);

    const updated = await updateDebt.execute({
      userId: "user-1",
      id: "debt-1",
      changes: { counterparty: "  Ani  ", note: "  baru  " },
    });
    assert.strictEqual(updated.counterparty, "Ani");
    assert.strictEqual(updated.note, "baru");

    const updatedAmountOnly = await updateDebt.execute({
      userId: "user-1",
      id: "debt-1",
      changes: { amount: 2000 },
    });
    assert.strictEqual(updatedAmountOnly.counterparty, "Ani");
    assert.strictEqual(updatedAmountOnly.amount, 2000);
    assert.strictEqual(updatedAmountOnly.note, null);
  });

  test("AddDebtPayment inserts payment and returns refreshed debt", async () => {
    const repository = new InMemoryDebtRepository([
      makeDebt({ id: "debt-1", amount: 1000, remaining_amount: 1000 }),
    ]);
    const addDebtPayment = new AddDebtPayment(repository);

    const result = await addDebtPayment.execute({
      userId: "user-1",
      debtId: "debt-1",
      payment: { amount: 400, note: "  cicilan  " },
    });

    assert.strictEqual(result.payment.amount, 400);
    assert.strictEqual(result.payment.note, "cicilan");
    assert.strictEqual(repository.lastPaymentCreate?.note, "cicilan");
    assert.strictEqual(
      Object.hasOwn(repository.lastPaymentCreate ?? {}, "paid_at"),
      false,
    );
    assert.strictEqual(result.debt.paid_amount, 400);
    assert.strictEqual(result.debt.remaining_amount, 600);
    assert.strictEqual(result.debt.status, "partial");
  });

  test("ListDebtPayments and RemoveDebt operate on stored debts", async () => {
    const repository = new InMemoryDebtRepository(
      [
        makeDebt({ id: "debt-1" }),
        makeDebt({ id: "debt-2" }),
      ],
      [
        {
          id: "payment-1",
          debt_id: "debt-1",
          user_id: "user-1",
          amount: 100,
          paid_at: "2026-01-02",
          note: null,
          created_at: "2026-01-02T00:00:00.000Z",
        },
      ],
    );
    const listDebtPayments = new ListDebtPayments(repository);
    const removeDebt = new RemoveDebt(repository);

    const payments = await listDebtPayments.execute({
      userId: "user-1",
      debtId: "debt-1",
    });
    assert.strictEqual(payments.length, 1);
    assert.strictEqual(payments[0].id, "payment-1");

    await removeDebt.execute({ userId: "user-1", id: "debt-1" });
    assert.deepStrictEqual(
      repository.debts.map((debt) => debt.id),
      ["debt-2"],
    );
  });
});

describe("wishlist use cases", () => {
  test("ListWishlists returns [] without user and lists otherwise", async () => {
    const wishlistRepository = new InMemoryWishlistRepository([
      {
        id: "w1",
        user_id: "user-1",
        name: "Liburan",
        target_amount: 5000000,
        current_amount: 0,
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
      },
    ]);
    const listWishlists = new ListWishlists(wishlistRepository);

    assert.deepStrictEqual(await listWishlists.execute({ userId: "" }), []);
    const wishlists = await listWishlists.execute({ userId: "user-1" });
    assert.strictEqual(wishlists.length, 1);
    assert.strictEqual(wishlists[0].name, "Liburan");
  });

  test("AddWishlist, GetWishlist, and UpdateWishlist persist changes", async () => {
    const wishlistRepository = new InMemoryWishlistRepository();
    const addWishlist = new AddWishlist(wishlistRepository);
    const getWishlist = new GetWishlist(wishlistRepository);
    const updateWishlist = new UpdateWishlist(wishlistRepository);

    const created = await addWishlist.execute({
      userId: "user-1",
      wishlist: {
        name: "Laptop",
        target_amount: 10000000,
        wallet_id: "wallet-1",
        notes: "Kerja",
      },
    });
    assert.strictEqual(created.user_id, "user-1");
    assert.strictEqual(created.current_amount, 0);
    assert.strictEqual(created.wallet_id, "wallet-1");

    const fetched = await getWishlist.execute({ id: created.id });
    assert.strictEqual(fetched.id, created.id);

    const updated = await updateWishlist.execute({
      id: created.id,
      changes: { name: "Laptop Baru", wallet_id: null },
    });
    assert.strictEqual(updated.name, "Laptop Baru");
    assert.strictEqual(updated.wallet_id, undefined);

    await assert.rejects(
      () => getWishlist.execute({ id: "missing" }),
      /Wishlist not found/,
    );
  });

  test("contribution use cases add, list, update, and delete", async () => {
    const repository = new InMemoryWishlistContributionRepository();
    const addContribution = new AddContribution(repository);
    const listContributions = new ListContributions(repository);
    const updateContribution = new UpdateContribution(repository);
    const deleteContribution = new DeleteContribution(repository);

    await addContribution.execute({
      wishlistId: "w1",
      userId: "user-1",
      amount: 100000,
      note: "Tabungan",
    });
    assert.strictEqual(repository.lastAdd?.wishlistId, "w1");
    assert.strictEqual(repository.lastAdd?.userId, "user-1");

    const list = await listContributions.execute({ wishlistId: "w1" });
    assert.strictEqual(list.length, 1);
    assert.strictEqual(list[0].amount, 100000);

    await updateContribution.execute({
      contributionId: list[0].id,
      amount: 250000,
    });
    const afterUpdate = await listContributions.execute({ wishlistId: "w1" });
    assert.strictEqual(afterUpdate[0].amount, 250000);

    await deleteContribution.execute({ contributionId: list[0].id });
    assert.strictEqual(
      (await listContributions.execute({ wishlistId: "w1" })).length,
      0,
    );
  });

  test("AddWishlistMember normalizes email and throws NOT_FOUND for unknown user", async () => {
    const repository = new InMemoryWishlistMemberRepository();
    repository.usersByEmail["budi@example.com"] = { id: "user-2" };
    const addWishlistMember = new AddWishlistMember(repository);
    const listWishlistMembers = new ListWishlistMembers(repository);
    const removeWishlistMember = new RemoveWishlistMember(repository);

    await addWishlistMember.execute({
      wishlistId: "w1",
      email: "  Budi@Example.COM ",
    });
    assert.strictEqual(repository.lastSearchedEmail, "budi@example.com");

    const members = await listWishlistMembers.execute({ wishlistId: "w1" });
    assert.strictEqual(members.length, 1);
    assert.strictEqual(members[0].user_id, "user-2");

    await removeWishlistMember.execute({ memberId: members[0].id });
    assert.strictEqual(
      (await listWishlistMembers.execute({ wishlistId: "w1" })).length,
      0,
    );

    await assert.rejects(
      () =>
        addWishlistMember.execute({
          wishlistId: "w1",
          email: "tidak@ada.com",
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.strictEqual(err.code, "NOT_FOUND");
        assert.strictEqual(err.message, "Email tidak ditemukan");
        return true;
      },
    );
  });
});

describe("home picture use cases", () => {
  test("GetHomePicture returns stored url or null", async () => {
    const repository = new InMemoryHomePictureRepository();
    repository.pictures["user-1"] = "https://cdn.test/home.png";
    const getHomePicture = new GetHomePicture(repository);

    assert.strictEqual(
      await getHomePicture.execute({ userId: "user-1" }),
      "https://cdn.test/home.png",
    );
    assert.strictEqual(
      await getHomePicture.execute({ userId: "user-2" }),
      null,
    );
  });

  test("UploadHomePicture uploads, cache-busts, and updates profile", async () => {
    const repository = new InMemoryHomePictureRepository();
    const storage = new InMemoryHomePictureStorage();
    const uploadHomePicture = new UploadHomePicture(
      repository,
      storage,
      () => 12345,
    );
    const file = new File([new Uint8Array(10)], "foto.png", {
      type: "image/png",
    });

    const nextUrl = await uploadHomePicture.execute({
      userId: "user-1",
      file,
    });

    assert.strictEqual(
      nextUrl,
      "https://cdn.test/home-pictures/user-1/home.png?t=12345",
    );
    assert.strictEqual(storage.uploads.length, 1);
    assert.strictEqual(storage.uploads[0].path, "user-1/home.png");
    assert.strictEqual(storage.uploads[0].contentType, "image/png");
    assert.strictEqual(storage.uploads[0].file, file);
    assert.deepStrictEqual(repository.lastUpdated, {
      userId: "user-1",
      url: nextUrl,
    });
  });

  test("UploadHomePicture validates user and file before uploading", async () => {
    const repository = new InMemoryHomePictureRepository();
    const storage = new InMemoryHomePictureStorage();
    const uploadHomePicture = new UploadHomePicture(repository, storage);
    const validFile = new File([new Uint8Array(10)], "foto.png", {
      type: "image/png",
    });

    await assert.rejects(
      () => uploadHomePicture.execute({ userId: "", file: validFile }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.strictEqual(err.code, "VALIDATION_ERROR");
        assert.strictEqual(err.message, "Belum login");
        return true;
      },
    );

    const invalidFile = new File([new Uint8Array(10)], "foto.txt", {
      type: "text/plain",
    });
    await assert.rejects(
      () => uploadHomePicture.execute({ userId: "user-1", file: invalidFile }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.strictEqual(err.code, "VALIDATION_ERROR");
        assert.strictEqual(
          err.message,
          "File harus PNG/JPG/JXL, maksimal 5 MB",
        );
        return true;
      },
    );
    assert.strictEqual(storage.uploads.length, 0);
    assert.strictEqual(repository.lastUpdated, null);
  });
});
