<script setup lang="ts">
import { isValidHomePicture } from "~/utils/homePicture";

const store = useHomePicture();
const toast = useToast();

const input = ref<HTMLInputElement | null>(null);
const file = ref<File | null>(null);
const previewUrl = ref<string | null>(null);

const clearPreview = () => {
    if (previewUrl.value?.startsWith("blob:")) URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = null;
};

onMounted(() => {
    store.getHomePicture();
});

onUnmounted(clearPreview);

const selectFile = (selected: File | null) => {
    if (!selected) return;

    if (!isValidHomePicture(selected)) {
        toast.add({
            title: "Format salah",
            description: "Gunakan file PNG, JPG, atau JXL (maks. 5 MB)",
            color: "error",
        });
        return;
    }

    clearPreview();
    file.value = selected;
    previewUrl.value = URL.createObjectURL(selected);
};

const onSelect = (event: Event) => {
    const target = event.target as HTMLInputElement;
    selectFile(target.files?.[0] ?? null);
    target.value = "";
};

const onDrop = (event: DragEvent) => {
    event.preventDefault();
    selectFile(event.dataTransfer?.files?.[0] ?? null);
};

const upload = async () => {
    if (!file.value || store.loading) return;

    try {
        await store.uploadHomePicture(file.value);
        clearPreview();
        file.value = null;
        if (input.value) input.value.value = "";
        toast.add({
            title: "Tersimpan",
            description: "Foto rumah berhasil diperbarui",
            color: "success",
        });
    } catch (err) {
        toast.add({
            title: "Gagal mengunggah",
            description: err instanceof Error ? err.message : "Coba lagi",
            color: "error",
        });
    }
};
</script>

<template>
    <div class="corner-based flex flex-col gap-3 bg-white p-4 shadow-lg shadow-base-color">
        <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
                <span
                    class="flex size-10 items-center justify-center rounded-xl bg-accent-green text-dark"
                >
                    <UIcon name="solar:home-2-linear" class="text-xl" />
                </span>
                <div>
                    <p class="text-sm font-black text-dark">Foto Rumah</p>
                    <p class="text-[11px] text-neutral-400">Sesuaikan foto rumah kamu.</p>
                </div>
            </div>
        </div>

        <div class="relative w-full overflow-hidden rounded-xl bg-white-smooth">
            <template v-if="!previewUrl && !store.url">
                <label
                    for="home-picture-input"
                    class="flex aspect-video cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-neutral-300 p-6 text-center"
                    @dragover.prevent
                    @drop="onDrop"
                >
                    <UIcon
                        name="solar:upload-minimalistic-linear"
                        class="text-3xl text-neutral-400"
                    />
                    <div class="text-xs font-bold text-dark">
                        Choose a file or drag & drop it here.
                    </div>
                    <div class="text-[10px] text-neutral-400">
                        PNG, JPG, JXL formats, up to 5 MB.
                    </div>
                    <UButton
                        label="Browse File"
                        variant="outline"
                        class="pointer-events-none corner-based bg-accent-green px-6 font-black text-dark hover:bg-accent-green/90"
                        :ui="{ base: 'py-2' }"
                        tabindex="-1"
                    />
                </label>
            </template>

            <template v-else>
                <div class="group relative aspect-video w-full">
                    <img
                        :src="previewUrl ?? store.url ?? '/images/base-home.png'"
                        alt="Foto rumah"
                        class="size-full object-cover"
                    />
                    <label
                        for="home-picture-input"
                        class="absolute bottom-3 right-3 flex cursor-pointer items-center gap-2 rounded-xl bg-white/90 px-3 py-2 text-xs font-black text-dark shadow-sm backdrop-blur-sm"
                    >
                        <UIcon name="solar:pen-bold" />
                        Ubah
                    </label>
                </div>
            </template>
        </div>

        <input
            id="home-picture-input"
            ref="input"
            type="file"
            accept="image/png,image/jpg,image/jpeg,image/jxl"
            class="hidden"
            @change="onSelect"
        />

        <UButton
            block
            :loading="store.loading"
            :disabled="!file || store.loading"
            label="Simpan Foto"
            icon="solar:upload-linear"
            class="corner-based bg-accent-green font-black text-dark disabled:bg-neutral-300 disabled:text-neutral-500"
            @click="upload"
        />
    </div>
</template>
