/**
 * ID kategori sistem untuk pemindahan dana antar dompet.
 * Kategori ini tidak boleh muncul di daftar kategori pengguna dan tidak dihitung
 * sebagai pemasukan/pengeluaran.
 */
export const TRANSFER_CATEGORY_IDS = [23, 24] as const;

export const isTransferCategory = (
  categoryId: number | string | null | undefined,
): boolean => {
  if (categoryId === null || categoryId === undefined) return false;

  const numericId = Number(categoryId);
  if (Number.isNaN(numericId)) return false;

  return (TRANSFER_CATEGORY_IDS as readonly number[]).includes(numericId);
};
