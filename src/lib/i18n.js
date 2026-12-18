import { computed, ref, shallowRef, watch } from 'vue';

const localeModules = import.meta.glob('./locales/*/*.json');
export const languageLocales = { est: 'et-EE' };

export const currentLang = ref('est');
export const currentLocale = computed(() => languageLocales[currentLang.value]);
export const text = ref({});
// Per-page translations, kept from the same load as `text`: { [lang]: { [page]: {...} } }
const pageTexts = shallowRef({});
let translationRequest = 0;

const pageNameOf = (path) => path.split('/').pop().replace(/\.json$/, '');

async function loadTranslations(lang) {
    const request = ++translationRequest;
    try {
        const translations = {};
        const matchingModules = Object.entries(localeModules).filter(([path]) =>
            path.includes(`/locales/${lang}/`),
        );
        const modules = await Promise.all(matchingModules.map(([, loader]) => loader()));
        const byPage = {};
        modules.forEach((module, i) => {
            const data = module.default || module;
            Object.assign(translations, data);
            byPage[pageNameOf(matchingModules[i][0])] = data;
        });
        if (request === translationRequest) {
            pageTexts.value = { ...pageTexts.value, [lang]: byPage };
            text.value = translations;
        }
    } catch (error) {
        console.error(`Failed to load translations for ${lang}:`, error);
        if (request === translationRequest) text.value = {};
    }
}

watch(currentLang, loadTranslations, { immediate: true });

// Returns the page's translations synchronously. They were already loaded together
// with `text` (the app renders only after that), so pages get their text on the
// first render instead of a frame later, which caused large layout shifts.
export function usePageText(pageName) {
    return computed(() => pageTexts.value[currentLang.value]?.[pageName] || {});
}

watch(currentLocale, (locale) => {
    if (typeof document !== 'undefined') document.documentElement.lang = locale;
}, { immediate: true });
