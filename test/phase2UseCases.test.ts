import assert from "node:assert";
import { CreateBudget } from "../app/application/budgets/create-budget.ts";
import { ListBudgets } from "../app/application/budgets/list-budgets.ts";
import { UpdateBudget } from "../app/application/budgets/update-budget.ts";
import { AddTransaction } from "../app/application/transactions/add-transaction.ts";
import { DeleteTransaction } from "../app/application/transactions/delete-transaction.ts";
import { GetTransactionsByPeriod } from "../app/application/transactions/get-transactions-by-period.ts";
import { ListTransactions } from "../app/application/transactions/list-transactions.ts";
import { UpdateTransactionWallet } from "../app/application/transactions/update-transaction-wallet.ts";
import { AddWalletMember } from "../app/application/wallets/add-wallet-member.ts";
import { CreateWallet } from "../app/application/wallets/create-wallet.ts";
import { RemoveWalletMember } from "../app/application/wallets/remove-wallet-member.ts";
import { UpdateWallet } from "../app/application/wallets/update-wallet.ts";
import { UpdateWalletMemberRole } from "../app/application/wallets/update-wallet-member-role.ts";
import type { Transaction } from "../app/domain/entities/transaction.ts";
import { AppError } from "../app/domain/errors.ts";
import { InMemoryBudgetRepository } from "./helpers/in-memory-budget.repository.ts";
import { InMemoryCategoryRepository } from "./helpers/in-memory-category.repository.ts";
import { InMemoryTransactionRepository } from "./helpers/in-memory-transaction.repository.ts";
import { InMemoryWalletMemberRepository } from "./helpers/in-memory-wallet-member.repository.ts";
import { InMemoryWalletRepository } from "./helpers/in-memory-wallet.repository.ts";

const { describe, test } = await import("node:test");

const makeTransaction = (overrides: Partial<Transaction> = {}): Transaction => ({
  id: 1,
  created_at: "2026-01-15T10:00:00.000Z",
  amount: 100,
  notes: "",
  categories: { name: "Makan", type: "expenses" },
  category_id: 2,
  category_type: "expenses",
  wallet_id: "w1",
  ...overrides,
});

const makeWallet = (id: string, amount: number) => ({
  id,
  name: `Wallet ${id}`,
  amount,
  created_at: "2026-01-01T00:00:00.000Z",
});

describe("transaction use cases", () => {
  test("ListTransactions sorts newest first", async () => {
    const repository = new InMemoryTransactionRepository([
      makeTransaction({ id: 1, created_at: "2026-01-10T10:00:00.000Z" }),
      makeTransaction({ id: 2, created_at: "2026-01-20T10:00:00.000Z" }),
    ]);
    const listTransactions = new ListTransactions(repository);

    const transactions = await listTransactions.execute({
      userId: "user-1",
      categoryTypeFilter: "all",
    });

    assert.deepStrictEqual(
      transactions.map((tx) => tx.id),
      [2, 1],
    );
  });

  test("AddTransaction delegates payload and returns repository result", async () => {
    const repository = new InMemoryTransactionRepository();
    const addTransaction = new AddTransaction(repository);

    const result = await addTransaction.execute({
      userId: "user-1",
      walletId: "w1",
      categoryId: 2,
      amount: 150,
      notes: "Makan siang",
    });

    assert.strictEqual(result, "transaction-new");
    assert.deepStrictEqual(repository.lastInsertInput, {
      userId: "user-1",
      walletId: "w1",
      categoryId: 2,
      amount: 150,
      notes: "Makan siang",
    });
  });

  test("GetTransactionsByPeriod returns transactions within period", async () => {
    const repository = new InMemoryTransactionRepository([
      makeTransaction({ id: 1, created_at: "2026-01-15T10:00:00.000Z" }),
      makeTransaction({ id: 2, created_at: "2026-02-15T10:00:00.000Z" }),
    ]);
    const useCase = new GetTransactionsByPeriod(repository);

    const result = await useCase.execute({
      period: { start: new Date("2026-01-01"), end: new Date("2026-01-31T23:59:59.999Z") },
    });

    assert.deepStrictEqual(
      result.map((tx) => tx.id),
      [1],
    );
  });

  test("DeleteTransaction refunds wallet for expense and reverses income", async () => {
    const walletRepository = new InMemoryWalletRepository([makeWallet("w1", 1000)]);
    const categoryRepository = new InMemoryCategoryRepository();

    const expenseRepo = new InMemoryTransactionRepository(
      [makeTransaction({ id: 1, amount: 250, wallet_id: "w1", category_id: 2 })],
      { walletRepository, categoryRepository },
    );
    const deleteExpense = new DeleteTransaction(expenseRepo);
    await deleteExpense.execute({ id: "1" });

    assert.strictEqual(expenseRepo.items.length, 0);
    assert.strictEqual(walletRepository.wallets[0].amount, 1250);

    const incomeRepo = new InMemoryTransactionRepository(
      [makeTransaction({ id: 2, amount: 500, wallet_id: "w1", category_id: 1 })],
      { walletRepository, categoryRepository },
    );
    const deleteIncome = new DeleteTransaction(incomeRepo);
    await deleteIncome.execute({ id: "2" });

    assert.strictEqual(walletRepository.wallets[0].amount, 750);
  });

  test("DeleteTransaction rejects missing transaction", async () => {
    const deleteTransaction = new DeleteTransaction(new InMemoryTransactionRepository());

    await assert.rejects(() => deleteTransaction.execute({ id: "missing" }), /Not found/);
  });

  test("UpdateTransactionWallet moves expense balance between wallets", async () => {
    const walletRepository = new InMemoryWalletRepository([
      makeWallet("w1", 1000),
      makeWallet("w2", 400),
    ]);
    const categoryRepository = new InMemoryCategoryRepository();
    const transactionRepository = new InMemoryTransactionRepository(
      [makeTransaction({ id: 1, amount: 250, wallet_id: "w1", category_id: 2 })],
      { walletRepository, categoryRepository },
    );
    const useCase = new UpdateTransactionWallet(transactionRepository);

    const result = await useCase.execute({ id: "1", newWalletId: "w2" });

    assert.strictEqual(result.changed, true);
    assert.strictEqual(walletRepository.wallets.find((w) => w.id === "w1")?.amount, 1250);
    assert.strictEqual(walletRepository.wallets.find((w) => w.id === "w2")?.amount, 150);
    assert.strictEqual(transactionRepository.items[0].wallet_id, "w2");
  });

  test("UpdateTransactionWallet moves income balance between wallets", async () => {
    const walletRepository = new InMemoryWalletRepository([
      makeWallet("w1", 1000),
      makeWallet("w2", 400),
    ]);
    const categoryRepository = new InMemoryCategoryRepository();
    const transactionRepository = new InMemoryTransactionRepository(
      [makeTransaction({ id: 1, amount: 250, wallet_id: "w1", category_id: 1 })],
      { walletRepository, categoryRepository },
    );
    const useCase = new UpdateTransactionWallet(transactionRepository);

    await useCase.execute({ id: "1", newWalletId: "w2" });

    assert.strictEqual(walletRepository.wallets.find((w) => w.id === "w1")?.amount, 750);
    assert.strictEqual(walletRepository.wallets.find((w) => w.id === "w2")?.amount, 650);
  });

  test("UpdateTransactionWallet no-ops when wallet is unchanged", async () => {
    const walletRepository = new InMemoryWalletRepository([makeWallet("w1", 1000)]);
    const transactionRepository = new InMemoryTransactionRepository(
      [makeTransaction({ id: 1, amount: 250, wallet_id: "w1" })],
      { walletRepository },
    );
    const useCase = new UpdateTransactionWallet(transactionRepository);

    const result = await useCase.execute({ id: "1", newWalletId: "w1" });

    assert.deepStrictEqual(result, {
      changed: false,
      message: "Wallet sama, tidak ada perubahan",
    });
    assert.strictEqual(walletRepository.wallets[0].amount, 1000);
  });

  test("UpdateTransactionWallet rejects missing transaction", async () => {
    const useCase = new UpdateTransactionWallet(new InMemoryTransactionRepository());

    await assert.rejects(
      () => useCase.execute({ id: "missing", newWalletId: "w1" }),
      /Transaksi tidak ditemukan/,
    );
  });
});

describe("wallet use cases", () => {
  test("CreateWallet and UpdateWallet delegate to repository", async () => {
    const repository = new InMemoryWalletRepository();
    const createWallet = new CreateWallet(repository);
    const updateWallet = new UpdateWallet(repository);

    const created = await createWallet.execute({ name: "Dompet", amount: 100 });
    assert.strictEqual(created?.[0].name, "Dompet");

    const updated = await updateWallet.execute({
      id: created![0].id,
      name: "Dompet Baru",
      amount: 250,
    });
    assert.strictEqual(updated?.[0].name, "Dompet Baru");
    assert.strictEqual(updated?.[0].amount, 250);
  });

  test("AddWalletMember normalizes email and stores member", async () => {
    const repository = new InMemoryWalletMemberRepository();
    repository.usersByEmail["budi@example.com"] = { id: "user-2" };
    const addMember = new AddWalletMember(repository);

    const member = await addMember.execute({
      walletId: "w1",
      email: "  Budi@Example.COM ",
      role: "editor",
    });

    assert.strictEqual(repository.lastSearchedEmail, "budi@example.com");
    assert.strictEqual(member.wallet_id, "w1");
    assert.strictEqual(member.user_id, "user-2");
    assert.strictEqual(member.role, "editor");
  });

  test("AddWalletMember throws NOT_FOUND when email is unknown", async () => {
    const addMember = new AddWalletMember(new InMemoryWalletMemberRepository());

    await assert.rejects(
      () => addMember.execute({ walletId: "w1", email: "tidak@ada.com", role: "viewer" }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.strictEqual(err.code, "NOT_FOUND");
        assert.strictEqual(err.message, "Email tidak ditemukan");
        return true;
      },
    );
  });

  test("UpdateWalletMemberRole and RemoveWalletMember update member list", async () => {
    const repository = new InMemoryWalletMemberRepository();
    const addMember = new AddWalletMember(repository);
    repository.usersByEmail["budi@example.com"] = { id: "user-2" };
    const updateRole = new UpdateWalletMemberRole(repository);
    const removeMember = new RemoveWalletMember(repository);

    const member = await addMember.execute({
      walletId: "w1",
      email: "budi@example.com",
      role: "viewer",
    });

    const updated = await updateRole.execute({ memberId: member.id, role: "editor" });
    assert.strictEqual(updated.role, "editor");

    await removeMember.execute({ memberId: member.id });
    assert.strictEqual(await repository.listMembers("w1").then((items) => items.length), 0);
  });
});

describe("budget use cases", () => {
  test("ListBudgets only returns budgets of the given user", async () => {
    const repository = new InMemoryBudgetRepository([
      {
        id: "b1",
        user_id: "user-1",
        amount: 1000,
        monthly_start: "1",
        created_at: "2026-01-01T00:00:00.000Z",
      },
      {
        id: "b2",
        user_id: "user-2",
        amount: 2000,
        monthly_start: "5",
        created_at: "2026-01-01T00:00:00.000Z",
      },
    ]);
    const listBudgets = new ListBudgets(repository);

    const budgets = await listBudgets.execute({ userId: "user-1" });

    assert.strictEqual(budgets.length, 1);
    assert.strictEqual(budgets[0].id, "b1");
  });

  test("CreateBudget and UpdateBudget persist budget changes", async () => {
    const repository = new InMemoryBudgetRepository();
    const createBudget = new CreateBudget(repository);
    const updateBudget = new UpdateBudget(repository);

    await createBudget.execute({
      user_id: "user-1",
      amount: 1500,
      monthly_start: "1",
    });

    const updated = await updateBudget.execute({
      userId: "user-1",
      payload: { reset_date: "10", amount: 2500 },
    });

    assert.strictEqual(updated?.[0].amount, 2500);
    assert.strictEqual(updated?.[0].monthly_start, "10");
  });
});
