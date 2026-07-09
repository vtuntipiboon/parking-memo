<script lang="ts">
  import { MapPin, ExternalLink } from 'lucide-svelte'
  import { mapsUrl } from '../../lib/platform'
  import type { GeoLocation } from '../../lib/types'

  let { location }: { location: GeoLocation } = $props()

  const href = $derived(mapsUrl(location.lat, location.lng))
</script>

<a
  {href}
  target="_blank"
  rel="noopener noreferrer"
  class="btn-3d flex w-full items-center justify-center gap-2 bg-blue px-5 py-3 text-base text-white no-underline"
>
  <MapPin size={20} />
  <span>Open in Maps</span>
  <ExternalLink size={16} />
</a>
