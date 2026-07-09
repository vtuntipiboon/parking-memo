<script lang="ts">
  import { MapPin, LoaderCircle, Crosshair } from 'lucide-svelte'
  import Card from '../ui/Card.svelte'
  import { captureLocation, isGeolocationSupported } from '../../lib/geolocation'
  import type { GeoLocation } from '../../lib/types'

  let {
    location = $bindable(null),
  }: { location: GeoLocation | null } = $props()

  let loading = $state(false)
  let error = $state<string | null>(null)
  const supported = isGeolocationSupported()

  async function capture() {
    loading = true
    error = null
    try {
      location = await captureLocation()
    } catch (e) {
      error = e instanceof Error ? e.message : 'Location error'
    } finally {
      loading = false
    }
  }
</script>

<Card>
  <div class="flex items-center gap-2 font-extrabold">
    <MapPin size={20} class="text-blue" />
    <h2 class="text-lg">Location</h2>
  </div>

  {#if location}
    <div class="mt-2 rounded-xl bg-green/20 px-3 py-2 font-bold">
      <div>📍 {location.lat.toFixed(5)}, {location.lng.toFixed(5)}</div>
      <div class="text-sm text-ink/60">
        Accuracy ±{Math.round(location.accuracy)} m
      </div>
    </div>
  {/if}

  {#if error}
    <p class="mt-2 rounded-xl bg-red/15 px-3 py-2 text-sm font-bold text-red">
      {error}
    </p>
  {/if}

  <button
    class="btn-3d mt-3 flex w-full items-center justify-center gap-2 bg-blue px-5 py-3 text-white"
    onclick={capture}
    disabled={loading || !supported}
  >
    {#if loading}
      <LoaderCircle size={20} class="animate-spin" />
      <span>Locating…</span>
    {:else}
      <Crosshair size={20} />
      <span>{location ? 'Update Location' : 'Capture Location'}</span>
    {/if}
  </button>

  {#if !supported}
    <p class="mt-2 text-center text-sm text-ink/50">
      Geolocation isn't available on this device.
    </p>
  {/if}
</Card>
