<script lang="ts">
  import { onDestroy } from 'svelte'
  import { Camera, RefreshCw, LoaderCircle } from 'lucide-svelte'
  import Card from '../ui/Card.svelte'
  import { resizeImage } from '../../lib/imageUtils'

  let {
    imageBlob = $bindable(null),
  }: { imageBlob: Blob | null } = $props()

  let inputEl = $state<HTMLInputElement>()
  let previewUrl = $state<string | null>(null)
  let processing = $state(false)
  let error = $state<string | null>(null)

  function setPreview(blob: Blob | null) {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    previewUrl = blob ? URL.createObjectURL(blob) : null
  }

  async function onFileChange(e: Event) {
    const input = e.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    processing = true
    error = null
    try {
      const blob = await resizeImage(file)
      imageBlob = blob
      setPreview(blob)
    } catch (err) {
      error = err instanceof Error ? err.message : 'Could not process image'
    } finally {
      processing = false
      input.value = '' // allow re-selecting the same file
    }
  }

  onDestroy(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  })
</script>

<Card>
  <div class="flex items-center gap-2 font-extrabold">
    <Camera size={20} class="text-blue" />
    <h2 class="text-lg">Photo</h2>
  </div>

  <input
    bind:this={inputEl}
    data-testid="photo-input"
    type="file"
    accept="image/*"
    capture="environment"
    class="hidden"
    onchange={onFileChange}
  />

  {#if previewUrl}
    <div class="relative mt-3 overflow-hidden rounded-xl border-2 border-ink">
      <img src={previewUrl} alt="Parking spot" class="block w-full" />
      <button
        class="btn-3d absolute bottom-2 right-2 flex items-center gap-1 bg-white px-3 py-1.5 text-sm"
        onclick={() => inputEl?.click()}
      >
        <RefreshCw size={16} />
        Change
      </button>
    </div>
  {:else}
    <button
      class="mt-3 flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/40 bg-bg py-10 font-bold text-ink/60"
      onclick={() => inputEl?.click()}
      disabled={processing}
    >
      {#if processing}
        <LoaderCircle size={32} class="animate-spin" />
        <span>Processing…</span>
      {:else}
        <Camera size={32} />
        <span>Tap to take a photo</span>
      {/if}
    </button>
  {/if}

  {#if error}
    <p class="mt-2 rounded-xl bg-red/15 px-3 py-2 text-sm font-bold text-red">
      {error}
    </p>
  {/if}
</Card>
