<script lang="ts">
  import { fly } from 'svelte/transition'
  import { CircleCheck, CircleAlert } from 'lucide-svelte'
  import { toast } from '../../lib/stores/toast'
</script>

{#if $toast}
  {#key $toast.id}
    <div
      class="fixed left-1/2 top-4 z-50 -translate-x-1/2"
      transition:fly={{ y: -24, duration: 200 }}
    >
      <div
        class="card-3d flex items-center gap-2 px-4 py-2 font-bold {$toast.kind ===
        'error'
          ? 'bg-red text-white'
          : 'bg-green text-ink'}"
      >
        {#if $toast.kind === 'error'}
          <CircleAlert size={20} />
        {:else}
          <CircleCheck size={20} />
        {/if}
        <span>{$toast.text}</span>
      </div>
    </div>
  {/key}
{/if}
