<script lang="ts">
  import { onDestroy } from 'svelte'
  import { ArrowLeft, Trash2, ImageOff, Clock } from 'lucide-svelte'
  import Badge from '../ui/Badge.svelte'
  import MapLink from '../ui/MapLink.svelte'
  import DeleteConfirmModal from '../history/DeleteConfirmModal.svelte'
  import { getMemo, deleteMemo } from '../../lib/stores/memos'
  import { showToast } from '../../lib/stores/toast'
  import { go } from '../../lib/stores/router'
  import { formatDateTime } from '../../lib/format'
  import { imageObjectUrl, type ParkingMemo } from '../../lib/types'

  let { id }: { id: string } = $props()

  let memo = $state<ParkingMemo | null | undefined>(undefined) // undefined = loading
  let imageUrl = $state<string | null>(null)
  let confirming = $state(false)

  $effect(() => {
    let url: string | null = null
    getMemo(id).then((m) => {
      memo = m ?? null
      if (m) {
        url = imageObjectUrl(m)
        imageUrl = url
      }
    })
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  })

  onDestroy(() => {
    if (imageUrl) URL.revokeObjectURL(imageUrl)
  })

  async function confirmDelete() {
    await deleteMemo(id)
    confirming = false
    showToast('Memo deleted')
    go.history()
  }
</script>

<button
  class="mb-4 flex items-center gap-1 font-extrabold text-ink/70"
  onclick={() => go.history()}
>
  <ArrowLeft size={20} />
  Back
</button>

{#if memo === undefined}
  <p class="mt-10 text-center font-bold text-ink/40">Loading…</p>
{:else if memo === null}
  <p class="mt-10 text-center font-bold text-ink/40">This memo no longer exists.</p>
{:else}
  <div class="overflow-hidden rounded-2xl border-2 border-ink bg-bg shadow-[4px_4px_0_0_var(--color-ink)]">
    {#if imageUrl}
      <img src={imageUrl} alt="Parking spot" class="block w-full" />
    {:else}
      <div class="flex h-48 items-center justify-center text-ink/30">
        <ImageOff size={48} />
      </div>
    {/if}
  </div>

  <div class="mt-4 flex flex-wrap gap-2">
    {#if memo.level}
      <Badge color="yellow">Level: {memo.level}</Badge>
    {/if}
    {#if memo.section}
      <Badge color="blue">Section: {memo.section}</Badge>
    {/if}
  </div>

  <div class="mt-3 flex items-center gap-2 font-bold text-ink/60">
    <Clock size={16} />
    {formatDateTime(memo.createdAt)}
  </div>

  {#if memo.note}
    <div class="card-3d mt-3 p-3">
      <p class="font-bold">{memo.note}</p>
    </div>
  {/if}

  {#if memo.location}
    <div class="mt-4">
      <p class="mb-2 text-sm font-bold text-ink/60">
        {memo.location.lat.toFixed(5)}, {memo.location.lng.toFixed(5)}
        <span class="text-ink/40">(±{Math.round(memo.location.accuracy)} m)</span>
      </p>
      <MapLink location={memo.location} />
    </div>
  {/if}

  <button
    class="btn-3d mt-6 flex w-full items-center justify-center gap-2 bg-red px-5 py-3 text-white"
    onclick={() => (confirming = true)}
  >
    <Trash2 size={20} />
    Delete Memo
  </button>
{/if}

{#if confirming}
  <DeleteConfirmModal
    onConfirm={confirmDelete}
    onCancel={() => (confirming = false)}
  />
{/if}
