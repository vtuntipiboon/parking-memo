<script lang="ts">
  import { onDestroy } from 'svelte'
  import { Trash2, MapPin, ImageOff } from 'lucide-svelte'
  import Badge from '../ui/Badge.svelte'
  import { go } from '../../lib/stores/router'
  import { formatDateTime } from '../../lib/format'
  import { imageObjectUrl, type ParkingMemo } from '../../lib/types'

  let {
    memo,
    onDelete,
  }: { memo: ParkingMemo; onDelete: (id: string) => void } = $props()

  const thumbUrl = $derived(imageObjectUrl(memo))

  let lastUrl: string | null = null
  $effect(() => {
    if (lastUrl && lastUrl !== thumbUrl) URL.revokeObjectURL(lastUrl)
    lastUrl = thumbUrl
  })
  onDestroy(() => {
    if (lastUrl) URL.revokeObjectURL(lastUrl)
  })
</script>

<div class="card-3d flex items-stretch gap-3 p-3" data-testid="memo-card">
  <button
    class="flex flex-1 items-center gap-3 text-left"
    data-testid="memo-open"
    onclick={() => go.detail(memo.id)}
  >
    <div
      class="flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-ink bg-bg"
    >
      {#if thumbUrl}
        <img src={thumbUrl} alt="Parking spot" class="h-full w-full object-cover" />
      {:else}
        <ImageOff size={28} class="text-ink/30" />
      {/if}
    </div>

    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap gap-1">
        {#if memo.level}
          <Badge color="yellow">L: {memo.level}</Badge>
        {/if}
        {#if memo.section}
          <Badge color="blue">S: {memo.section}</Badge>
        {/if}
        {#if !memo.level && !memo.section}
          <span class="text-sm font-bold text-ink/40">No label</span>
        {/if}
      </div>
      <div class="mt-1 text-sm font-bold text-ink/60">
        {formatDateTime(memo.createdAt)}
      </div>
      {#if memo.location}
        <div class="mt-0.5 flex items-center gap-1 text-xs text-ink/40">
          <MapPin size={12} />
          <span>±{Math.round(memo.location.accuracy)} m</span>
        </div>
      {/if}
    </div>
  </button>

  <button
    class="flex items-center justify-center rounded-xl border-2 border-ink bg-red px-3 text-white"
    aria-label="Delete memo"
    onclick={() => onDelete(memo.id)}
  >
    <Trash2 size={18} />
  </button>
</div>
