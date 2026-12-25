import { AddContribution } from "~/application/wishlists/add-contribution";
import { AddWishlistMember } from "~/application/wishlists/add-wishlist-member";
import { AddWishlist } from "~/application/wishlists/add-wishlist";
import { DeleteContribution } from "~/application/wishlists/delete-contribution";
import { GetWishlist } from "~/application/wishlists/get-wishlist";
import { ListContributions } from "~/application/wishlists/list-contributions";
import { ListWishlistMembers } from "~/application/wishlists/list-wishlist-members";
import { ListWishlists } from "~/application/wishlists/list-wishlists";
import { RemoveWishlistMember } from "~/application/wishlists/remove-wishlist-member";
import { UpdateContribution } from "~/application/wishlists/update-contribution";
import { UpdateWishlist } from "~/application/wishlists/update-wishlist";
import { SupabaseWishlistContributionRepository } from "~/infrastructure/remote/supabase/supabase-wishlist-contribution.repository";
import { SupabaseWishlistMemberRepository } from "~/infrastructure/remote/supabase/supabase-wishlist-member.repository";
import { SupabaseWishlistRepository } from "~/infrastructure/remote/supabase/supabase-wishlist.repository";

/**
 * Composition root untuk modul wishlist/impian.
 * Store hanya menerima use case, tidak tahu Supabase.
 */
export const useWishlistUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();

  const wishlistRepository = new SupabaseWishlistRepository(client);
  const memberRepository = new SupabaseWishlistMemberRepository(client);
  const contributionRepository = new SupabaseWishlistContributionRepository(client);

  return {
    user,
    listWishlists: new ListWishlists(wishlistRepository),
    getWishlist: new GetWishlist(wishlistRepository),
    addWishlist: new AddWishlist(wishlistRepository),
    updateWishlist: new UpdateWishlist(wishlistRepository),
    listContributions: new ListContributions(contributionRepository),
    addContribution: new AddContribution(contributionRepository),
    updateContribution: new UpdateContribution(contributionRepository),
    deleteContribution: new DeleteContribution(contributionRepository),
    listWishlistMembers: new ListWishlistMembers(memberRepository),
    addWishlistMember: new AddWishlistMember(memberRepository),
    removeWishlistMember: new RemoveWishlistMember(memberRepository),
  };
};
