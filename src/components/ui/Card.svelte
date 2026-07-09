<script lang="ts">
  import type { Snippet } from 'svelte'

  let {
    padding = 'p-4',
    class: className = '',
    children,
  }: {
    padding?: string
    class?: string
    children: Snippet
  } = $props()
</script>

<div class="card-3d {padding} {className}">
  {@render children()}
</div>
