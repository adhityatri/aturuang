import type {
  CreateWishlistInput,
  UpdateWishlistInput,
  Wishlist,
  WishlistContribution,
  WishlistMember,
} from "~/domain/entities/wishlist";
import { AppError } from "~/domain/errors";

type WishlistStoreError = {
  message: string;
  code?: string;
};

const toWishlistError = (err: unknown) => err as WishlistStoreError;

export const useWishlist = defineStore("wishlist-store", () => {
  const {
    user,
    listWishlists,
    getWishlist,
    addWishlist: addWishlistUseCase,
    updateWishlist: updateWishlistUseCase,
    listContributions,
    addContribution: addContributionUseCase,
    updateContribution: updateContributionUseCase,
    deleteContribution: deleteContributionUseCase,
    listWishlistMembers,
    addWishlistMember: addWishlistMemberUseCase,
    removeWishlistMember: removeWishlistMemberUseCase,
  } = useWishlistUseCases();

  const wishlists = ref<Wishlist[]>([]);
  const detailWishlist = ref<Wishlist | null>(null);
  const contributions = ref<WishlistContribution[]>([]);
  const wishlistMembers = ref<WishlistMember[]>([]);

  const getWishlistMembers = async (wishlistId: string) => {
    try {
      wishlistMembers.value = await listWishlistMembers.execute({ wishlistId });
      return wishlistMembers.value;
    } catch (err) {
      console.error("Error fetching members:", err);
      return [];
    }
  };

  const addWishlistMember = async (wishlistId: string, email: string) => {
    try {
      await addWishlistMemberUseCase.execute({ wishlistId, email });
      await getWishlistMembers(wishlistId);
      return { error: null };
    } catch (err) {
      if (err instanceof AppError) {
        return { error: { message: err.message } };
      }
      return { error: toWishlistError(err) };
    }
  };

  const removeWishlistMember = async (memberId: string, wishlistId: string) => {
    try {
      await removeWishlistMemberUseCase.execute({ memberId });
      await getWishlistMembers(wishlistId);
      return { error: null };
    } catch (err) {
      return { error: toWishlistError(err) };
    }
  };

  const getWishlists = async () => {
    const userId = user.value?.id;
    if (!userId) return [];

    try {
      wishlists.value = await listWishlists.execute({ userId });
      return wishlists.value;
    } catch (err) {
      console.error("Error Fetching Wishlists : ", err);
      return [];
    }
  };

  const addWishlist = async ({
    name,
    target_amount,
    wallet_id,
    notes,
  }: CreateWishlistInput) => {
    const userId = user.value?.id;
    if (!userId) return { error: { message: "User not found" } };

    try {
      const data = await addWishlistUseCase.execute({
        userId,
        wishlist: { name, target_amount, wallet_id, notes },
      });
      await getWishlists();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: toWishlistError(err) };
    }
  };

  const getWishlistById = async (id: string) => {
    try {
      detailWishlist.value = await getWishlist.execute({ id });
      return detailWishlist.value;
    } catch {
      return null;
    }
  };

  const getContributions = async (wishlistId: string) => {
    try {
      contributions.value = await listContributions.execute({ wishlistId });
      return contributions.value;
    } catch (err) {
      console.error("Error fetching contributions:", err);
      return [];
    }
  };

  const updateWishlist = async (
    id: string,
    payload: UpdateWishlistInput,
  ) => {
    try {
      const data = await updateWishlistUseCase.execute({
        id,
        changes: payload,
      });
      detailWishlist.value = data;
      await getWishlists();
      return { data, error: null };
    } catch (err) {
      return { data: null, error: toWishlistError(err) };
    }
  };

  const addContribution = async (
    wishlistId: string,
    amount: number,
    note?: string,
  ) => {
    const userId = user.value?.id;
    if (!userId) return { error: { message: "User not found" } };

    try {
      await addContributionUseCase.execute({
        wishlistId,
        userId,
        amount,
        note,
      });

      await Promise.all([
        getWishlistById(wishlistId),
        getContributions(wishlistId),
        getWishlists(),
      ]);
      return { error: null };
    } catch (err) {
      return { error: toWishlistError(err) };
    }
  };

  const deleteContribution = async (
    contributionId: string,
    wishlistId: string,
    amount: number,
  ) => {
    void amount;
    const userId = user.value?.id;
    if (!userId) return { error: { message: "User not found" } };

    try {
      await deleteContributionUseCase.execute({ contributionId });

      await Promise.all([
        getWishlistById(wishlistId),
        getContributions(wishlistId),
        getWishlists(),
      ]);
      return { error: null };
    } catch (err) {
      return { error: toWishlistError(err) };
    }
  };

  const updateContribution = async (
    contributionId: string,
    wishlistId: string,
    newAmount: number,
  ) => {
    const userId = user.value?.id;
    if (!userId) return { error: { message: "User not found" } };

    try {
      await updateContributionUseCase.execute({
        contributionId,
        amount: newAmount,
      });

      await Promise.all([
        getWishlistById(wishlistId),
        getContributions(wishlistId),
        getWishlists(),
      ]);
      return { error: null };
    } catch (err) {
      return { error: toWishlistError(err) };
    }
  };

  return {
    wishlists,
    detailWishlist,
    contributions,
    wishlistMembers,
    getWishlists,
    getWishlistById,
    getContributions,
    getWishlistMembers,
    addWishlist,
    updateWishlist,
    addContribution,
    deleteContribution,
    updateContribution,
    addWishlistMember,
    removeWishlistMember,
  };
});
