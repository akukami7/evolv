<script lang="ts">
  export let data: any;
</script>

<div style="max-width: 600px; margin: 40px auto; font-family: sans-serif;">
  <h1>Evolv + Svelte</h1>
  <p>Message from basic-svelte template: {data.message}</p>

  <!-- evolv-island -->
  <!-- Note: in actual implementation, we'd have a Counter.svelte and use it -->
  <!-- For now, we'll just demonstrate the HTML wrapper. We'll add the island shortly. -->
  <slot />
</div>
