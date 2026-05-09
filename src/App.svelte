<script lang="ts">
  import { formatWithStats } from './lib/format';
  import { writeText } from './lib/clipboard';

  let input = $state('');
  let trimTrailing = $state(true);
  let dedent = $state(true);
  let copyStatus = $state<'idle' | 'copied' | 'error'>('idle');

  const result = $derived(
    formatWithStats(input, {
      trimTrailingWhitespace: trimTrailing,
      dedentCommonIndent: dedent,
    }),
  );

  async function copyOutput() {
    if (!result.output) return;
    try {
      await writeText(result.output);
      copyStatus = 'copied';
      setTimeout(() => (copyStatus = 'idle'), 1200);
    } catch {
      copyStatus = 'error';
      setTimeout(() => (copyStatus = 'idle'), 2000);
    }
  }

  function clearInput() {
    input = '';
  }

  function onKeydown(event: KeyboardEvent) {
    const meta = event.metaKey || event.ctrlKey;
    if (meta && event.key === 'Enter') {
      event.preventDefault();
      copyOutput();
    } else if (event.key === 'Escape' && input) {
      event.preventDefault();
      clearInput();
    }
  }
</script>

<svelte:window on:keydown={onKeydown} />

<main>
  <header>
    <h1>Space Remover</h1>
    <p class="lead">TUIから貼り付けたテキストの末尾空白と共通インデントを取り除きます。</p>
  </header>

  <section class="options">
    <label>
      <input type="checkbox" bind:checked={trimTrailing} />
      末尾の空白を削除
    </label>
    <label>
      <input type="checkbox" bind:checked={dedent} />
      共通インデントを削除（dedent）
    </label>
  </section>

  <section class="pane">
    <div class="pane-header">
      <h2>入力</h2>
      <button type="button" onclick={clearInput} disabled={!input}>クリア (Esc)</button>
    </div>
    <textarea
      bind:value={input}
      placeholder="ここに貼り付け..."
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
    ></textarea>
  </section>

  <section class="pane">
    <div class="pane-header">
      <h2>整形結果</h2>
      <button type="button" onclick={copyOutput} disabled={!result.output}>
        {#if copyStatus === 'copied'}コピー済み{:else if copyStatus === 'error'}コピー失敗{:else}コピー (⌘/Ctrl+Enter){/if}
      </button>
    </div>
    <textarea readonly value={result.output} placeholder="（整形結果がここに表示されます）"></textarea>
  </section>

  <footer class="stats">
    {#if input}
      {result.stats.lineCount} 行 / 末尾空白除去: {result.stats.trimmedLineCount} 行 / dedent: {result.stats.dedentChars} 文字 / {result.stats.inputBytes} → {result.stats.outputBytes} bytes
    {:else}
      入力を待機中
    {/if}
  </footer>
</main>

<style>
  main {
    max-width: 960px;
    margin: 0 auto;
    padding: 1.5rem 1.25rem 2rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-height: 100vh;
  }

  header h1 {
    margin: 0;
    font-size: 1.4rem;
  }

  .lead {
    margin: 0.25rem 0 0;
    opacity: 0.7;
    font-size: 0.9rem;
  }

  .options {
    display: flex;
    gap: 1.25rem;
    flex-wrap: wrap;
    font-size: 0.9rem;
  }

  .options label {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    cursor: pointer;
  }

  .pane {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    flex: 1 1 0;
    min-height: 200px;
  }

  .pane-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .pane-header h2 {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 600;
    opacity: 0.85;
  }

  .pane-header button {
    padding: 0.3rem 0.75rem;
    border-radius: 6px;
    border: 1px solid currentColor;
    background: transparent;
    color: inherit;
    font-size: 0.85rem;
    opacity: 0.85;
  }

  .pane-header button:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  textarea {
    flex: 1;
    width: 100%;
    min-height: 180px;
    resize: vertical;
    padding: 0.75rem;
    border-radius: 8px;
    border: 1px solid rgba(127, 127, 127, 0.35);
    background: rgba(127, 127, 127, 0.08);
    color: inherit;
    line-height: 1.45;
    white-space: pre;
    overflow-wrap: normal;
    overflow-x: auto;
  }

  textarea:focus {
    outline: 2px solid #4c8bf5;
    outline-offset: 1px;
  }

  .stats {
    font-size: 0.8rem;
    opacity: 0.6;
    text-align: right;
  }
</style>
