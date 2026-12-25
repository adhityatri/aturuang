<template>
    <footer
        class="z-40 pointer-events-none fixed bottom-5 w-full left-[50%] overflow-hidden translate-x-[-50%] h-14 flex items-stretch justify-between gap-2 py-1 px-6"
    >
        <div
            class="pointer-events-auto relative flex rounded-4xl corner-squircle ring-2 ring-accent-green bg-accent-green"
        >
            <span
                v-if="activeIndex !== -1"
                class="absolute top-0 bottom-0 rounded-4xl corner-squircle bg-dark shadow-md transition-all duration-500 ease-out"
                :style="pillStyle"
            />

            <nuxt-link
                v-for="item in navigation"
                :key="item.name"
                :to="item.href"
                class="relative z-10 flex flex-col flex-1 items-center justify-center gap-0.5 text-[9px] font-black uppercase tracking-widest transition-colors duration-300 px-4"
                :class="isActive(item.href) ? 'text-white' : 'text-dark hover:text-neutral-700'"
            >
                <UIcon
                    :name="item.icon"
                    class="size-4 transition-transform duration-300"
                    :class="isActive(item.href) ? 'scale-110' : ''"
                />
            </nuxt-link>
        </div>

        <UButton
            v-if="canCreate"
            class="pointer-events-auto z-50 p-4 h-13 rounded-4xl corner-squircle shadow-xl bg-accent-green text-dark hover:scale-105 active:bg-accent-green/70 active:translate-y-0.5 active:translate-x-0.5 active:shadow-none transition-all"
            icon="solar:add-square-bold"
            @click="handleCreate(true)"
        />

        <money-tracker-create :is-open="transaction.isCreateOpen" @close="handleCreate(false)" />
    </footer>
</template>

<script setup lang="ts">
const navigation = [
    { name: "Beranda", icon: "solar:home-2-linear", href: "/" },
    { name: "Aktivitas", icon: "solar:history-linear", href: "/activity" },
    { name: "Profil", icon: "solar:user-linear", href: "/profile" },
];

const router = useRouter();

const route = useRoute();
const canCreate = computed(() => ["/", "/activity"].includes(route.path));

const transaction = useTransactionsStore();
const handleCreate = (value: boolean) => {
    transaction.isCreateOpen = value;
};

const currentRouter = computed(() => {
    return router.currentRoute.value.path;
});

const isActive = (href: string) => currentRouter.value === href;

const activeIndex = computed(() => navigation.findIndex((item) => isActive(item.href)));

const pillStyle = computed(() => {
    const index = activeIndex.value;
    const total = navigation.length;
    if (index === -1) return {};
    return { width: `${100 / total}%`, transform: `translateX(${index * 100}%)` };
});
</script>
