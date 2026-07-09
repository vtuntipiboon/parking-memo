<script lang="ts">
  import type { Snippet } from 'svelte'

  type Color = 'yellow' | 'blue' | 'green' | 'red'

  let {
    color = 'yellow',
    children,
  }: {
    color?: Color
    children: Snippet
  } = $props()

  const colorClass: Record<Color, string> = {
    yellow: 'bg-yellow text-ink',
    blue: 'bg-blue text-white',
    green: 'bg-green text-ink',
    red: 'bg-red text-white',
  }
</script>

<span class="badge-3d {colorClass[color]}">
  {@render children()}
</span>
