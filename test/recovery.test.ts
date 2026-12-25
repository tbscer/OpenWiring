// Progetto recuperato dopo un blocco (con modifiche non salvate): all'avvio l'utente viene avvisato e
// decide una volta sola; poi i comandi non chiedono più di salvare. Un progetto modificato a mano,
// invece, chiede ancora conferma prima di essere sostituito.
import { describe, it, expect } from 'vitest';
import { useStore } from '../src/model/store';
import { emptyProject } from '../src/model/project';
import { newProject } from '../src/ui/actions';

describe('recupero dopo un blocco', () => {
  it('il progetto recuperato si può sostituire senza conferma', async () => {
    useStore.getState().loadProject(emptyProject());
    useStore.getState().markRecovered();
    expect(useStore.getState().dirty).toBe(true);
    expect(useStore.getState().recovered).toBe(true);
    await newProject();
    expect(useStore.getState().project.info.name).toBe('Nuovo progetto');
    expect(useStore.getState().dirty).toBe(false);
    expect(useStore.getState().recovered).toBe(false);
  });

  it('un progetto modificato a mano chiede ancora conferma', async () => {
    useStore.getState().loadProject(emptyProject());
    useStore.getState().commit(p => { p.info.description = 'lavoro in corso'; });
    expect(useStore.getState().dirty).toBe(true);
    expect(useStore.getState().recovered).toBe(false);
    await newProject();
    // senza finestra di conferma la richiesta viene annullata: il progetto non cambia
    expect(useStore.getState().project.info.description).toBe('lavoro in corso');
  });

  it('salvare azzera anche il segno del recupero', () => {
    useStore.getState().loadProject(emptyProject());
    useStore.getState().markRecovered();
    useStore.getState().markSaved('/tmp/prova.ecad');
    expect(useStore.getState().dirty).toBe(false);
    expect(useStore.getState().recovered).toBe(false);
  });
});
