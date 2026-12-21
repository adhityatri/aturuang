<template>
    <UApp class="p-0 page-container">
        <NuxtRouteAnnouncer />
        <NuxtLayout>
            <NuxtPwaManifest />
            <NuxtLoadingIndicator color="#0353A4" />
            <NuxtPage />
        </NuxtLayout>
    </UApp>
</template>

<script setup lang="ts">
useHead({ bodyAttrs: { class: "flex flex-col h-[100dvh] bg-light" } });
</script>
