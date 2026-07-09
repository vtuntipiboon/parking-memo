<script lang="ts">
  import { Save } from 'lucide-svelte'
  import LocationCapture from './LocationCapture.svelte'
  import ImageCapture from './ImageCapture.svelte'
  import LabelFields from './LabelFields.svelte'
  import ParkingSignIllustration from '../illustrations/ParkingSignIllustration.svelte'
  import { saveMemo } from '../../lib/stores/memos'
  import { showToast } from '../../lib/stores/toast'
  import { go } from '../../lib/stores/router'
  import type { GeoLocation, ParkingMemo } from '../../lib/types'

  let location = $state<GeoLocation | null>(null)
  let imageBlob = $state<Blob | null>(null)
  let level = $state('')
  let section = $state('')
  let note = $state('')
  let saving = $state(false)

  const canSave = $derived(
    !!location || !!imageBlob || level.trim() !== '' || section.trim() !== '',
  )

  async function save() {
    if (!canSave || saving) return
    saving = true
    const imageData = imageBlob ? await imageBlob.arrayBuffer() : null
    const memo: ParkingMemo = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      // $state.snapshot strips the reactive proxy so the object can be
      // structured-cloned into IndexedDB (WebKit throws DataCloneError on proxies).
      location: $state.snapshot(location),
      imageData,
      imageMimeType: imageBlob ? 'image/jpeg' : '',
      level: level.trim(),
      section: section.trim(),
      note: note.trim(),
    }
    try {
      await saveMemo(memo)
      showToast('Parking spot saved!')
      go.history()
    } catch (e) {
      console.error('Failed to save memo', e)
      showToast('Could not save. Try again.', 'error')
    } finally {
      saving = false
    }
  }
</script>

<header class="mb-4 flex items-center gap-3">
  <ParkingSignIllustration size={44} />
  <div>
    <h1 class="text-2xl font-extrabold leading-tight">Spot Memo</h1>
    <p class="text-sm font-bold text-ink/50">Remember where you parked</p>
  </div>
</header>

<div class="flex flex-col gap-4">
  <LocationCapture bind:location />
  <ImageCapture bind:imageBlob />
  <LabelFields bind:level bind:section bind:note />

  <button
    class="btn-3d flex w-full items-center justify-center gap-2 bg-yellow px-5 py-4 text-lg text-ink"
    onclick={save}
    disabled={!canSave || saving}
  >
    <Save size={22} />
    <span>{saving ? 'Saving…' : 'Save Memo'}</span>
  </button>
</div>
