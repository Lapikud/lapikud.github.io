<script setup>
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';
import { useRouter } from './useRouter.js';
import { applyPageMeta } from './pageMeta.js';
import { redirects, notFound } from '../../routes';

const props = defineProps({ routes: { type: Object, required: true } });
// Fires once the current route's component has resolved, so the layout can
// hold back content below it (e.g. the footer) and avoid a layout shift
const emit = defineEmits(['ready']);
const router = useRouter();

// Follow legacy English route redirects and normalise the URL
function normalizePath(path) {
  // Treat '/juhatus/' the same as '/juhatus'
  const trimmed = path.length > 1 ? path.replace(/\/+$/, '') || '/' : path;
  return redirects[trimmed] || trimmed;
}

function applyRedirect(path) {
  const target = normalizePath(path);
  if (target !== path) {
    window.history.replaceState({}, '', target);
  }
  return target;
}

const currentPath = shallowRef(
  typeof window !== 'undefined' ? applyRedirect(window.location.pathname) : '/',
);
const CurrentComponent = shallowRef(null);
let routeRequest = 0;

// Sync with router composable's currentPath
watch(() => router.currentPath.value, (path) => {
  currentPath.value = normalizePath(path);
}, { immediate: true });

async function resolveCurrentComponent(path) {
  const request = ++routeRequest;
  applyPageMeta(props.routes[path] ? path : null);
  const routeEntry = props.routes[path] || notFound;
  if (typeof routeEntry !== 'function') {
    if (request === routeRequest) CurrentComponent.value = routeEntry || null;
  } else {
    try {
      const module = await routeEntry();
      if (request === routeRequest) CurrentComponent.value = module?.default || null;
    } catch {
      if (request === routeRequest) CurrentComponent.value = null;
    }
  }
  if (request === routeRequest) emit('ready');
}

function navigate(url) {
  url.pathname = normalizePath(url.pathname);
  window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
  window.scrollTo(0, 0);
  currentPath.value = url.pathname;
  router.currentPath.value = url.pathname;
  window.dispatchEvent(new PopStateEvent('popstate'));
}

const handlePopState = () => {
  const newPath = applyRedirect(window.location.pathname);
  currentPath.value = newPath;
  router.currentPath.value = newPath;
};

const handleClick = (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!anchor || anchor.target || anchor.hasAttribute('download')) return;

  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return;
  if (url.pathname !== window.location.pathname && !props.routes[normalizePath(url.pathname)]) return;
  if (url.pathname === window.location.pathname && url.hash) return;

  event.preventDefault();
  navigate(url);
};

onMounted(() => {
  window.addEventListener('popstate', handlePopState);
});
onBeforeUnmount(() => {
  window.removeEventListener('popstate', handlePopState);
});

watch(currentPath, resolveCurrentComponent, { immediate: true });
</script>

<template>
<component :is="CurrentComponent" v-if="CurrentComponent" />
</template>
