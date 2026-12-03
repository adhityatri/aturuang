<script setup lang="ts">
import type { iAsset } from "~/types/assets";
import { assetTypeIcon, assetTypeLabel, paymentTypeLabel } from "~/utils/assets";

defineProps<{
  assets: iAsset[];
  loading: boolean;
  emptyIcon: string;
  emptyTitle: string;
  emptyDesc: string;
}>();

const emit = defineEmits<{ edit: [asset: iAsset]; remove: [asset: iAsset] }>();

const formatDate = (dateStr: string) =>
  useDateFormat(dateStr, "DD MMM YYYY", { locales: "id-ID" });
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-2 overflow-auto bg-white p-4">
    <template v-if="loading">
      <div
        v-for="i in 3"
        :key="i"
        class="corner-based flex flex-col gap-3 bg-white p-4 ring-1 ring-dark/5"
      >
        <div class="flex items-center gap-3">
          <USkeleton class="size-10 shrink-0 rounded-xl" />
          <div class="flex-1 space-y-2">
            <USkeleton class="h-4 w-2/3" />
            <USkeleton class="h-3 w-1/2" />
          </div>
        </div>
      </div>
    </template>

    <template v-else-if="assets.length > 0">
      <div
        v-for="asset in assets"
        :key="asset.id"
        class="corner-based flex flex-col gap-3 bg-white p-4 shadow-sm shadow-base-color ring-1 ring-dark/5"
      >
        <div class="flex items-start gap-3">
          <div
            class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-green/40 text-dark"
          >
            <UIcon :name="assetTypeIcon[asset.type]" class="text-xl" />
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-1">
              <UBadge
                size="sm"
                variant="soft"
                :ui="{ base: 'px-2 rounded-xl corner-squircle' }"
                color="neutral"
              >
                {{ assetTypeLabel[asset.type] }}
              </UBadge>
              <UBadge
                size="sm"
                variant="subtle"
                :ui="{ base: 'px-2 rounded-xl corner-squircle' }"
                :color="asset.payment_type === 'kredit' ? 'warning' : 'success'"
              >
                {{ paymentTypeLabel[asset.payment_type] }}
              </UBadge>
            </div>
            <p class="mt-1 truncate text-sm font-bold text-dark">{{ asset.name }}</p>

            <div class="mt-1 flex flex-col gap-0.5 text-[10px] font-medium text-neutral-400">
              <span v-if="asset.type === 'kendaraan' && asset.stnk_renewal_date" class="flex items-center gap-1">
                <UIcon name="solar:document-text-linear" class="text-sm" />
                STNK {{ formatDate(asset.stnk_renewal_date) }}
              </span>
              <span v-if="asset.payment_type === 'kredit' && asset.credit_installment_date" class="flex items-center gap-1">
                <UIcon name="solar:calendar-linear" class="text-sm" />
                Setoran tiap tgl {{ asset.credit_installment_date }}
              </span>
            </div>
          </div>

          <div class="flex shrink-0 items-center gap-1.5">
            <UButton
              size="xs"
              icon="solar:pen-bold"
              color="neutral"
              variant="soft"
              class="corner-based px-2"
              aria-label="Edit aset"
              @click="$emit('edit', asset)"
            />
            <UButton
              size="xs"
              icon="solar:trash-bin-minimalistic-bold"
              color="error"
              variant="soft"
              class="corner-based px-2"
              aria-label="Hapus aset"
              @click="$emit('remove', asset)"
            />
          </div>
        </div>
      </div>
    </template>

    <div v-else class="flex flex-1 flex-col items-center justify-center gap-4 py-12">
      <div
        class="flex size-16 items-center justify-center rounded-2xl border-dark bg-accent-green text-dark shadow-xl shadow-base-color"
      >
        <UIcon :name="emptyIcon" class="text-3xl" />
      </div>
      <div class="text-center">
        <p class="text-lg font-black text-dark">{{ emptyTitle }}</p>
        <p class="mt-1 text-sm text-neutral-400">{{ emptyDesc }}</p>
      </div>
    </div>
  </div>
</template>
