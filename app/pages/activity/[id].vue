<template>
    <div class="relative flex min-h-dvh flex-1 flex-col overflow-hidden main-bg">
        <!-- Background -->

        <div class="relative z-1">
            <app-nav-title title="Rincian Transaksi" @close="$router.back()" />

            <main class="px-4 pb-8 pt-4">
                <!-- Amount Summary -->
                <section
                    class="relative flex flex-col items-center corner-based shadow-xl shadow-base-color bg-accent-green py-8 px-6"
                >
                    <div class="relative z-1">
                        <div class="flex flex-col items-center justify-center">
                            <p class="text-lg tracking-wide text-dark">Total Transaksi</p>

                            <h1 class="text-4xl font-black leading-none text-dark">
                                {{ isExpense ? "-" : "+" }}
                                {{ useFormatPriceIntl(detail?.amount || 0) }}
                            </h1>

                            <div
                                class="mt-4 flex items-center gap-2 rounded-4xl corner-squircle px-3 py-2 text-[10px] bg-white-smooth/40 font-black uppercase"
                                :class="isExpense ? 'text-accent-red' : 'text-accent-blue'"
                            >
                                <UIcon :name="transactionIcon" class="text-lg" />
                                {{ detail?.category_name || "-" }}
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Detail Info -->
                <section
                    class="relative overflow-hidden mt-5 rounded-4xl shadow-xl shadow-base-color px-4 py-6"
                >
                    <div class="py-4 mb-4">
                        <h2 class="text-md font-black text-dark">Detail Transaksi</h2>
                    </div>

                    <div class="flex flex-col divide-y divide-dashed divide-neutral-300">
                        <div class="flex items-start gap-3 py-4 first:pt-0">
                            <div
                                class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-green text-dark"
                            >
                                <UIcon name="solar:hashtag-linear" class="text-xl" />
                            </div>

                            <div class="min-w-0 flex-1">
                                <p class="text-xs uppercase tracking-wider text-dark">
                                    ID Transaksi
                                </p>
                                <p class="mt-1 break-all text-sm font-black text-dark">
                                    {{ detail?.id || "-" }}
                                </p>
                            </div>
                        </div>

                        <div class="flex items-start gap-3 py-4">
                            <div
                                class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-green text-dark"
                            >
                                <UIcon name="solar:wallet-2-bold" class="text-xl" />
                            </div>

                            <div class="min-w-0 flex-1">
                                <p class="text-xs uppercase tracking-wider text-dark">Kantong</p>
                                <div class="flex items-center justify-between mt-1">
                                    <p class="text-sm font-black text-dark">
                                        {{ detail?.wallet_name || "-" }}
                                    </p>
                                    <UButton
                                        size="sm"
                                        variant="ghost"
                                        color="neutral"
                                        class="text-xs px-2 py-1"
                                        @click="openWalletChange = true"
                                    >
                                        <UIcon name="lucide:swap-horizontal" class="text-base" />
                                        Ubah
                                    </UButton>
                                </div>
                            </div>
                        </div>

                        <div class="flex items-start gap-3 py-4">
                            <div
                                class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-green text-dark"
                            >
                                <UIcon name="solar:calendar-linear" class="text-xl" />
                            </div>

                            <div class="min-w-0 flex-1">
                                <p class="text-xs uppercase tracking-wider text-dark">
                                    Tanggal Transaksi
                                </p>
                                <p class="mt-1 text-sm font-black text-dark">
                                    {{
                                        useDateFormat(detail?.created_at, "dddd, DD MMMM YYYY", {
                                            locales: "ID",
                                        })
                                    }}
                                </p>
                            </div>
                        </div>

                        <div class="flex items-start gap-3 py-4 last:pb-0">
                            <div
                                class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-green text-dark"
                            >
                                <UIcon name="solar:notes-linear" class="text-xl" />
                            </div>

                            <div class="min-w-0 flex-1">
                                <p class="text-xs uppercase tracking-wider text-dark">Keterangan</p>
                                <p class="mt-1 text-sm font-black leading-6 text-dark">
                                    {{ detail?.notes || "Tidak ada keterangan" }}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section class="mt-5 flex gap-3">
                    <UButton
                        block
                        size="lg"
                        class="flex-1 rounded-4xl corner-squircle shadow-xl shadow-base-color bg-accent-red/90 py-4 font-black uppercase text-white hover:bg-accent-red/90"
                        @click="isConfirmOpen = true"
                    >
                        Hapus
                    </UButton>
                </section>

                <!-- Wallet Change Slideover -->
                <USlideover
                    v-model:open="openWalletChange"
                    title="Ubah Kantong"
                    side="bottom"
                    :ui="{ content: 'main-bg rounded-t-4xl corner-squircle' }"
                >
                    <template #header>
                        <div class="flex flex-1 items-start justify-between mt-2">
                            <div>
                                <h1 class="text-xl text-dark">Pilih Kantong Baru</h1>
                                <p class="text-sm text-dark/70">
                                    Saldo kantong lama & baru akan disesuaikan otomatis.
                                </p>
                            </div>
                            <UButton
                                icon="lucide:x"
                                color="neutral"
                                variant="ghost"
                                @click="openWalletChange = false"
                            />
                        </div>
                    </template>
                    <template #body>
                        <div class="px-4 py-6 space-y-3">
                            <button
                                v-for="wallet in userWallets"
                                :key="wallet.id"
                                type="button"
                                :disabled="wallet.id === detail?.wallet_id || isChangingWallet"
                                class="w-full flex items-center justify-between p-4 rounded-2xl corner-squircle bg-white ring-1 ring-neutral-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
                                @click="changeWallet(wallet.id)"
                            >
                                <div class="flex items-center gap-3">
                                    <div
                                        class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent-green/10 text-accent-green"
                                    >
                                        <UIcon name="solar:wallet-2-bold" class="text-xl" />
                                    </div>
                                    <div>
                                        <p class="font-black text-dark">{{ wallet.name }}</p>
                                        <p class="text-xs text-neutral-500">
                                            Saldo: {{ useFormatPriceIntl(wallet.amount || 0) }}
                                        </p>
                                    </div>
                                </div>
                                <div
                                    v-if="wallet.id === detail?.wallet_id"
                                    class="text-xs font-medium text-accent-green"
                                >
                                    Saat ini
                                </div>
                                <UIcon
                                    v-else-if="isChangingWallet && selectedWalletId === wallet.id"
                                    name="lucide:loader"
                                    class="size-5 text-accent-green animate-spin"
                                />
                                <UIcon
                                    v-else
                                    name="lucide:chevron-right"
                                    class="size-5 text-neutral-400"
                                />
                            </button>
                        </div>
                    </template>
                </USlideover>

                <UModal v-model:open="isConfirmOpen">
                    <template #content>
                        <div class="bg-accent-green rounded-4xl p-6 flex flex-col gap-4">
                            <div class="flex items-center gap-3">
                                <div
                                    class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent-red/80 text-white"
                                >
                                    <UIcon
                                        name="solar:trash-bin-minimalistic-bold"
                                        class="text-2xl"
                                    />
                                </div>
                                <div>
                                    <h3 class="text-lg font-black uppercase text-dark">
                                        Hapus Transaksi?
                                    </h3>
                                    <p class="text-sm text-dark">
                                        Data yang dihapus tidak bisa dikembalikan.
                                    </p>
                                </div>
                            </div>

                            <div class="flex gap-3 mt-4">
                                <UButton
                                    block
                                    size="lg"
                                    class="flex-1 rounded-xl bg-white py-3 font-black uppercase text-dark ring-1 ring-dark hover:bg-neutral-100"
                                    @click="isConfirmOpen = false"
                                >
                                    Batal
                                </UButton>
                                <UButton
                                    block
                                    size="lg"
                                    :loading="isDeleting"
                                    class="flex-1 rounded-xl bg-accent-red py-3 font-black uppercase text-white hover:bg-accent-red/90"
                                    @click="handleRemove()"
                                >
                                    Hapus
                                </UButton>
                            </div>
                        </div>
                    </template>
                </UModal>
            </main>
        </div>
    </div>
</template>

<script setup lang="ts">
definePageMeta({ name: "transaction-detail", title: "Detail Transaksi" });

useHead({ bodyAttrs: { class: "" }, title: "Detail Transaksi" });

const route = useRoute();
const id = computed(() => route.params.id?.toString());

const transactionsStore = useTransactionsStore();
const walletsStore = useWallets();

await useAsyncData(
    `transactions-detail-${id.value}`,
    () => transactionsStore.getTransactionsWithCategoryById(id.value || ""),
    { lazy: true, server: false },
);

await walletsStore.getWallets();

const detail = computed(() => transactionsStore.transactionDetail);
const userWallets = computed(() => walletsStore.wallets);

const isExpense = computed(() => detail.value?.category_type === "expenses");

const transactionIcon = computed(() => {
    return isExpense.value ? "solar:arrow-left-down-linear" : "solar:arrow-right-up-linear";
});

const isConfirmOpen = ref(false);
const isDeleting = ref(false);
const openWalletChange = ref(false);
const isChangingWallet = ref(false);
const selectedWalletId = ref<string | null>(null);

const handleRemove = async () => {
    isDeleting.value = true;
    const result = await transactionsStore.deleteTransaction(id.value || "");
    isDeleting.value = false;
    isConfirmOpen.value = false;
    if (result?.success) {
        useToast().add({
            title: "Success",
            description: "Data berhasil dihapus",
            color: "success",
        });
        navigateTo({ name: "transactions-page", replace: true });
    } else {
        useToast().add({ title: "Error", description: result?.message, color: "error" });
    }
};

const changeWallet = async (newWalletId: string) => {
    if (!detail.value || isChangingWallet.value) return;

    isChangingWallet.value = true;
    selectedWalletId.value = newWalletId;

    const result = await transactionsStore.updateTransactionWallet(id.value || "", newWalletId);

    isChangingWallet.value = false;
    selectedWalletId.value = null;

    if (result?.success) {
        useToast().add({
            title: "Berhasil",
            description: "Kantong transaksi diperbarui",
            color: "success",
        });
        openWalletChange.value = false;
        await walletsStore.getWallets(true);
        await transactionsStore.getTransactionsWithCategoryById(id.value || "");
    } else {
        useToast().add({ title: "Error", description: result?.error, color: "error" });
    }
};
</script>
