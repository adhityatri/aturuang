import { AddWalletMember } from "~/application/wallets/add-wallet-member";
import { CreateWallet } from "~/application/wallets/create-wallet";
import { GetWallet } from "~/application/wallets/get-wallet";
import { ListWalletMembers } from "~/application/wallets/list-wallet-members";
import { ListWallets } from "~/application/wallets/list-wallets";
import { RemoveWalletMember } from "~/application/wallets/remove-wallet-member";
import { UpdateWallet } from "~/application/wallets/update-wallet";
import { UpdateWalletMemberRole } from "~/application/wallets/update-wallet-member-role";
import { SupabaseWalletMemberRepository } from "~/infrastructure/remote/supabase/supabase-wallet-member.repository";
import { SupabaseWalletRealtime } from "~/infrastructure/remote/supabase/supabase-wallet-realtime";
import { SupabaseWalletRepository } from "~/infrastructure/remote/supabase/supabase-wallet.repository";

/**
 * Composition root untuk modul dompet (wallets).
 * Store hanya menerima use case, tidak tahu Supabase.
 */
export const useWalletUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();

  const walletRepository = new SupabaseWalletRepository(client);
  const memberRepository = new SupabaseWalletMemberRepository(client);

  return {
    user,
    listWallets: new ListWallets(walletRepository),
    getWallet: new GetWallet(walletRepository),
    createWallet: new CreateWallet(walletRepository),
    updateWallet: new UpdateWallet(walletRepository),
    walletRealtime: new SupabaseWalletRealtime(client),
    listWalletMembers: new ListWalletMembers(memberRepository),
    addWalletMember: new AddWalletMember(memberRepository),
    updateWalletMemberRole: new UpdateWalletMemberRole(memberRepository),
    removeWalletMember: new RemoveWalletMember(memberRepository),
  };
};
