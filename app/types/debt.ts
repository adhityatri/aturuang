// Kompatibilitas sementara: nama tipe lama dipertahankan untuk UI yang sudah ada.
// Sumber kanonik ada di domain/entities dan domain/rules.
import type {
  Debt,
  DebtCreate,
  DebtPayment,
  DebtPaymentCreate,
  DebtUpdate,
} from "../domain/entities/debt.ts";

export type {
  DebtStatus as debtStatus,
  DebtType as debtType,
} from "../domain/entities/debt.ts";
export {
  debtStatusLabel,
  debtTypeLabel,
} from "../domain/rules/debt.ts";

export type iDebt = Debt;
export type iDebtCreate = DebtCreate;
export type iDebtUpdate = DebtUpdate;
export type iDebtPayment = DebtPayment;
export type iDebtPaymentCreate = DebtPaymentCreate;
