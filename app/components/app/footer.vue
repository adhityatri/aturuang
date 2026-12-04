<template>
    <footer
        class="z-1000 fixed ring-2 ring-accent-green bottom-5 left-[50%] rounded-full overflow-hidden translate-x-[-50%] h-15 flex items-stretch gap-2 bg-accent-green p-1"
    >
        <span
            class="absolute top-1 bottom-1 rounded-full bg-dark shadow-md transition-all duration-500 ease-out"
            :style="pillStyle"
        />

        <nuxt-link
            v-for="item in navigation"
            :key="item.name"
            :to="item.href"
            class="relative z-10 flex flex-col flex-1 items-center justify-center gap-0.5 text-[9px] font-black uppercase tracking-widest transition-colors duration-300 px-4"
            :class="currentRouter === item.href ? 'text-white' : 'text-dark hover:text-neutral-700'"
        >
            <UIcon
                :name="item.icon"
                class="size-4 transition-transform duration-300"
                :class="currentRouter === item.href ? 'scale-110' : ''"
            />
        </nuxt-link>
    </footer>
</template>

<script setup lang="ts">
const navigation = [
    { name: "Beranda", icon: "solar:home-2-linear", href: "/" },
    { name: "Aktivitas", icon: "solar:wallet-money-linear", href: "/activity" },
    // { name: "Insight", icon: "solar:command-bold-duotone", href: "/insight" },
    // { name: "Todo", icon: "solar:checklist-minimalistic-linear", href: "/todo" },
    { name: "Profil", icon: "solar:user-linear", href: "/profile" },
];

const router = useRouter();
const currentRouter = computed(() => {
    return router.currentRoute.value.path;
});

const activeIndex = computed(() =>
    Math.max(
        0,
        navigation.findIndex((item) => item.href === currentRouter.value),
    ),
);

const pillStyle = computed(() => {
    const index = activeIndex.value;
    const total = navigation.length;
    return {
        width: `calc((100% - 0.5rem - ${(total - 1) * 0.5}rem) / ${total})`,
        transform: `translateX(calc(${index} * (100% + 0.5rem)))`,
        left: "0.25rem",
    };
});
</script>
