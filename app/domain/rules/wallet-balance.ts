/** Selisih saldo dompet saat transaksi dihapus. */
export const getWalletBalanceDeltaOnDelete = (
  categoryType: string | null | undefined,
  amount: number,
): number => (categoryType === "expenses" ? amount : -amount);

/** Selisih saldo dompet asal & tujuan saat transaksi dipindahkan dompetnya. */
export const getWalletBalanceDeltasOnMove = (
  categoryType: string | null | undefined,
  amount: number,
): { fromWalletDelta: number; toWalletDelta: number } => {
  const isExpense = categoryType === "expenses";
  return {
    fromWalletDelta: isExpense ? amount : -amount,
    toWalletDelta: isExpense ? -amount : amount,
  };
};
