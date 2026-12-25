// @vitest-environment happy-dom
// Pagina «Assistenti IA: profili e account» e pannello dell'assistente: si devono aprire anche quando
// nei profili salvati c'è un fornitore che è stato tolto (per esempio MiniMax): altrimenti la pagina
// andava in errore e non si apriva più.
import { describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

vi.mock('../src/io/storage', () => ({
  kvGet: async (k: string) => (k === 'aiProfiles' ? [
    { id: 'a', name: 'Claude (account)', provider: 'claude', mode: 'cli' },
    { id: 'b', name: 'MiniMax 1', provider: 'minimax', mode: 'api' },
  ] : undefined),
  kvSet: async () => { /* non serve */ },
}));

import { useStore } from '../src/model/store';
import { emptyProject } from '../src/model/project';
import { AiSettings } from '../src/ui/AiSettings';
import { AiPanel } from '../src/ui/AiPanel';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('pagina degli assistenti IA', () => {
  it('impostazioni: si apre e il profilo del fornitore tolto non c\'è più', async () => {
    useStore.getState().loadProject(emptyProject());
    useStore.getState().setDialog('aiSettings');
    const div = document.createElement('div');
    document.body.appendChild(div);
    const root = createRoot(div);
    await act(async () => { root.render(<AiSettings />); });
    expect(div.textContent).toContain('Assistenti IA');
    expect(div.textContent).toContain('Claude (account)');
    expect(div.textContent).not.toContain('MiniMax');
    await act(async () => { root.unmount(); });
  });

  it('pannello: si apre con l\'elenco dei profili', async () => {
    useStore.getState().loadProject(emptyProject());
    useStore.getState().setDialog('ai');
    const div = document.createElement('div');
    document.body.appendChild(div);
    const root = createRoot(div);
    await act(async () => { root.render(<AiPanel />); });
    expect(div.textContent).toContain('Assistente IA');
    expect(div.textContent).not.toContain('MiniMax');
    await act(async () => { root.unmount(); });
  });
});
