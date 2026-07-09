<script lang="ts">
  import { fade, scale } from 'svelte/transition'
  import { Trash2 } from 'lucide-svelte'

  let {
    onConfirm,
    onCancel,
  }: { onConfirm: () => void; onCancel: () => void } = $props()
</script>

<div
  class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-6"
  transition:fade={{ duration: 150 }}
  onclick={onCancel}
  onkeydown={(e) => e.key === 'Escape' && onCancel()}
  role="button"
  tabindex="-1"
>
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div
    class="card-3d w-full max-w-xs p-5 text-center"
    transition:scale={{ duration: 150, start: 0.9 }}
    onclick={(e) => e.stopPropagation()}
    role="dialog"
    aria-modal="true"
    tabindex="-1"
  >
    <div class="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-red text-white">
      <Trash2 size={22} />
    </div>
    <h3 class="text-lg font-extrabold">Delete this memo?</h3>
    <p class="mt-1 text-sm text-ink/60">This can't be undone.</p>

    <div class="mt-4 flex gap-3">
      <button
        class="btn-3d flex-1 bg-white px-4 py-2.5"
        onclick={onCancel}
      >
        Cancel
      </button>
      <button
        class="btn-3d flex-1 bg-red px-4 py-2.5 text-white"
        onclick={onConfirm}
      >
        Delete
      </button>
    </div>
  </div>
</div>
