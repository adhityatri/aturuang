<script setup lang="ts">
import type { AssetType, iAsset, iAssetCreate, PaymentType } from "~/types/assets";
import { buildAssetPayload, isValidAssetInput } from "~/utils/assets";

interface Props {
  asset?: iAsset | null;
  isSaving?: boolean;
}

const props = withDefaults(defineProps<Props>(), { asset: null, isSaving: false });
const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{ submit: [payload: iAssetCreate] }>();

const name = ref("");
const type = ref<AssetType>("rumah");
const paymentType = ref<PaymentType>("cash");
const stnkDate = ref("");
const installmentDate = ref<number | null>(null);

const typeOptions = [
  { label: "Rumah", value: "rumah", icon: "solar:home-2-linear" },
  { label: "Kendaraan", value: "kendaraan", icon: "solar:car-linear" },
  { label: "Tanah", value: "tanah", icon: "solar:map-point-linear" },
  { label: "Perhiasan", value: "perhiasan", icon: "solar:diamond-linear" },
];

const paymentOptions = [
  { label: "Cash", value: "cash" },
  { label: "Kredit", value: "kredit" },
];

const isValid = computed(() =>
  isValidAssetInput({
    name: name.value,
    type: type.value,
    paymentType: paymentType.value,
    stnkDate: stnkDate.value,
    installmentDate: installmentDate.value,
  }),
);

const reset = () => {
  name.value = "";
  type.value = "rumah";
  paymentType.value = "cash";
  stnkDate.value = "";
  installmentDate.value = null;
};

const fill = (asset: iAsset) => {
  name.value = asset.name;
  type.value = asset.type;
  paymentType.value = asset.payment_type;
  stnkDate.value = asset.stnk_renewal_date || "";
  installmentDate.value = asset.credit_installment_date ?? null;
};

watch(open, (value) => {
  if (!value) return reset();
  if (props.asset) fill(props.asset);
  else reset();
});

const submit = () => {
  if (!isValid.value || props.isSaving) return;

  emit(
    "submit",
    buildAssetPayload({
      name: name.value,
      type: type.value,
      paymentType: paymentType.value,
      stnkDate: stnkDate.value,
      installmentDate: installmentDate.value,
    }),
  );
};
</script>

<template>
  <USlideover
    v-model:open="open"
    :dismissible="!isSaving"
    :ui="{ content: 'rounded-t-2xl' }"
    side="bottom"
    :title="asset ? 'Edit Aset' : 'Tambah Aset'"
  >
    <template #body>
      <div class="flex flex-col gap-4 py-2">
        <UFormField label="Nama Aset">
          <UInput
            v-model="name"
            placeholder="Contoh: Honda Civic / Rumah BSD"
            size="xl"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Jenis">
          <URadioGroup
            v-model="type"
            :items="typeOptions"
            orientation="horizontal"
            variant="card"
            indicator="hidden"
            :ui="{
              item: 'corner-squircle rounded-2xl px-4 py-3 has-data-[state=checked]:border-accent-green has-data-[state=checked]:bg-accent-green/20',
              label: 'text-xs font-black',
            }"
          />
        </UFormField>

        <UFormField v-if="type === 'kendaraan'" label="Masa Perbaruan STNK">
          <UInput
            v-model="stnkDate"
            type="date"
            size="xl"
            class="w-full"
            :ui="{ root: 'rounded-2xl! corner-squircle! bg-white' }"
          />
        </UFormField>

        <UFormField label="Pembayaran">
          <URadioGroup
            v-model="paymentType"
            :items="paymentOptions"
            orientation="horizontal"
            variant="card"
            indicator="hidden"
            :ui="{
              item: 'corner-squircle rounded-2xl px-6 py-3 has-data-[state=checked]:border-accent-green has-data-[state=checked]:bg-accent-green/20',
              label: 'text-xs font-black',
            }"
          />
        </UFormField>

        <UFormField v-if="paymentType === 'kredit'" label="Tanggal Setoran Tiap Bulan">
          <UInputNumber
            v-model="installmentDate"
            :min="1"
            :max="31"
            hide-button
            size="xl"
            placeholder="Contoh: 25"
            class="w-full"
            :ui="{
              base: 'rounded-2xl corner-squircle! focus-visible:ring-dark/30! outline-accent-green/25! ring-1! bg-white px-4 py-4',
              increment: 'hidden',
              decrement: 'hidden',
            }"
          />
        </UFormField>

        <div class="mt-2 flex flex-col gap-2">
          <UButton
            block
            size="xl"
            :loading="isSaving"
            :disabled="!isValid || isSaving"
            :label="asset ? 'Simpan Perubahan' : 'Simpan'"
            class="corner-based bg-accent-green px-6 font-black text-dark hover:bg-accent-green/90 disabled:bg-neutral-300 disabled:text-neutral-500"
            :ui="{ base: 'py-4' }"
            @click="submit"
          />
          <p class="text-center text-[10px] text-neutral-400">
            Catatan aset terpisah dari transaksi dan tidak mengubah saldo kantong.
          </p>
        </div>
      </div>
    </template>
  </USlideover>
</template>
