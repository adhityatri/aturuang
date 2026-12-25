// Kompatibilitas sementara: nama tipe lama dipertahankan untuk UI yang sudah ada.
// Sumber kanonik ada di domain/entities.
import type { Wallet, WalletMember } from "../domain/entities/wallet.ts";

export type { WalletMemberRole } from "../domain/entities/wallet.ts";

export type iWallets = Wallet;
export type iWalletMember = WalletMember;
