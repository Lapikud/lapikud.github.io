<script setup>
  import {Section, Stack, Grid, Center, Image, Svg, Button} from "../components/index.js";
  import { useRouter, usePageText, useImage, useYaml, currentLocale } from "../lib/index.js";
  import { computed, onMounted, ref } from 'vue';

  import IconArrowRight from "~icons/keyline-icons/arrow-right-duotone";
  import IconArrowLeft from "~icons/keyline-icons/arrow-left-duotone";

  // Initialize composables
  const router = useRouter();
  const image = useImage();
  const yaml = useYaml();
  
  // Partners data
  const partners = ref([]);
  const text = usePageText("Home");
  
  // Load partners data using yaml composable
  onMounted(async () => {
    partners.value = await yaml.loadYaml('/_data/partners.yml', []);
  });

  const partnerLogoExtByName = {
    taltech_logo: "jpg",
    eas: "svg",
    hextech_logo: "svg",
  };

  // Public events calendar (the members-only one lives on /kalender)
  const PUBLIC_CALENDAR_ID = "eeaab57a44e9dccce67757d276b8f1e25d4785b69d4dd092b1237dd5571325e6@group.calendar.google.com";

  const calendarReady = ref(false);

  const publicCalendarUrl = computed(() => {
    const params = new URLSearchParams({
      src: PUBLIC_CALENDAR_ID,
      ctz: "Europe/Tallinn",
      mode: "MONTH",
      showTitle: "0",
      showPrint: "0",
      showCalendars: "0",
      showTz: "0",
      wkst: "2",
      hl: currentLocale.value,
    });
    return `https://calendar.google.com/calendar/embed?${params}`;
  });

  // Google's calendar embed is over a megabyte of scripts, so add it once the browser
  // is idle (or after 2 s at the latest) instead of during the page's first load
  onMounted(() => {
    const showCalendar = () => { calendarReady.value = true; };
    if (window.requestIdleCallback) window.requestIdleCallback(showCalendar, { timeout: 2000 });
    else setTimeout(showCalendar, 1000);
  });

  // Home page service cards; titles, texts and link labels come from Home.json.
  // On tablets the grid has two columns, so the "wide" card moves to the top and spans both.
  const services = [
    { key: "student", dir: "tudengile", href: "/tudengile", image: "workshop", position: "object-[center_40%]", title: "Tudengile", link: "Liitu meiega" },
    { key: "helpdesk", dir: "helpdesk", href: "/helpdesk", image: "event_1", position: "object-[center_30%]", title: "Helpdesk", link: "Hinnad ja lahtiolekuajad", wide: true },
    { key: "company", dir: "ettevottele", href: "/meietood", image: "company_temp", position: "object-[center_25%]", title: "Ettevõttele", link: "Meie tööd" },
  ];

  function getPartnerLogoPath(name) {
    if (!name) return "";
    if (name.includes(".")) return `/assets/partners/${name}`;
    const ext = partnerLogoExtByName[name] || "png";
    return `/assets/partners/${name}.${ext}`;
  }
</script>

<template>
<!-- Hero Section -->
<Section class="relative min-h-screen overflow-hidden" padding="none" bg="bg-gray-900" id="hero">
  <div class="relative min-h-screen flex items-center">
    <div class="absolute inset-0 left-1/2 w-screen -translate-x-1/2" aria-hidden="true">
      <Image
        :webpSrc="image.getHeroImagePath('home-page-images', 'hero')"
        :src="image.getHeroImageFallback('home-page-images', 'hero')"
        :webpSrcSet="image.getHeroImageSrcSet('home-page-images', 'hero')"
        :alt="text['hero']?.imageAlt || 'illustrative hero image'"
        objectFit="cover"
        class="w-full h-full"
        pictureClass="block w-full h-full"
      />
    </div>
    <div
      class="pointer-events-none absolute inset-0 left-1/2 hidden w-screen -translate-x-1/2 md:block [clip-path:polygon(42%_0,100%_0,100%_100%,65%_100%)]"
      aria-hidden="true"
    >
      <Svg
        type="mirrorH"
        class="absolute right-0 top-[16%] w-[14vw] text-[#E18E38]"
      />
      <Svg
        type="branchH"
        class="absolute right-0 top-[52%] -translate-y-1/2 w-[6vw] text-[#E18E38]"
      />
      <Svg
        type="mirrorVH"
        class="absolute right-0 bottom-[12%] w-[14vw] text-[#E18E38]"
      />
    </div>
    <div class="pointer-events-none absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 bg-linear-to-r from-black/65 via-black/35 to-transparent" aria-hidden="true"></div>
    <div class="relative z-20 flex min-h-screen w-full items-stretch py-8 md:py-12">
      <div class="flex w-full max-w-115 flex-col justify-end">
        <div class="flex flex-col items-start gap-5">
          <p class="terminal terminal-prompt cursor-blink text-sm text-white/85 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] md:text-base" aria-hidden="true">whoami</p>
          <p class="w-full max-w-110 text-left text-lg leading-[165%] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] md:max-w-125 md:text-xl">
            {{ text.hero?.description || "MTÜ Lapikud on Tallinna Tehnikaülikooli Tarkvaraarendusklubi, mis ühendab endisi ja praegusi IT huvilisi tudengeid." }}
          </p>
          <Button
            class="rounded-lg border-orange-500 bg-orange-500 px-3 py-2 text-gray-900 transition-colors hover:border-orange-300 hover:bg-orange-300"
            :onClick="() => router.navigate('/tudengile')"
          >
            {{ text.hero?.joinButton || "Liitu LAPikutega!" }}
          </Button>
        </div>
      </div>
    </div>
  </div>
</Section>

<!-- Services: terminal-style cards, carrying on the hero's "whoami" prompt -->
<Section id="services">
  <p class="terminal terminal-prompt relative z-10 mb-8 text-sm text-gray-500 md:mb-10 md:text-base" aria-hidden="true">ls ~/lapikud</p>

  <Grid :columns="2" :largeColumns="3" :mobileColumns="1" class="relative z-10" gap="gap-6 lg:gap-8">
    <a
      v-for="service in services"
      :key="service.key"
      :href="service.href"
      :class="['service-card group flex flex-col overflow-hidden rounded-lg border-2 border-gray-900 bg-gray-900 text-white no-underline transition-colors duration-200 hover:border-orange-500 focus-visible:border-orange-500', service.wide && 'md:order-first md:col-span-2 lg:order-none lg:col-span-1']"
      @click.prevent="router.navigate(service.href)"
    >
      <div class="terminal flex items-center bg-gray-900 px-3 py-2.5 text-sm text-white/85" aria-hidden="true">
        <span class="terminal-prompt service-cursor">cd {{ service.dir }}/</span>
      </div>

      <div class="aspect-[16/10] overflow-hidden bg-gray-900">
        <Image
          :webpSrc="image.getOptimisedImagePath('home-page-images', service.image, 'webp', '800')"
          :src="image.getOptimisedImagePath('home-page-images', service.image, 'jpg', '800')"
          :alt="text.services?.[service.key]?.imageAlt || service.title"
          objectFit="cover"
          loading="lazy"
          :class="['h-full w-full max-w-none! transition-transform duration-500 group-hover:scale-105', service.position]"
          pictureClass="block h-full w-full"
        />
      </div>

      <!-- Text reads as the terminal's output, so the card stays one dark window -->
      <div class="flex flex-1 flex-col gap-2 border-t-3 border-orange-500 px-5 pt-4 pb-5">
        <h3 class="text-xl font-semibold text-white">{{ text.services?.[service.key]?.title || service.title }}</h3>
        <p class="flex-1 text-sm leading-relaxed text-white/70 md:text-base">{{ text.services?.[service.key]?.description }}</p>
        <span class="terminal mt-3 inline-flex items-center gap-2 text-sm text-orange-500">
          <span aria-hidden="true">&gt;</span>
          {{ text.services?.[service.key]?.link || service.link }}
          <IconArrowRight class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </a>
  </Grid>
</Section>

<!-- About Us Section -->
<Section
  bg="bg-gray-900"
  class="relative overflow-hidden text-white"
  padding="none"
  :fullWidth="true"
  contentClass="!px-0 !py-0"
>
  <Grid
    :columns="2"
    :largeColumns="2"
    :mobileColumns="1"
    gap="gap-y-0 md:gap-x-[clamp(5.75rem,9vw,9.75rem)] lg:gap-x-[clamp(6rem,9vw,10.5rem)]"
    class=""
  >
    <div
      class="relative flex items-center py-12 md:py-16 lg:py-20 pr-(--page-padding-inline)"
      style="padding-left: max(var(--page-padding-inline), calc((100vw - var(--page-max-width)) / 2 + var(--page-padding-inline)));"
    >
      <div class="flex max-w-[54ch] flex-col justify-center gap-8">
        <div class="space-y-5">
          <h2 class="text-4xl font-semibold text-orange-500">
            {{ text.aboutSection?.title || "Meist" }}
          </h2>
          <p class="text-base">
            {{ text.aboutSection?.description || "Viga teksti laadimisel. Palun proovi lehte uuesti laadida." }}
          </p>
        </div>

        <div class="flex flex-col items-start gap-6">
          <Button
            class="rounded-md border-3 border-orange-500 bg-transparent px-10 py-2 transition-colors hover:bg-orange-500/10"
            :onClick="() => router.navigate('/ajalugu')"
          >
            {{ text.aboutSection?.moreInfo || "Rohkem infot" }}
          </Button>

          <div class="flex items-center gap-4">
            <Button
              class="border-orange-500 bg-orange-500 px-10 sm:px-20 py-2 transition-colors hover:border-orange-300 hover:bg-orange-300"
              :onClick="() => router.navigate('#kontakt')"
            >
              {{ text.aboutSection?.contact || "Kontakt" }}
            </Button>
            <IconArrowRight class="arrow-accent h-12 w-12 text-orange-500 md:h-14 md:w-14" />
          </div>
        </div>
      </div>
    </div>

    <div class="relative overflow-hidden min-h-90 md:h-full md:self-stretch">
      <div class="absolute inset-0">
        <Image
          :webpSrc="image.getOptimisedImagePath('home-page-images', 'about_us', 'webp')"
          :src="image.getOptimisedImageFallback('home-page-images', 'about_us')"
          :alt="text['aboutSection']?.imageAlt || 'Lapikud team'"
          objectFit="cover"
          class="h-full w-full max-w-none!"
          pictureClass="block h-full w-full"
        />
      </div>

      <div class="pointer-events-none absolute inset-0 bg-black/50"></div>

      <div class="pointer-events-none absolute bottom-3 inset-x-0 z-10 hidden w-full lg:block" aria-hidden="true">
        <div class="ml-auto h-5 w-[84%] bg-orange-500 mb-3"></div>
        <div class="ml-auto h-3 w-[96%] bg-orange-500"></div>
      </div>
    </div>
  </Grid>

  <div class="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-3 md:flex" aria-hidden="true">
    <div class="h-[82%] w-3 bg-orange-500/50"></div>
    <div class="h-[88%] w-8 bg-orange-500/50"></div>
  </div>
</Section>

<!-- Spacer-->
<Section bg="bg-orange-500" class="h-3"/>

<!-- What we do -->
<Section
  class="relative overflow-hidden"
  padding="none"
  :fullWidth="true"
  contentClass="!px-0 !py-0"
>
  <!-- Decorative SVGs -->
  <div class="pointer-events-none absolute left-[43%] top-0 z-20 hidden -translate-x-1/2 md:block" aria-hidden="true">
    <Svg
      type="straightH"
      class="w-[2vw] text-orange-500"
    />
  </div>

  <div class="pointer-events-none absolute left-[47%] top-0 z-20 hidden -translate-x-1/2 md:block" aria-hidden="true">
    <Svg
      type="connectorHL"
      class="w-[5vw] text-orange-500"
    />
  </div>

  <div class="pointer-events-none absolute left-[48.7%] top-0 z-20 hidden -translate-x-1/2 md:block" aria-hidden="true">
    <Svg
      type="straightHS"
      class="w-[2vw] text-orange-500"
    />
  </div>

  <div class="pointer-events-none absolute left-1/2 top-0 z-20 hidden -translate-x-1/2 md:block" aria-hidden="true">
    <Svg
      type="mirrorHR"
      class="w-[5vw] text-orange-500"
    />
  </div>

  <!-- Left side start SVGs -->
  <div class="pointer-events-none absolute bottom-[10%] left-0 z-20 hidden md:block" aria-hidden="true">
    <Svg
      type="connector_2"
      class="w-[17vw] text-orange-500"
    />
  </div>
  <div class="pointer-events-none absolute bottom-[10%] left-0 z-20 hidden md:block" aria-hidden="true">
    <Svg
      type="straight_tiny"
      class="w-[5vw] text-orange-500"
    />
  </div>
  <div class="pointer-events-none absolute bottom-[5%] left-0 z-20 hidden md:block" aria-hidden="true">
    <Svg
      type="straight_connector"
      class="w-[40vw] text-orange-500"
    />
  </div>
  <div class="pointer-events-none absolute bottom-0 left-0 z-20 hidden md:block" aria-hidden="true">
    <Svg
      type="straightL_connectorL"
      class="w-[95vw] text-orange-500"
    />
  </div>
  <!-- End of Decorative SVGs -->

  <Grid
    :columns="2"
    :largeColumns="2"
    :mobileColumns="1"
    gap="gap-y-0 md:gap-x-[clamp(5.75rem,9vw,9.75rem)] lg:gap-x-[clamp(6rem,9vw,10.5rem)]"
    class="pb-10"
  >
    <div class="relative overflow-hidden min-h-90 md:min-h-0 md:h-full md:self-stretch">
      <div class="absolute inset-0">
        <Image
          :webpSrc="image.getOptimisedImagePath('home-page-images', 'temp', 'webp')"
          :src="image.getOptimisedImageFallback('home-page-images', 'temp')"
          :alt="text['whatWeDo']?.imageAlt || 'Lapikud parandamas riistvara'"
          objectFit="cover"
          class="h-full w-full max-w-none!"
          pictureClass="block h-full w-full"
        />
      </div>
    </div>

    <div
      class="relative flex items-center py-12 md:py-16 lg:py-20 pl-(--page-padding-inline)"
      style="padding-right: max(var(--page-padding-inline), calc((100vw - var(--page-max-width)) / 2 + var(--page-padding-inline)));"
    >
      <div class="ml-auto flex max-w-[54ch] flex-col justify-center gap-8 text-right">
        <div class="space-y-5">
          <h2 class="text-4xl font-semibold text-orange-500">
            {{ text.whatWeDo?.title || "Mida teeme" }}
          </h2>
          <p class="text-base">
            {{ text.whatWeDo?.description || "Viga teksti laadimisel. Palun proovi lehte uuesti laadida." }}
          </p>
        </div>

        <div class="flex flex-col items-end gap-6">
          <Button
            class="rounded-md border-3 border-orange-500 bg-transparent px-10 py-2 transition-colors hover:bg-orange-500/10"
            :onClick="() => router.navigate('/meietood')"
          >
            {{ text.whatWeDo?.moreInfo || "Rohkem infot" }}
          </Button>

          <div class="flex items-center gap-4">
            <IconArrowLeft class="arrow-accent h-12 w-12 text-orange-500 md:h-14 md:w-14" />
            <Button
              class="border-orange-500 bg-orange-500 px-10 sm:px-20 py-2 transition-colors hover:border-orange-300 hover:bg-orange-300"
              :onClick="() => router.navigate('/tudengile')"
            >
              {{ text.whatWeDo?.contact || "Kontakt" }}
            </Button>
          </div>
        </div>
      </div>
    </div>
  </Grid>
</Section>

<!-- Events calendar -->
<Section id="uritused">
  <div class="mb-10 text-center space-y-3">
    <h2 class="text-3xl text-orange-500">
      {{ text.calendar?.title || "Tulevased üritused" }}
    </h2>
    <p class="text-base mx-auto max-w-[60ch]">
      {{ text.calendar?.description || "Koolitused, töötoad ja muud Lapikute üritused, kuhu on kõik oodatud." }}
    </p>
  </div>

  <!-- On phones the month grid is kept 640px wide and scrolls sideways, so the days aren't squeezed -->
  <div class="mx-auto w-full max-w-5xl overflow-x-auto overflow-y-hidden rounded-md border-3 border-orange-500 bg-white">
    <iframe
      v-if="calendarReady"
      :src="publicCalendarUrl"
      :title="text.calendar?.iframeTitle || 'Lapikute ürituste kalender'"
      loading="lazy"
      class="block h-[520px] w-full min-w-[640px] border-0 md:h-[760px]"
    ></iframe>
    <div v-else class="h-[520px] min-w-[640px] md:h-[760px]" aria-hidden="true"></div>
  </div>
</Section>

<!-- Spacer-->
<Section bg="bg-orange-500" class="h-3"/>

<!-- Partners Section -->
<Section>
  <div class="text-center mb-12">
    <h2 class="text-[clamp(1.25rem,6.5vw,1.875rem)] text-orange-500">
      {{ text.partners?.title || "Koostööpartnerid" }}
    </h2>
  </div>

  <Center class="flex-wrap">
    <template v-for="partner in partners">
      <template v-if="partner.url">
        <a
          :href="partner.url"
          target="_blank"
          rel="noopener noreferrer"
          class="flex h-[170px] items-center justify-center p-3 no-underline transition-all duration-300 hover:scale-105"
          :title="partner.name"
        >
          <template v-if="partner.image">
            <img
              :src="getPartnerLogoPath(partner.image)"
              :alt="partner.name"
              class="w-auto max-h-[150px] transition-all duration-300 object-contain"
            />
          </template><template v-else>
            <span class="font-semibold text-center">{{ partner.name }}</span>
          </template>
        </a>
      </template><template v-else>
        <div class="flex h-[170px] items-center justify-center p-3 transition-all duration-300">
          <template v-if="partner.image">
            <img
              :src="getPartnerLogoPath(partner.image)"
              :alt="partner.name"
              class="w-auto max-h-[150px] transition-all duration-300 object-contain"
            />
          </template><template v-else>
            <span class="font-semibold text-center">{{ partner.name }}</span>
          </template>
        </div>
      </template>
    </template>
  </Center>
  <Center class="my-10 px-4">
    <Button
      class="rounded-md border-orange-500 bg-transparent max-w-full whitespace-normal! px-6 sm:px-20 sm:whitespace-nowrap! py-3 text-center justify-center transition-colors hover:bg-orange-500/10"
      :onClick="() => router.navigate('/meietood')"
    >
      {{ text.partners?.moreInfo || "Rohkem infot partnerluste kohta" }}
    </Button>
  </Center>
</Section>

<!-- Spacer-->
<Section bg="bg-orange-500" class="h-3"/>
</template>

<style scoped>
  /* Heavier keyline for the large decorative arrows (replaces the old :strokeWidth="2.4") */
  .arrow-accent :deep(path) {
    stroke-width: 2.4;
  }

  /* The whole card is a link: drop the global link underline and bold text */
  .service-card,
  .service-card:hover {
    text-decoration: none;
    font-weight: 400;
  }

  /* The card's cursor only blinks while it is hovered or focused */
  .service-card .service-cursor::after {
    content: "";
    display: inline-block;
    width: 0.55em;
    height: 1.05em;
    margin-left: 0.2em;
    vertical-align: -0.15em;
    background: var(--color-orange-500);
    opacity: 0;
  }
  .service-card:is(:hover, :focus-visible) .service-cursor::after {
    animation: cursor-blink 1.1s steps(1) infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    .service-card:is(:hover, :focus-visible) .service-cursor::after {
      animation: none;
      opacity: 1;
    }
  }

</style>
