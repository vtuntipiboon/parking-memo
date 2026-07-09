<script lang="ts">
  import { MapPinPlus, History, Download } from 'lucide-svelte'
  import { route, go } from '../../lib/stores/router'
  import { canInstall, promptInstall } from '../../lib/stores/install'

  const isActive = (name: string) => $route.name === name
</script>

<nav
  class="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-white pb-safe"
>
  <div class="mx-auto flex max-w-md items-stretch justify-around px-2 pt-2">
    <button
      data-testid="nav-capture"
      class="flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 font-bold {isActive(
        'capture',
      )
        ? 'text-ink'
        : 'text-ink/40'}"
      onclick={() => go.capture()}
    >
      <MapPinPlus size={24} />
      <span class="text-xs">New</span>
    </button>

    <button
      data-testid="nav-history"
      class="flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 font-bold {isActive(
        'history',
      ) || isActive('detail')
        ? 'text-ink'
        : 'text-ink/40'}"
      onclick={() => go.history()}
    >
      <History size={24} />
      <span class="text-xs">History</span>
    </button>

    {#if $canInstall}
      <button
        class="flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 font-bold text-blue"
        onclick={() => promptInstall()}
      >
        <Download size={24} />
        <span class="text-xs">Install</span>
      </button>
    {/if}
  </div>
</nav>
