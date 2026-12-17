<script setup>
  import { Section, Button } from "../components/index.js";
  import { useRouter, usePageText } from "../lib/index.js";

  const router = useRouter();
  const text = usePageText("NotFound");
</script>

<template>
<div class="safe-area-navbar">
  <Section padding="large">
    <article class="mx-auto max-w-3xl">
      <p class="mb-3 text-xs font-semibold uppercase tracking-[0.13em] text-orange-500">{{ text.kicker || '404' }}</p>
      <h1 class="mb-4 text-[clamp(2.5rem,6vw,4rem)] leading-tight font-medium text-black">{{ text.title || '' }}</h1>
      <p class="mb-10 max-w-2xl text-base leading-8 text-black/60">{{ text.description || '' }}</p>
      <Button
        class="w-fit rounded-lg border-orange-500 bg-orange-500 px-3 py-2 text-gray-900 transition-colors hover:border-orange-300 hover:bg-orange-300"
        :onClick="() => router.navigate('/')"
      >
        {{ text.home || "Tagasi avalehele" }}
      </Button>
    </article>
  </Section>
</div>
</template>
