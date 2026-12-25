import { AddTransaction } from "~/application/transactions/add-transaction";
import { DeleteTransaction } from "~/application/transactions/delete-transaction";
import { GetCategorySummary } from "~/application/transactions/get-category-summary";
import { GetMonthlyTransactionSums } from "~/application/transactions/get-monthly-sums";
import { GetTransactionDetail } from "~/application/transactions/get-transaction-detail";
import { GetTransactionsByPeriod } from "~/application/transactions/get-transactions-by-period";
import { GetTransactionsByWallet } from "~/application/transactions/get-transactions-by-wallet";
import { ListTransactions } from "~/application/transactions/list-transactions";
import { UpdateTransactionWallet } from "~/application/transactions/update-transaction-wallet";
import { SupabaseTransactionRepository } from "~/infrastructure/remote/supabase/supabase-transaction.repository";

/**
 * Composition root untuk modul transaksi.
 * Store hanya menerima use case, tidak tahu Supabase.
 */
export const useTransactionsUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();

  const transactionRepository = new SupabaseTransactionRepository(client);

  return {
    user,
    listTransactions: new ListTransactions(transactionRepository),
    getCategorySummary: new GetCategorySummary(transactionRepository),
    getMonthlyTransactionSums: new GetMonthlyTransactionSums(transactionRepository),
    getTransactionsByPeriod: new GetTransactionsByPeriod(transactionRepository),
    addTransaction: new AddTransaction(transactionRepository),
    deleteTransaction: new DeleteTransaction(transactionRepository),
    updateTransactionWallet: new UpdateTransactionWallet(transactionRepository),
    getTransactionDetail: new GetTransactionDetail(transactionRepository),
    getTransactionsByWallet: new GetTransactionsByWallet(transactionRepository),
  };
};
