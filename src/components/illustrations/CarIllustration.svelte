<script lang="ts">
  let { size = 200 }: { size?: number } = $props()
</script>

<svg
  width={size}
  viewBox="0 0 200 160"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  aria-hidden="true"
  style="max-width: 100%; height: auto;"
>
  <defs>
    <filter id="carShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="3" dy="4" stdDeviation="0" flood-color="#1a1a2e" flood-opacity="0.5" />
    </filter>
  </defs>

  <!-- ground shadow -->
  <ellipse cx="100" cy="132" rx="72" ry="10" fill="#1a1a2e" opacity="0.12" />

  <g filter="url(#carShadow)" stroke="#1a1a2e" stroke-width="3" stroke-linejoin="round">
    <!-- body -->
    <path
      d="M30 100 L44 66 C46 60 51 57 58 57 L142 57 C149 57 154 60 156 66 L170 100 L170 116 C170 119 168 121 165 121 L35 121 C32 121 30 119 30 116 Z"
      fill="#ffd166"
    />
    <!-- cabin -->
    <path
      d="M58 57 L68 40 C70 37 73 35 77 35 L123 35 C127 35 130 37 132 40 L142 57 Z"
      fill="#118ab2"
    />
    <!-- windows -->
    <path d="M74 54 L82 41 H98 V54 Z" fill="#e6f6fb" stroke-width="2" />
    <path d="M126 54 L118 41 H102 V54 Z" fill="#e6f6fb" stroke-width="2" />
    <!-- headlights -->
    <circle cx="40" cy="94" r="5" fill="#ffffff" stroke-width="2" />
    <circle cx="160" cy="94" r="5" fill="#ef476f" stroke-width="2" />
  </g>

  <!-- wheels -->
  <g stroke="#1a1a2e" stroke-width="3">
    <circle cx="66" cy="121" r="16" fill="#1a1a2e" />
    <circle cx="66" cy="121" r="6" fill="#f8f5f0" />
    <circle cx="134" cy="121" r="16" fill="#1a1a2e" />
    <circle cx="134" cy="121" r="6" fill="#f8f5f0" />
  </g>
</svg>
