<script setup lang="ts">
import Counter from './Counter.vue';
import { defineProps } from 'vue';

const props = defineProps<{ data: any }>();
</script>

<template>
  <div style="max-width: 600px; margin: 40px auto; font-family: sans-serif;">
    <h1>Evolv + Vue</h1>
    <p>Message from basic-vue template: {{ data.message }}</p>

    <!-- evolv-island -->
    <Counter :start="data.count" />
  </div>
</template>
