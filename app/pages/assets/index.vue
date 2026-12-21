<script setup lang="ts">
import type { AssetType, iAsset, iAssetCreate } from "~/types/assets";
import { assetTypeLabel, paymentTypeLabel, filterAssets } from "~/utils/assets";

definePageMeta({ name: "assets-page" });
useHead({ title: "Aset Saya" });

const assetStore = useAssets();

const filters = [
    { label: "Semua", value: "all" },
    { label: "Rumah", value: "rumah" },
    { label: "Kendaraan", value: "kendaraan" },
    { label: "Tanah", value: "tanah" },
    { label: "Perhiasan", value: "perhiasan" },
] as const;

type filterValue = (typeof filters)[number]["value"];

const activeFilter = ref<filterValue>("all");
const search = ref("");
const debouncedSearch = refDebounced(search, 300);
const isFilterOpen = ref(false);

const openCreate = ref(false);
const isSaving = ref(false);

const editingAsset = ref<iAsset | null>(null);

const isConfirmOpen = ref(false);
const assetToRemove = ref<iAsset | null>(null);
const isDeleting = ref(false);

const assets = computed(() => assetStore.assets);
const normalizedSearch = computed(() => debouncedSearch.value.trim().toLowerCase());
const isSearching = computed(() => normalizedSearch.value.length > 0);

const bannerImage = shallowRef("/images/home-assets");

const filteredAssets = computed(() =>
    filterAssets(assets.value, { type: activeFilter.value, search: debouncedSearch.value }),
);

const emptyIcon = computed(() => {
    if (isSearching.value) return "solar:magnifer-bug-line-duotone";
    return "solar:car-linear";
});

const emptyTitle = computed(() => {
    if (isSearching.value) return "Aset tidak ditemukan";
    if (activeFilter.value !== "all")
        return `Belum ada ${assetTypeLabel[activeFilter.value as AssetType].toLowerCase()}`;
    return "Belum ada aset";
});

const emptyDesc = computed(() => {
    if (isSearching.value) {
        return `Tidak ada aset yang cocok dengan "${debouncedSearch.value.trim()}".`;
    }
    return "Tekan tombol tambah untuk mencatat aset kamu";
});

const errorMessage = (err: unknown) =>
    err instanceof Error ? err.message : "Terjadi kesalahan, coba lagi.";

const openCreateForm = () => {
    editingAsset.value = null;
    openCreate.value = true;
};

const openEditForm = (asset: iAsset) => {
    editingAsset.value = asset;
    openCreate.value = true;
};

const handleSubmit = async (payload: iAssetCreate) => {
    if (isSaving.value) return;

    isSaving.value = true;
    try {
        if (editingAsset.value) {
            await assetStore.updateAsset(editingAsset.value.id, payload);
            useToast().add({
                title: "Tersimpan",
                description: `${payload.name} berhasil diperbarui`,
                color: "success",
            });
        } else {
            await assetStore.insertAsset(payload);
            useToast().add({
                title: "Tersimpan",
                description: `${payload.name} berhasil ditambahkan`,
                color: "success",
            });
        }
        openCreate.value = false;
        editingAsset.value = null;
    } catch (err) {
        useToast().add({
            title: "Gagal menyimpan",
            description: errorMessage(err),
            color: "error",
        });
    } finally {
        isSaving.value = false;
    }
};

const askRemove = (asset: iAsset) => {
    assetToRemove.value = asset;
    isConfirmOpen.value = true;
};

const handleRemove = async () => {
    if (!assetToRemove.value || isDeleting.value) return;

    isDeleting.value = true;
    try {
        await assetStore.removeAsset(assetToRemove.value.id);
        isConfirmOpen.value = false;
        assetToRemove.value = null;
        useToast().add({
            title: "Terhapus",
            description: "Aset berhasil dihapus",
            color: "success",
        });
    } catch (err) {
        useToast().add({
            title: "Gagal menghapus",
            description: errorMessage(err),
            color: "error",
        });
    } finally {
        isDeleting.value = false;
    }
};

await useAsyncData("assets-data", () => assetStore.getAssets(), {
    lazy: true,
    dedupe: "defer",
    server: false,
});
</script>

<template>
    <div class="relative flex flex-1 flex-col main-bg overflow-hidden">
        <app-nav-title
            title="Aset"
            icon="solar:alt-arrow-left-line-duotone"
            @close="$router.back()"
        />

        <UButton
            class="fixed bottom-6 right-6 z-50 p-4 rounded-4xl corner-squircle shadow-xl bg-accent-green text-dark hover:scale-105 active:bg-accent-green/70 active:translate-y-0.5 active:translate-x-0.5 active:shadow-none transition-all"
            icon="solar:add-square-bold"
            aria-label="Tambah aset"
            @click="openCreateForm"
        />

        <assets-create
            v-model:open="openCreate"
            :asset="editingAsset"
            :is-saving="isSaving"
            @submit="handleSubmit"
        />

        <div
            class="m-4 rounded-4xl corner-squircle shadow-xl shadow-base-color object-cover relative overflow-hidden"
        >
            <picture class="min-h-50 w-full rounded-4xl corner-squircle">
                <source :srcset="bannerImage + '.jxl'" type="image/jxl" />
                <img
                    :src="bannerImage + '.avif'"
                    alt="banner-assets"
                    class="size-full object-cover"
                />
            </picture>
        </div>

        <div class="flex w-full gap-2 px-4 pb-2 mb-2">
            <UInput
                v-model="search"
                icon="i-lucide-search"
                class="w-full flex-1 size-12 shadow-xl shadow-base-color"
                variant="outline"
                placeholder="Cari nama aset"
                aria-label="Cari aset"
                :ui="{ base: 'ps-12! pr-12!' }"
                @keydown.esc="search = ''"
            >
                <template v-if="search" #trailing>
                    <UButton
                        icon="i-lucide-x"
                        color="neutral"
                        variant="link"
                        size="xs"
                        aria-label="Hapus pencarian"
                        class="text-dark/50 hover:text-dark"
                        @click="search = ''"
                    />
                </template>
            </UInput>
            <UButton
                color="neutral"
                variant="outline"
                size="lg"
                class="size-12 place-content-center corner-based shadow-xl shadow-base-color"
                @click="isFilterOpen = true"
            >
                <UIcon
                    :name="
                        filters.find((tab) => tab.value === activeFilter)?.icon ??
                        'i-lucide-sliders-horizontal'
                    "
                    class="text-base"
                />
            </UButton>
        </div>

        <div class="flex flex-1 overflow-y-auto pb-22">
            <assets-list
                :assets="filteredAssets"
                :loading="assetStore.loading && assets.length === 0"
                :empty-icon="emptyIcon"
                :empty-title="emptyTitle"
                :empty-desc="emptyDesc"
                @edit="openEditForm"
                @remove="askRemove"
            />
        </div>

        <USlideover
            v-model:open="isFilterOpen"
            side="bottom"
            :ui="{ content: 'rounded-t-2xl' }"
            title="Filter Aset"
        >
            <template #body>
                <div class="flex flex-col gap-2 py-2">
                    <button
                        v-for="tab in filters"
                        :key="tab.value"
                        type="button"
                        class="corner-based flex items-center gap-3 px-4 py-3 text-left text-xs font-black uppercase transition-all ring-1 ring-dark/5"
                        :class="
                            activeFilter === tab.value
                                ? 'bg-dark text-white'
                                : 'bg-white text-dark/70'
                        "
                        @click="
                            activeFilter = tab.value;
                            isFilterOpen = false;
                        "
                    >
                        <UIcon :name="tab.icon" class="text-lg" />
                        <span class="flex-1">{{ tab.label }}</span>
                        <UIcon
                            v-if="activeFilter === tab.value"
                            name="i-lucide-check"
                            class="text-lg"
                        />
                    </button>
                </div>
            </template>
        </USlideover>

        <UModal v-model:open="isConfirmOpen">
            <template #content>
                <div class="flex flex-col gap-4 rounded-4xl bg-accent-green p-6">
                    <div class="flex items-center gap-3">
                        <div
                            class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent-red/80 text-white"
                        >
                            <UIcon name="solar:trash-bin-minimalistic-bold" class="text-2xl" />
                        </div>
                        <div>
                            <h3 class="text-lg font-black uppercase text-dark">Hapus Aset?</h3>
                            <p class="text-sm text-dark">
                                {{
                                    assetToRemove
                                        ? `${assetTypeLabel[assetToRemove.type]} ${assetToRemove.name} akan dihapus permanen.`
                                        : "Data yang dihapus tidak bisa dikembalikan."
                                }}
                            </p>
                        </div>
                    </div>

                    <div class="mt-2 flex gap-3">
                        <UButton
                            block
                            size="lg"
                            label="Batal"
                            class="flex-1 rounded-xl bg-white py-3 font-black uppercase text-dark ring-1 ring-dark hover:bg-neutral-100"
                            @click="isConfirmOpen = false"
                        />
                        <UButton
                            block
                            size="lg"
                            label="Hapus"
                            :loading="isDeleting"
                            class="flex-1 rounded-xl bg-accent-red py-3 font-black uppercase text-white hover:bg-accent-red/90"
                            @click="handleRemove"
                        />
                    </div>
                </div>
            </template>
        </UModal>
    </div>
</template>
