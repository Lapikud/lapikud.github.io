<script setup>
  import { Section, Center } from "../components/index.js";
  import { computed, onMounted, onUnmounted, ref } from 'vue';
  import { currentLocale, usePageText } from "../lib/index.js";

  const sectionElement = ref(null);
  const text = usePageText("Calendar");

  // Month view is unreadable on narrow screens, so show the agenda (list) view there
  const narrowQuery = typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)') : null;
  const isNarrow = ref(narrowQuery?.matches ?? false);
  const onNarrowChange = (e) => { isNarrow.value = e.matches; };

  const calendarUrl = computed(() => {
    const params = new URLSearchParams({
      src: 'lapikud@gmail.com',
      ctz: 'Europe/Tallinn',
      showTitle: '0',
      showPrint: '0',
      showCalendars: '0',
      showTz: '0',
      wkst: '2',
      hl: currentLocale.value,
      mode: isNarrow.value ? 'AGENDA' : 'MONTH',
    });
    return `https://www.google.com/calendar/embed?${params}`;
  });

  onMounted(() => {
    narrowQuery?.addEventListener('change', onNarrowChange);
    sectionElement.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  onUnmounted(() => {
    narrowQuery?.removeEventListener('change', onNarrowChange);
  });
</script>

<template>
<div class="safe-area-navbar" ref="sectionElement">
<Section >
  <Center dir="col" class="w-full">
    <div class="w-full max-w-4xl">
      <iframe
        style="border: 0;"
        :src="calendarUrl"
        :title="text.iframeTitle || 'Lapikud Calendar'"
        class="w-full"
        height="600"
        frameborder="0"
        scrolling="no"
      ></iframe>
    </div>
  </Center>
</Section>
</div>
</template>
