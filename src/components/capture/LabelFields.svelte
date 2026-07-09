<script lang="ts">
  import { Tag } from 'lucide-svelte'
  import Card from '../ui/Card.svelte'

  let {
    level = $bindable(''),
    section = $bindable(''),
    note = $bindable(''),
  }: { level: string; section: string; note: string } = $props()

  const fieldClass =
    'mt-1 w-full rounded-xl border-2 border-ink bg-bg px-3 py-2 font-bold outline-none focus:bg-white focus:ring-2 focus:ring-yellow'
</script>

<Card>
  <div class="flex items-center gap-2 font-extrabold">
    <Tag size={20} class="text-blue" />
    <h2 class="text-lg">Label</h2>
  </div>

  <div class="mt-3 flex gap-3">
    <label class="flex-1">
      <span class="text-sm font-bold text-ink/70">Level</span>
      <input
        data-testid="level-input"
        class={fieldClass}
        placeholder="B2"
        maxlength="8"
        bind:value={level}
      />
    </label>
    <label class="flex-1">
      <span class="text-sm font-bold text-ink/70">Section</span>
      <input
        data-testid="section-input"
        class={fieldClass}
        placeholder="A-12"
        maxlength="10"
        bind:value={section}
      />
    </label>
  </div>

  <label class="mt-3 block">
    <span class="text-sm font-bold text-ink/70">Note (optional)</span>
    <textarea
      data-testid="note-input"
      class="{fieldClass} resize-none"
      rows="2"
      placeholder="e.g. near the elevator"
      maxlength="140"
      bind:value={note}
    ></textarea>
  </label>
</Card>
