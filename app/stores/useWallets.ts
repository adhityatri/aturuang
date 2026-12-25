import type {
  CreateWalletInput,
  Wallet,
  WalletMember,
  WalletMemberRole,
} from "~/domain/entities/wallet";
import type { RealtimeSubscription } from "~/domain/ports/wallet-realtime";

const useWallets = defineStore("wallets-store", () => {
  const {
    user,
    listWallets,
    getWallet,
    createWallet,
    updateWallet: updateWalletUseCase,
    walletRealtime,
    listWalletMembers,
    addWalletMember,
    updateWalletMemberRole,
    removeWalletMember,
  } = useWalletUseCases();

  const wallets = ref<Wallet[]>([]);
  const isFetching = ref<boolean>(false);

  let realtimeChannel: RealtimeSubscription | null = null;

  const lastFetched = ref<number>(0);
  const CACHE_TTL = 45 * 1000; // 45 seconds
  const isCacheFresh = () => Date.now() - lastFetched.value < CACHE_TTL;

  const getWallets = async (force: boolean = false) => {
    if (!force && isCacheFresh() && wallets.value.length > 0) {
      return wallets.value;
    }

    if (!user.value?.id || isFetching.value) {
      return wallets.value;
    }

    isFetching.value = true;
    try {
      wallets.value = await listWallets.execute({ userId: user.value.id });
      lastFetched.value = Date.now();
      return wallets.value || [];
    } catch (err) {
      console.error("Error Fetching Wallets : ", err);
      return wallets.value;
    } finally {
      isFetching.value = false;
    }
  };

  const setupRealtime = () => {
    if (!user.value?.id || realtimeChannel) return;

    realtimeChannel = walletRealtime.subscribe({
      userId: user.value.id,
      onChange: () => {
        lastFetched.value = 0;
        getWallets(true).catch(() => {});
      },
    });

    return realtimeChannel;
  };

  // cleanup realtime
  const teardownRealtime = () => {
    if (realtimeChannel) {
      walletRealtime.unsubscribe(realtimeChannel);
      realtimeChannel = null;
    }
  };

  const detailWallet = ref<Wallet>();
  const getWalletById = async (id: string) => {
    try {
      const data = await getWallet.execute({ id });
      return (detailWallet.value = data || ([] as unknown as Wallet));
    } catch (error) {
      return error;
    }
  };

  const updateWallet = async (input: { id: string; name: string; amount: number }) => {
    try {
      const data = await updateWalletUseCase.execute(input);
      detailWallet.value = data ? data[0] : undefined;
      return { data, error: null };
    } catch (err) {
      return err;
    }
  };

  const insert = async ({ name, amount }: CreateWalletInput) => {
    try {
      const data = await createWallet.execute({ name, amount });

      lastFetched.value = 0;
      await getWallets(true);
      return { data, error: null };
    } catch (err) {
      return err;
    }
  };

  const isEditOpen = shallowRef<boolean>(false);
  const isMemberOpen = shallowRef<boolean>(false);

  const members = ref<WalletMember[]>([]);
  const isMemberLoading = ref<boolean>(false);

  const getMembers = async (walletId: string) => {
    isMemberLoading.value = true;
    try {
      members.value = await listWalletMembers.execute({ walletId });
      return { data: members.value, error: null };
    } catch (error) {
      return { data: null, error };
    } finally {
      isMemberLoading.value = false;
    }
  };

  const addMember = async (walletId: string, email: string, role: WalletMemberRole) => {
    try {
      const data = await addWalletMember.execute({ walletId, email, role });
      await getMembers(walletId);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const updateMemberRole = async (memberId: string, walletId: string, role: WalletMemberRole) => {
    try {
      const data = await updateWalletMemberRole.execute({ memberId, role });
      await getMembers(walletId);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const removeMember = async (memberId: string, walletId: string) => {
    try {
      await removeWalletMember.execute({ memberId });
      await getMembers(walletId);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  // lifeCycle hooks
  const initialize = async () => {
    await getWallets(true);
    setupRealtime();
  };

  return {
    wallets,
    detailWallet,
    isEditOpen,
    isMemberOpen,
    members,
    isMemberLoading,
    getWallets,
    updateWallet,
    insert,
    getWalletById,
    getMembers,
    addMember,
    updateMemberRole,
    removeMember,
    initialize,
    isFetching,
    lastFetched,
    setupRealtime,
    teardownRealtime,
  };
});

export { useWallets };
