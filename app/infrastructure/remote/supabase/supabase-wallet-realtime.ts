import type { RealtimeSubscription, WalletRealtime } from "~/domain/ports/wallet-realtime";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;
type RealtimeChannelLike = ReturnType<SupabaseClientLike["channel"]>;

export class SupabaseWalletRealtime implements WalletRealtime {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  subscribe(input: { userId: string; onChange: () => void }): RealtimeSubscription {
    const channel = this.client
      .channel("wallet-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "wallets",
          filter: `created_by=eq.${input.userId}`,
        },
        () => input.onChange(),
      )
      .subscribe();

    return channel as unknown as RealtimeSubscription;
  }

  unsubscribe(subscription: RealtimeSubscription): void {
    this.client.removeChannel(subscription as unknown as RealtimeChannelLike);
  }
}
