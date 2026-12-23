// Guida per agenti di intelligenza artificiale (Markdown): come leggere, scrivere, controllare
// e modificare gli schemi di OpenWiring con il formato testo. Generata dal codice, così sintassi
// e catalogo dei simboli sono sempre quelli del programma.
// Il testo è in italiano (agentGuideIt.ts) e in cinese semplificato (agentGuideZh.ts): la lingua
// si sceglie con il secondo parametro (l'esportazione dalla finestra usa la lingua dell'interfaccia).
import type { Project, ProjectSettings, SymbolDef } from './types';
import { FRAME, COLUMNS, PAGE_W, PAGE_H, sheetOf } from './types';
import { textHelp, symbolCatalog, pagesToText } from './textFormat';
import { exampleProject } from './example';
import { PROTOCOLS } from './network';
import { railOf, plcRowY } from './fixedPos';
import { guideIt } from './agentGuideIt';
import { guideZh } from './agentGuideZh';
import { uiLang } from '../i18n/ui';

/** Lingue della guida: la cinese semplificata è l'unica traduzione, le altre restano in italiano */
export type GuideLang = 'it' | 'zh';

/** La guida segue la lingua dell'interfaccia: solo il cinese semplificato ha una traduzione */
export const guideLang = (): GuideLang => (uiLang() === 'zh' ? 'zh' : 'it');

/** Valori dinamici del testo (dimensioni, posizioni fisse, sintassi, catalogo, esempio) */
export interface GuideCtx {
  frame: { left: number; right: number; top: number; bottom: number };
  columns: number;
  /** Le colonne del foglio con le loro coordinate: «1: x 20–80 · 2: x 80–140 …» */
  columnList: string;
  pageW: number;
  pageH: number;
  sheet: { size: string; portrait: boolean };
  /** Fili in alto e in basso (le posizioni fisse del progetto) */
  top: { x0: number; x1: number; y: number; step: number };
  bottom: { x0: number; x1: number; y: number; step: number; up: boolean };
  /** Le tre quote dei fili in alto o in basso */
  railList: (r: { x0: number; x1: number; y: number; step: number }, up?: boolean) => string;
  /** Riga dei punti I/O PLC, se il progetto la usa */
  plcRow?: { y: number; outY: number; x0: number; step: number };
  syntax: string;
  catalog: string;
  exampleText: string;
  protocols: string;
}

/** library: la libreria dell'utente (cartella dei simboli), che entra nel catalogo */
export function agentGuide(project?: Project, library: SymbolDef[] = [], lang: GuideLang = 'it'): string {
  const example = exampleProject();
  const exampleText = ['luogo +Q1 "Quadro master"', '', ...pagesToText(example, { pageIds: [example.pages[1].id] }).split('\n').filter(l => !l.startsWith('#'))].join('\n').trim();
  const syntax = textHelp(lang).split('\n').map(l => l.replace(/^# ?/, '')).join('\n').trim();
  const catalog = symbolCatalog(project ?? example, library).split('\n').map(l => l.replace(/^# ?/, '')).join('\n').trim();
  const s: Partial<ProjectSettings> = project?.settings ?? {};
  const top = railOf(s, 'top'), bottom = railOf(s, 'bottom');
  const railList = (r: typeof top, up?: boolean) => [0, 1, 2].map(k => r.y + (up ? -1 : 1) * k * r.step).join(', ');
  const COL_W = (FRAME.right - FRAME.left) / COLUMNS;
  const sheet = sheetOf(s);
  const columns = Array.from({ length: COLUMNS }, (_, i) => `${i + 1}: x ${Math.round(FRAME.left + i * COL_W)}–${Math.round(FRAME.left + (i + 1) * COL_W)}`).join(' · ');
  const ctx: GuideCtx = {
    frame: { left: FRAME.left, right: FRAME.right, top: FRAME.top, bottom: FRAME.bottom },
    columns: COLUMNS,
    columnList: columns,
    pageW: PAGE_W,
    pageH: PAGE_H,
    sheet: { size: sheet.size, portrait: sheet.portrait },
    top: { x0: top.x0, x1: top.x1, y: top.y, step: top.step },
    bottom: { x0: bottom.x0, x1: bottom.x1, y: bottom.y, step: bottom.step, up: !!bottom.up },
    railList,
    plcRow: s.plcRow ? { y: s.plcRow.y, outY: plcRowY(s.plcRow, 'DO'), x0: s.plcRow.x0, step: s.plcRow.step } : undefined,
    syntax,
    catalog,
    exampleText,
    protocols: PROTOCOLS.map(p => p.name).join(', '),
  };
  return lang === 'zh' ? guideZh(ctx) : guideIt(ctx);
}
