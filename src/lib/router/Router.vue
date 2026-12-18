<script setup>
import { nextTick, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';
import { useRouter } from './useRouter.js';
import { applyPageMeta } from './pageMeta.js';
import { notFound } from '../../routes';
import { resolveRedirect, scrollToHash } from './redirect.js';

const props = defineProps({ routes: { type: Object, required: true } });
// Fires once the current route's component has resolved, so the layout can
// hold back content below it (e.g. the footer) and avoid a layout shift
const emit = defineEmits(['ready']);
const router = useRouter();

// Follow old-address redirects and normalise the URL
function normalizePath(path) {
  return resolveRedirect(path).path;
}

// Keep ?query and #hash, so e.g. /student.html#tiimid still points to the section.
// A redirect's own section (e.g. /contact -> /#kontakt) is used when the URL has none.
function applyRedirect({ pathname, search, hash }) {
  const { path: target, hash: targetHash } = resolveRedirect(pathname);
  const newHash = hash || targetHash;
  if (target !== pathname || newHash !== hash) {
    window.history.replaceState({}, '', `${target}${search}${newHash}`);
  }
  return target;
}

const currentPath = shallowRef(
  typeof window !== 'undefined' ? applyRedirect(window.location) : '/',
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
  if (request !== routeRequest) return;
  emit('ready');
  // Wait until the new page (and the footer, which waits for 'ready') is drawn,
  // then go to the #section in the URL
  await nextTick();
  if (request === routeRequest) scrollToHash(window.location.hash);
}

function navigate(url) {
  const { path, hash } = resolveRedirect(url.pathname);
  url.pathname = path;
  if (!url.hash) url.hash = hash;
  window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
  window.scrollTo(0, 0);
  currentPath.value = url.pathname;
  router.currentPath.value = url.pathname;
  window.dispatchEvent(new PopStateEvent('popstate'));
}

const handlePopState = () => {
  const newPath = applyRedirect(window.location);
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
