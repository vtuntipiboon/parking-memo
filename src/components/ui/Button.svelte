<script lang="ts">
  import type { Snippet } from 'svelte'

  type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'

  let {
    variant = 'primary',
    type = 'button',
    disabled = false,
    fullWidth = false,
    onclick,
    children,
  }: {
    variant?: Variant
    type?: 'button' | 'submit'
    disabled?: boolean
    fullWidth?: boolean
    onclick?: (e: MouseEvent) => void
    children: Snippet
  } = $props()

  const variantClass: Record<Variant, string> = {
    primary: 'bg-yellow text-ink',
    secondary: 'bg-blue text-white',
    danger: 'bg-red text-white',
    ghost: 'bg-white text-ink',
  }
</script>

<button
  {type}
  {disabled}
  {onclick}
  class="btn-3d px-5 py-3 text-base flex items-center justify-center gap-2 {variantClass[
    variant
  ]} {fullWidth ? 'w-full' : ''}"
>
  {@render children()}
</button>
