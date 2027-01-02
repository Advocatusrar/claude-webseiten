// A small stand-in for the DOM of a page, for unit tests of client code that reads and writes form controls and links
// (rechner-uebergabe.test.ts): the real HTML a component renders is parsed into elements, so the test runs on the
// markup the page delivers. It covers what that code uses and nothing more: attributes and data-*, a few selectors
// (*, tag, #id, .class, [attr], [attr="value"], :not(…), descendant), the value of text fields, the selectedness of options
// and the checkedness of radio buttons as the browser keeps them (a value no option has selects none; checking one
// radio button unchecks the others of its group), events (the own listeners, then those of the ancestors if the
// event bubbles), and location and history with the calls made to them. Content of <script>, <style> and
// <template> is no part of the tree, as in a browser.
import { entitaeten } from '../e2e/ich-form';

type Lauscher = (e: Event) => void;

const LEER = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);
const ROH = new Set(['script', 'style', 'template', 'textarea', 'title']);

export class Elem {
  readonly kinder: Elem[] = [];
  eltern: Elem | null = null;
  private readonly attribute = new Map<string, string>();
  private readonly lauscher = new Map<string, Lauscher[]>();
  /** The value of a text field once set (else its attribute), whether a radio button or option was set. */
  private wert?: string;
  private haken?: boolean;
  private gewaehlt?: boolean;
  /** Only what code writes into it (a live region); the parsed text is not kept. */
  textContent = '';

  constructor(
    readonly tagName: string,
    attrs: Record<string, string> = {},
  ) {
    for (const [n, w] of Object.entries(attrs)) this.attribute.set(n, w);
  }

  getAttribute(name: string): string | null {
    return this.attribute.get(name) ?? null;
  }
  setAttribute(name: string, wert: string): void {
    this.attribute.set(name, String(wert));
  }
  hasAttribute(name: string): boolean {
    return this.attribute.has(name);
  }
  get id(): string {
    return this.getAttribute('id') ?? '';
  }

  /** data-foo-bar as fooBar, data-foo_bar as foo_bar, as the browser names them. */
  get dataset(): Record<string, string | undefined> {
    const d: Record<string, string> = {};
    for (const [n, w] of this.attribute)
      if (n.startsWith('data-')) d[n.slice(5).replace(/-([a-z])/g, (_, b: string) => b.toUpperCase())] = w;
    return d;
  }

  addEventListener(art: string, f: Lauscher): void {
    this.lauscher.set(art, [...(this.lauscher.get(art) ?? []), f]);
  }
  dispatchEvent(e: Event): boolean {
    for (let el: Elem | null = this; el; el = e.bubbles ? el.eltern : null)
      for (const f of el.lauscher.get(e.type) ?? []) f(e);
    return true;
  }

  /** The elements below this one in document order. */
  private *unten(): Generator<Elem> {
    for (const k of this.kinder) {
      yield k;
      yield* k.unten();
    }
  }
  querySelectorAll<E = Elem>(selektor: string): E[] {
    const liste = selektor.split(',').map((s) => s.trim().split(/\s+/));
    return [...this.unten()].filter((el) => liste.some((teile) => passt(el, teile))) as E[];
  }
  querySelector<E = Elem>(selektor: string): E | null {
    return this.querySelectorAll<E>(selektor)[0] ?? null;
  }

  // --- form controls --------------------------------------------------------------------------------------------

  get type(): string {
    return this.getAttribute('type') ?? (this.tagName === 'input' ? 'text' : '');
  }
  get name(): string {
    return this.getAttribute('name') ?? '';
  }
  get min(): string {
    return this.getAttribute('min') ?? '';
  }
  get max(): string {
    return this.getAttribute('max') ?? '';
  }
  get defaultValue(): string {
    return this.getAttribute('value') ?? '';
  }
  get defaultChecked(): boolean {
    return this.hasAttribute('checked');
  }
  get options(): Elem[] {
    return this.querySelectorAll('option');
  }
  /** The chosen option: the one set last, else the one with `selected`, else the first (a select without multiple). */
  get selectedOptions(): Elem[] {
    const alle = this.options;
    if (alle.some((o) => o.gewaehlt !== undefined)) return alle.filter((o) => o.gewaehlt);
    const markiert = alle.filter((o) => o.hasAttribute('selected'));
    return markiert.length ? [markiert.at(-1)!] : alle.slice(0, 1);
  }
  get value(): string {
    if (this.tagName === 'select') return this.selectedOptions[0]?.value ?? '';
    if (this.tagName === 'option') return this.getAttribute('value') ?? '';
    return this.wert ?? this.defaultValue;
  }
  set value(v: string) {
    if (this.tagName === 'select') {
      for (const o of this.options) o.gewaehlt = false;
      const treffer = this.options.find((o) => o.value === v);
      if (treffer) treffer.gewaehlt = true;
    } else this.wert = String(v);
  }
  get checked(): boolean {
    return this.haken ?? this.defaultChecked;
  }
  set checked(an: boolean) {
    if (an && this.type === 'radio') {
      let wurzel: Elem = this;
      while (wurzel.eltern) wurzel = wurzel.eltern;
      for (const r of wurzel.querySelectorAll(`input[name="${this.name}"]`)) r.haken = false;
    }
    this.haken = an;
  }

  // --- links ----------------------------------------------------------------------------------------------------

  get hash(): string {
    return new URL(this.getAttribute('href') ?? '', 'https://seite.test/').hash;
  }
}

/** Whether the element matches the compound selectors, the last one itself, the others ancestors in this order. */
function passt(el: Elem, teile: string[]): boolean {
  if (!einfach(el, teile.at(-1)!)) return false;
  let rest = teile.length - 2;
  for (let a = el.eltern; a && rest >= 0; a = a.eltern) if (einfach(a, teile[rest])) rest--;
  return rest < 0;
}

/** One compound selector: tag, #id, .class, [attr], [attr="value"] and :not(compound). */
function einfach(el: Elem, s: string): boolean {
  const muster = /^([a-z][\w-]*|\*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]|:not\(([^()]*)\)/gy;
  let ok = true;
  let gelesen = 0;
  for (let m = muster.exec(s); m && m[0]; m = muster.exec(s)) {
    gelesen = muster.lastIndex;
    const [, tag, id, klasse, attr, wert, nicht] = m;
    if (tag !== undefined) ok &&= tag === '*' || el.tagName === tag;
    else if (id !== undefined) ok &&= el.id === id;
    else if (klasse !== undefined) ok &&= (el.getAttribute('class') ?? '').split(/\s+/).includes(klasse);
    else if (attr !== undefined) ok &&= wert === undefined ? el.hasAttribute(attr) : el.getAttribute(attr) === wert;
    else ok &&= !einfach(el, nicht);
  }
  if (gelesen !== s.length) throw new Error(`mini-dom: selector not supported: ${s}`);
  return ok;
}

/** The HTML as a tree under a root element (`#document`). */
export function parse(html: string): Elem {
  const wurzel = new Elem('#document');
  const stapel: Elem[] = [wurzel];
  const token =
    /<!--[\s\S]*?-->|<![^>]*>|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|[^<]+|</g;
  const attrRe = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (let m = token.exec(html); m; m = token.exec(html)) {
    const [roh, zu, auf, attrs] = m;
    if (zu) {
      const name = zu.toLowerCase();
      const i = stapel.findLastIndex((e) => e.tagName === name);
      if (i > 0) stapel.length = i;
      continue;
    }
    if (!auf) continue;
    const name = auf.toLowerCase();
    const werte: Record<string, string> = {};
    for (const [, n, d, e, o] of (attrs ?? '').matchAll(attrRe)) werte[n.toLowerCase()] = entitaeten(d ?? e ?? o ?? '');
    const el = new Elem(name, werte);
    el.eltern = stapel.at(-1)!;
    el.eltern.kinder.push(el);
    if (ROH.has(name)) {
      // its content is text, up to its own end tag (a template is kept out of the tree, as its content is in a browser)
      const ende = html.toLowerCase().indexOf(`</${name}`, token.lastIndex);
      token.lastIndex = ende < 0 ? html.length : ende;
      continue;
    }
    if (!LEER.has(name) && !roh.endsWith('/>')) stapel.push(el);
  }
  return wurzel;
}

/** location and history of a page at an address, with every call that changes the address. */
export function adresse(start: string) {
  let jetzt = new URL(start);
  const aufrufe: string[] = [];
  const location = {
    get hash() {
      return jetzt.hash;
    },
    get pathname() {
      return jetzt.pathname;
    },
    get search() {
      return jetzt.search;
    },
    get href() {
      return jetzt.href;
    },
    replace(u: string) {
      aufrufe.push(`location.replace(${u})`);
      jetzt = new URL(u, jetzt);
    },
    assign(u: string) {
      aufrufe.push(`location.assign(${u})`);
      jetzt = new URL(u, jetzt);
    },
  };
  const history = {
    state: null,
    length: 1,
    replaceState(_s: unknown, _t: string, u: string) {
      aufrufe.push(`history.replaceState(${u})`);
      jetzt = new URL(u, jetzt);
    },
    pushState(_s: unknown, _t: string, u: string) {
      aufrufe.push(`history.pushState(${u})`);
      jetzt = new URL(u, jetzt);
    },
  };
  return { location, history, aufrufe, jetzt: () => jetzt.href };
}
