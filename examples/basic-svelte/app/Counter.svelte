<script lang="ts">
  export let start = 0;
  let count = start;
</script>

<button on:click={() => count++} style="padding: 10px 20px; font-size: 16px;">
  Island Counter: {count}
</button>
