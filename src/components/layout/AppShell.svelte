<script lang="ts">
  import { onMount } from 'svelte'
  import { route } from '../../lib/stores/router'
  import { memos } from '../../lib/stores/memos'
  import BottomNav from './BottomNav.svelte'
  import CaptureScreen from '../capture/CaptureScreen.svelte'
  import HistoryScreen from '../history/HistoryScreen.svelte'
  import MemoDetailScreen from '../detail/MemoDetailScreen.svelte'

  onMount(() => {
    memos.ensureLoaded()
  })
</script>

<div class="mx-auto flex min-h-dvh max-w-md flex-col">
  <main class="flex-1 px-4 pb-28 pt-6">
    {#if $route.name === 'history'}
      <HistoryScreen />
    {:else if $route.name === 'detail'}
      <MemoDetailScreen id={$route.id} />
    {:else}
      <CaptureScreen />
    {/if}
  </main>

  <BottomNav />
</div>
