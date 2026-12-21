<script setup lang="ts">
const props = defineProps<{
    modelValue: boolean;
    detail: any;
    userWallets: any[];
    isChangingWallet: boolean;
    selectedWalletId: string | null;
}>();

const emit = defineEmits<{
    (e: "update:modelValue", val: boolean): void;
    (e: "change-wallet", id: string): void;
}>();

const pendingWalletId = ref<string | null>(props.detail?.wallet_id ?? null);

watch(
    () => props.modelValue,
    (open) => {
        if (open) pendingWalletId.value = props.detail?.wallet_id ?? null;
    },
);

const currentWallet = computed(
    () => props.userWallets.find((w) => w.id === props.detail?.wallet_id) ?? null,
);
const otherWallets = computed(() =>
    props.userWallets.filter((w) => w.id !== props.detail?.wallet_id),
);

const canSave = computed(
    () =>
        !!pendingWalletId.value &&
        pendingWalletId.value !== props.detail?.wallet_id &&
        !props.isChangingWallet,
);

function save() {
    if (!canSave.value || !pendingWalletId.value) return;
    emit("change-wallet", pendingWalletId.value);
}
</script>

<template>
    <USlideover
        :open="modelValue"
        title="Ubah Kantong"
        side="bottom"
        :ui="{ content: 'main-bg rounded-t-4xl corner-squircle' }"
        @update:open="emit('update:modelValue', $event)"
    >
        <template #header>
            <div class="flex flex-1 items-start justify-between mt-2">
                <div>
                    <h1 class="text-xl text-dark">Pilih Kantong</h1>
                    <p class="text-sm text-dark/70">Saldo akan disesuaikan otomatis.</p>
                </div>
                <UButton
                    icon="lucide:x"
                    color="neutral"
                    variant="ghost"
                    @click="emit('update:modelValue', false)"
                />
            </div>
        </template>
        <template #body>
            <div class="space-y-3">
                <div
                    v-if="currentWallet"
                    class="bg-white px-4 py-6 relative overflow-hidden rounded-4xl corner-squircle shadow-xl shadow-base-color"
                >
                    <div class="flex items-center gap-3">
                        <div
                            class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-dark/10 text-dark"
                        >
                            <UIcon name="solar:wallet-2-bold" class="text-xl" />
                        </div>
                        <div class="text-left">
                            <p class="font-black text-dark">{{ currentWallet.name }}</p>
                            <p class="text-xs text-neutral-500">
                                Saldo: {{ useFormatPriceIntl(currentWallet.amount || 0) }}
                            </p>
                        </div>
                    </div>
                    <UBadge class="absolute top-2 right-2 rounded-full" color="neutral">
                        Saat ini
                    </UBadge>
                </div>

                <div class="grid grid-cols-2 gap-2 pt-6">
                    <button
                        v-for="wallet in otherWallets"
                        :key="wallet.id"
                        type="button"
                        :disabled="isChangingWallet"
                        class="w-full flex items-center justify-between p-4 rounded-2xl corner-squircle bg-white ring-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
                        :class="
                            pendingWalletId === wallet.id ? 'ring-accent-green' : 'ring-neutral-200'
                        "
                        @click="pendingWalletId = wallet.id"
                    >
                        <div class="gap-3 text-left">
                            <p class="text-sm font-black text-dark">{{ wallet.name }}</p>
                            <p class="text-neutral-500">
                                {{ useFormatPriceIntl(wallet.amount || 0) }}
                            </p>
                        </div>
                    </button>
                </div>
            </div>
            <div class="mt-6">
                <UButton
                    block
                    :loading="isChangingWallet"
                    :disabled="!canSave"
                    class="rounded-4xl corner-squircle bg-accent-green disabled:bg-accent-green/40 text-dark font-black capitalize disabled:opacity-50 h-15 active:bg-accent-green/70 active:translate-y-0.5 active:translate-0.5 active:shadow-none transition-all"
                    @click="save"
                >
                    Simpan
                </UButton>
            </div>
        </template>
    </USlideover>
</template>
