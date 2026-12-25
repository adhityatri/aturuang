export interface RealtimeSubscription {
  readonly id?: string;
}

export interface WalletRealtime {
  subscribe(input: {
    userId: string;
    onChange: () => void;
  }): RealtimeSubscription;
  unsubscribe(subscription: RealtimeSubscription): void;
}
