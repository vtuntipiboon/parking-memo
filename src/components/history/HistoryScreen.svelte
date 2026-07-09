<script lang="ts">
  import { Search, MapPinPlus } from 'lucide-svelte'
  import MemoCard from './MemoCard.svelte'
  import DeleteConfirmModal from './DeleteConfirmModal.svelte'
  import CarIllustration from '../illustrations/CarIllustration.svelte'
  import { memos, deleteMemo } from '../../lib/stores/memos'
  import { showToast } from '../../lib/stores/toast'
  import { go } from '../../lib/stores/router'

  let query = $state('')
  let pendingDeleteId = $state<string | null>(null)

  const filtered = $derived(
    $memos.filter((m) => {
      const q = query.trim().toLowerCase()
      if (!q) return true
      return (
        m.level.toLowerCase().includes(q) ||
        m.section.toLowerCase().includes(q) ||
        m.note.toLowerCase().includes(q)
      )
    }),
  )

  async function confirmDelete() {
    if (!pendingDeleteId) return
    await deleteMemo(pendingDeleteId)
    pendingDeleteId = null
    showToast('Memo deleted')
  }
</script>

<header class="mb-4">
  <h1 class="text-2xl font-extrabold">History</h1>
  <p class="text-sm font-bold text-ink/50">
    {$memos.length} saved {$memos.length === 1 ? 'spot' : 'spots'}
  </p>
</header>

{#if $memos.length > 0}
  <div class="relative mb-4">
    <Search
      size={18}
      class="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40"
    />
    <input
      class="w-full rounded-xl border-2 border-ink bg-white py-2.5 pl-10 pr-3 font-bold outline-none focus:ring-2 focus:ring-yellow"
      placeholder="Search level, section, note…"
      bind:value={query}
    />
  </div>
{/if}

{#if $memos.length === 0}
  <div class="mt-10 flex flex-col items-center text-center">
    <CarIllustration size={220} />
    <h2 class="mt-4 text-lg font-extrabold">No parking spots yet</h2>
    <p class="mt-1 text-ink/50">Save your first spot to see it here.</p>
    <button
      class="btn-3d mt-5 flex items-center gap-2 bg-yellow px-5 py-3"
      onclick={() => go.capture()}
    >
      <MapPinPlus size={20} />
      New Memo
    </button>
  </div>
{:else if filtered.length === 0}
  <p class="mt-8 text-center font-bold text-ink/50">
    No memos match “{query}”.
  </p>
{:else}
  <div class="flex flex-col gap-3">
    {#each filtered as memo (memo.id)}
      <MemoCard {memo} onDelete={(id) => (pendingDeleteId = id)} />
    {/each}
  </div>
{/if}

{#if pendingDeleteId}
  <DeleteConfirmModal
    onConfirm={confirmDelete}
    onCancel={() => (pendingDeleteId = null)}
  />
{/if}
