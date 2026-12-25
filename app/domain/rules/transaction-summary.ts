import type {
  Transaction,
  TransactionPeriod,
} from "../entities/transaction.ts";
import { isTransferCategory } from "./transfer.ts";

export interface TransactionTotal {
  transactions: Transaction[];
  total: number;
}

export interface BaseTransactionSummary {
  income: TransactionTotal;
  expenses: TransactionTotal;
  balance: number;
}

export interface MonthlyTransactionSummary {
  filteredData: Transaction[];
  totalExpenses: number;
  totalIncomes: number;
}

export const filterTransactionsByType = (
  transactions: Transaction[],
  type: string,
): Transaction[] => transactions.filter((transaction) => transaction?.category_type === type);

export const summarizeTransactions = (transactions: Transaction[]): BaseTransactionSummary => {
  const incomeTransactions = filterTransactionsByType(transactions, "income");
  const expenseTransactions = filterTransactionsByType(transactions, "expenses");

  const incomeTotal = incomeTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);
  const expensesTotal = expenseTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);

  return {
    income: { transactions: incomeTransactions, total: incomeTotal },
    expenses: { transactions: expenseTransactions, total: expensesTotal },
    balance: incomeTotal - expensesTotal,
  };
};

/** Transaksi non-transfer yang jatuh dalam periode dan tanggalnya valid. */
export const filterTransactionsInPeriod = (
  transactions: Transaction[],
  period: TransactionPeriod,
): Transaction[] =>
  transactions.filter((transaction) => {
    const date = new Date(transaction.created_at);
    if (Number.isNaN(date.getTime())) return false;

    return (
      date >= period.start && date <= period.end && !isTransferCategory(transaction.category_id)
    );
  });

export const summarizeMonthlyTransactions = (
  transactions: Transaction[],
  period: TransactionPeriod,
): MonthlyTransactionSummary => {
  const filteredData = filterTransactionsInPeriod(transactions, period);

  return filteredData.reduce<MonthlyTransactionSummary>(
    (acc, transaction) => {
      const amount = Number(transaction.amount) || 0;
      if (transaction.category_type === "expenses") acc.totalExpenses += amount;
      else if (transaction.category_type === "income") acc.totalIncomes += amount;
      return acc;
    },
    { filteredData, totalExpenses: 0, totalIncomes: 0 },
  );
};

export const sumTransactionExpenses = (transactions: Transaction[]): number =>
  transactions
    .filter((transaction) => transaction.category_type === "expenses")
    .reduce((sum, transaction) => sum + (Number(transaction.amount) || 0), 0);
