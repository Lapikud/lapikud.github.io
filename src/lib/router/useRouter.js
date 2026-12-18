import { computed, onScopeDispose, ref } from 'vue';
import { resolveRedirect } from './redirect.js';

/**
 * Vue composable for router functionality
 * Provides reactive navigation and route management
 */
export function useRouter() {
  const currentPath = ref(typeof window !== 'undefined' ? window.location.pathname : '/');
  const currentRoute = computed(() => currentPath.value);

  /**
   * Navigate to a path (internal or external)
   * @param {string} path - The path or URL to navigate to
   * @param {Object} options - Navigation options
   * @param {boolean} options.external - Whether this is an external link
   */
  function navigate(path, options = {}) {
    const { external = false } = options;

    if (external) {
      window.open(path, '_blank', 'noopener,noreferrer');
      return;
    }

    // Same-page anchor: scroll to it instead of resolving against the site root
    if (path.startsWith('#')) {
      const target = document.getElementById(path.slice(1));
      if (target) {
        window.history.pushState({}, '', `${window.location.pathname}${window.location.search}${path}`);
        target.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const url = new URL(path, window.location.origin);
    if (url.origin !== window.location.origin) {
      window.location.assign(url.href);
      return;
    }

    const { path: target, hash } = resolveRedirect(url.pathname);
    url.pathname = target;
    if (!url.hash) url.hash = hash;
    commitNavigation(`${url.pathname}${url.search}${url.hash}`);
  }

  /**
   * Commit navigation by updating history and path
   */
  function commitNavigation(path) {
    window.history.pushState({}, '', path);
    window.scrollTo(0, 0);
    currentPath.value = path;
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  /**
   * Go back in browser history
   */
  function goBack() {
    window.history.back();
  }

  /**
   * Reload the current page
   */
  function reload() {
    window.location.reload();
  }

  /**
   * Get the current pathname
   * @returns {string} Current path
   */
  function getPath() {
    return currentPath.value;
  }

  /**
   * Get URL query parameters as an object
   * @returns {Object} Query parameters
   */
  function getQuery() {
    const params = new URLSearchParams(window.location.search);
    return Object.fromEntries(params.entries());
  }

  // Set up popstate listener for browser navigation
  if (typeof window !== 'undefined') {
    const handlePopState = () => {
      currentPath.value = window.location.pathname;
    };

    window.addEventListener('popstate', handlePopState);

    onScopeDispose(() => {
      window.removeEventListener('popstate', handlePopState);
    });
  }

  return {
    currentPath,
    currentRoute,
    navigate,
    goBack,
    reload,
    getPath,
    getQuery
  };
}
