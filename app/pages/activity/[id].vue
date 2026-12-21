<template>
    <div class="relative flex min-h-dvh flex-1 flex-col overflow-hidden main-bg">
        <!-- Background -->

        <div class="relative z-1">
            <app-nav-title title="Rincian Transaksi" @close="$router.back()" />

            <main class="px-4 pb-8 pt-4">
                <!-- Amount Summary -->
                <section class="relative flex flex-col justify-center items-start px-4 h-30">
                    <div class="relative z-1">
                        <div class="flex flex-col items-start justify-center">
                            <p class="text-lg font-medium text-dark">Total Transaksi</p>

                            <h1
                                class="text-3xl font-black text-accent-green my-1"
                                :class="{ 'text-accent-red': isExpense }"
                            >
                                {{ useFormatPriceIntl(detail?.amount || 0) }}
                            </h1>
                            <p class="text-xs flex gap-2 items-center">
                                <UIcon name="solar:calendar-linear" class="text-sm" />
                                {{
                                    useDateFormat(detail?.created_at, "dddd, DD MMMM YYYY", {
                                        locales: "ID",
                                    })
                                }}
                            </p>
                        </div>
                    </div>
                </section>

                <!-- Detail Info -->
                <section
                    class="relative overflow-hidden mt-5 rounded-4xl shadow-xl shadow-base-color px-4 py-6 border-t border-dark/4 bg-white"
                >
                    <div class="py-4 mb-4">
                        <h2 class="text-md font-black text-dark">Detail Transaksi</h2>
                    </div>

                    <div class="flex flex-col divide-y divide-dashed divide-neutral-300">
                        <div class="flex items-start gap-3 py-4 first:pt-0">
                            <div
                                class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-dark/10 text-dark"
                            >
                                <UIcon name="solar:hashtag-linear" class="text-xl" />
                            </div>

                            <div class="min-w-0 flex-1">
                                <p class="text-xs uppercase tracking-wider text-dark">
                                    ID Transaksi
                                </p>
                                <p class="mt-1 break-all text-xs font-black text-dark">
                                    {{ detail?.id || "-" }}
                                </p>
                            </div>
                        </div>

                        <div class="flex items-start gap-3 py-4">
                            <div
                                class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-dark/10 text-dark"
                            >
                                <UIcon name="solar:wallet-2-bold" class="text-xl" />
                            </div>

                            <div class="min-w-0 flex flex-1 justify-between">
                                <div>
                                    <p class="text-xs uppercase tracking-wider text-dark">
                                        Kantong
                                    </p>
                                    <div class="flex items-center justify-between mt-1">
                                        <p class="text-sm font-black text-dark">
                                            {{ detail?.wallet_name || "-" }}
                                        </p>
                                    </div>
                                </div>
                                <UButton
                                    size="sm"
                                    variant="soft"
                                    color="neutral"
                                    class="py-2 px-4 text-xs text-dark"
                                    @click="openWalletChange = true"
                                >
                                    <UIcon
                                        name="solar:square-transfer-horizontal-outline"
                                        class="text-sm"
                                    />
                                    Ubah
                                </UButton>
                            </div>
                        </div>

                        <div class="flex items-start gap-3 py-4 last:pb-0">
                            <div
                                class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-dark/10 text-dark"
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

                <WalletChangeWalletSlideover
                    v-model="openWalletChange"
                    :detail="detail"
                    :user-wallets="userWallets"
                    :is-changing-wallet="isChangingWallet"
                    :selected-wallet-id="selectedWalletId"
                    @change-wallet="changeWallet"
                />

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
