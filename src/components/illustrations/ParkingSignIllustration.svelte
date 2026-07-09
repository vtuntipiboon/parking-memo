<script lang="ts">
  let { size = 40 }: { size?: number } = $props()
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 64 64"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  aria-hidden="true"
>
  <!-- shadow layer -->
  <rect x="12" y="10" width="44" height="44" rx="12" fill="#1a1a2e" />
  <!-- sign face -->
  <rect
    x="8"
    y="6"
    width="44"
    height="44"
    rx="12"
    fill="#118ab2"
    stroke="#1a1a2e"
    stroke-width="3"
  />
  <!-- letter P -->
  <path
    d="M23 17h9a8 8 0 0 1 0 16h-4v6h-5V17z M28 22v6h4a3 3 0 0 0 0-6h-4z"
    fill="#ffffff"
    stroke="#1a1a2e"
    stroke-width="2"
    stroke-linejoin="round"
  />
</svg>
