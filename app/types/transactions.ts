// Kompatibilitas sementara: nama tipe lama dipertahankan untuk UI yang sudah ada.
// Sumber kanonik ada di domain/entities.
import type {
  AiReceiptItem,
  AiReceiptResponse,
  AiTransaction,
  GroupedTransaction,
  MonthlyTransactionSum,
  Transaction,
} from "../domain/entities/transaction.ts";

export type iTransaction = Transaction;
export type iGroupedTransaction = GroupedTransaction;
export type iSumTransactionByMonth = MonthlyTransactionSum;
export type aiReceiptItem = AiReceiptItem;
export type aiTransaction = AiTransaction;
export type aiReceiptResponse = AiReceiptResponse;
