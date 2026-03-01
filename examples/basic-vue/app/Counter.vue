<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{ start: number }>();
const count = ref(props.start);
</script>

<template>
  <button @click="count++" style="padding: 10px 20px; font-size: 16px;">
    Island Counter: {{ count }}
  </button>
</template>
