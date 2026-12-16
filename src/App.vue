<script setup>
  import { onMounted, ref } from 'vue';
  import { Router, text } from "./lib/index.js";
  import { routes } from "./routes/index.js";
  import Navbar from "./layout/Navbar.vue";
  import Footer from "./layout/Footer.vue";

  // Footer waits for the first page component, otherwise it paints mid-screen
  // and gets pushed down when the page arrives (large CLS on slow connections)
  const routeReady = ref(false);

  // Handle redirect from 404 page (replaces inline script in index.html)
  onMounted(() => {
    if (typeof window !== 'undefined') {
      const redirect = sessionStorage.redirect;
      if (redirect && redirect !== window.location.href) {
        window.history.replaceState(null, null, redirect);
      }
      delete sessionStorage.redirect;
    }
  });
</script>

<template>
<template v-if="Object.keys(text).length > 0">
  <Navbar />
  <main class="min-h-screen flex flex-col">
    <!-- min-h-screen keeps the footer below the fold while pages load their data,
         so it never appears and then gets pushed down (CLS) -->
    <div class="flex-1 flex flex-col min-h-screen">
      <Router :routes="routes" @ready="routeReady = true" />
    </div>
    <Footer v-if="routeReady" />
  </main>
</template>
</template>
