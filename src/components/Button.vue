<script setup>
import { followLink } from '../lib/router/link.js';

defineOptions({ inheritAttrs: false });
const props = defineProps({
  onClick: { type: Function, default: () => {} },
  // With href the button renders as a real link, so Ctrl/Cmd-click and "open in new tab" work
  href: { type: String, default: '' },
  // External links open in a new tab
  external: { type: Boolean, default: false },
});

function handleClick(event) {
  if (props.href && !props.external && !/^[a-z]+:/i.test(props.href)) {
    followLink(event, props.href);
    return;
  }
  props.onClick(event);
}
</script>

<template>
<a
  v-if="href"
  :href="href"
  :target="external ? '_blank' : undefined"
  :rel="external ? 'noopener noreferrer' : undefined"
  @click="handleClick"
  v-bind="$attrs"
  data-animation
  :class="['btn flex w-fit p-2.5', $attrs.class]"
>
  <slot />
</a>
<button
  v-else
  @click="handleClick"
  v-bind="$attrs"
  data-animation
  :class="['btn flex p-2.5', $attrs.class]"
>
  <slot />
</button>
</template>

<style>
  .btn {
    border-width: 2px;
    border-style: solid;
    border-radius: 0.2rem;
    cursor: pointer;
    align-items: center;
    white-space: nowrap;
    transition: color 200ms ease, background-color 200ms ease,
      border-color 200ms ease, transform 120ms ease, box-shadow 200ms ease;
  }

  /* Link buttons look like the <button> ones: take the same font as the global button rule
     and drop the global link weight and hover underline */
  a.btn,
  a.btn:hover {
    font: inherit;
    text-align: center;
    text-decoration: none;
  }

  .btn:active {
    transform: translateY(1px);
  }
</style>
