// svgo with the css-what that site/package.json forces through "overrides" (8.1.0, while svgo
// 4.1.0 and css-select 6.0.0 declare css-what ^7; see the css-what override in site/CLAUDE.md).
// svgo reads selectors with css-what in two ways: directly (lib/style.js includesAttrSelector,
// plugin removeDeprecatedAttrs) and through css-select (querySelectorAll, matches). The tests run
// the plugins that evaluate selectors on small synthetic SVGs and check what they must do by the
// svgo documentation (svgo.dev/docs/plugins/inlineStyles, removeUnknownsAndDefaults) and the
// plugin sources in node_modules/svgo/plugins. Every element carries a data-t marker; svgo keeps
// data-* attributes, so the output can be checked per element.
import { createRequire } from 'node:module';
import { optimize, type Config } from 'svgo';
import { describe, expect, it } from 'vitest';

type Element = { name: string; attrs: Record<string, string> };

/** Start tags of an svgo output with their attributes; svgo always writes double quotes. */
function elements(svg: string): Element[] {
  return [...svg.matchAll(/<([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"]*")*)\s*\/?>/g)].map(([, name, attrs]) => ({
    name,
    attrs: Object.fromEntries([...attrs.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])),
  }));
}

/** The element with data-t="marker"; fails if svgo dropped it or it is not unique. */
function byMarker(svg: string, marker: string): Element {
  const found = elements(svg).filter((el) => el.attrs['data-t'] === marker);
  expect(found, `element data-t="${marker}" in ${svg}`).toHaveLength(1);
  return found[0];
}

/** The declarations of a style attribute as a map, so their order does not matter. */
function declarations(style: string | undefined): Record<string, string> {
  if (style === undefined) return {};
  return Object.fromEntries(
    style
      .split(';')
      .filter((part) => part.trim() !== '')
      .map((part) => {
        const colon = part.indexOf(':');
        return [part.slice(0, colon).trim(), part.slice(colon + 1).trim()];
      }),
  );
}

/** Text of all <style> elements without whitespace, so the check does not depend on minifying. */
const styleText = (svg: string): string =>
  [...svg.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => css.replace(/\s+/g, '')).join('');

const run = (svg: string, plugins: Config['plugins']): string => optimize(svg, { plugins }).data;

/** `:not(` nested `depth` times around `inner`; with an even depth it selects the same as `inner`. */
const nestedNot = (depth: number, inner: string): string => ':not('.repeat(depth) + inner + ')'.repeat(depth);

describe('svgo evaluates selectors with the forced css-what', () => {
  it('inlineStyles moves each rule that matches exactly one element into its style attribute', () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 20"><style>
      .box { fill: #00f }
      rect[data-kind="flame"] { stroke: #f00 }
      #grp circle { opacity: .5 }
      .lit { stroke: #0f0 }
      .lit circle { fill: #ff0 }
      rect:nth-of-type(3) { stroke-linecap: round }
      rect:not(.box):not([data-kind]) { fill: #abcdef }
      g:has(> circle) { stroke-width: 3 }
      ellipse${nestedNot(20, '.deep')} { fill: #123456 }
    </style>
    <rect data-t="box" class="box" width="10" height="10"/>
    <rect data-t="flame" data-kind="flame" x="10" width="10" height="10"/>
    <rect data-t="third" x="20" width="5" height="5"/>
    <g data-t="grp" id="grp" class="lit"><circle data-t="circle" cx="30" cy="5" r="4"/></g>
    <ellipse data-t="deep" class="deep" cx="35" cy="15" rx="2" ry="1"/>
    </svg>`;
    const out = run(svg, ['inlineStyles']);

    // class selector; the class goes, because no other selector needs it
    expect(declarations(byMarker(out, 'box').attrs.style)).toEqual({ fill: '#00f' });
    expect(byMarker(out, 'box').attrs.class).toBeUndefined();
    // attribute selector; the attribute itself stays
    expect(declarations(byMarker(out, 'flame').attrs.style)).toEqual({ stroke: '#f00' });
    expect(byMarker(out, 'flame').attrs['data-kind']).toBe('flame');
    // tree-structural pseudo-class with an argument and chained :not() with class and attribute
    expect(declarations(byMarker(out, 'third').attrs.style)).toEqual({ fill: '#abcdef', 'stroke-linecap': 'round' });
    // class selector and :has() with a relative selector; "lit" stays, because ".lit circle" passes through it
    expect(declarations(byMarker(out, 'grp').attrs.style)).toEqual({ stroke: '#0f0', 'stroke-width': '3' });
    expect(byMarker(out, 'grp').attrs.class).toBe('lit');
    // two descendant selectors, one through an id and one through a class
    expect(declarations(byMarker(out, 'circle').attrs.style)).toEqual({ fill: '#ff0', opacity: '.5' });
    // twenty nested :not() select the same as .deep
    expect(declarations(byMarker(out, 'deep').attrs.style)).toEqual({ fill: '#123456' });
    // every rule was used, so the <style> element is gone
    expect(out).not.toContain('<style');
  });

  it('inlineStyles leaves dynamic, repeated and unknown selectors in <style> and still inlines the rest', () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10"><style>
      .box { fill: #00f }
      .box:hover { fill: #0f0 }
      .twice { stroke-width: 2 }
      rect:unknown-thing { stroke: #000 }
    </style>
    <rect data-t="box" class="box" width="5" height="5"/>
    <rect data-t="one" class="twice" x="5" width="5" height="5"/>
    <rect data-t="two" class="twice" x="10" width="5" height="5"/>
    </svg>`;
    let out = '';
    expect(() => (out = run(svg, ['inlineStyles']))).not.toThrow();

    // usePseudos defaults to [""]: rules with a pseudo-class such as :hover are not inlined
    expect(declarations(byMarker(out, 'box').attrs.style)).toEqual({ fill: '#00f' });
    expect(styleText(out)).toContain('.box:hover{fill:#0f0}');
    // onlyMatchedOnce defaults to true: a rule that matches two elements stays
    expect(styleText(out)).toContain('.twice{stroke-width:2}');
    for (const marker of ['one', 'two']) {
      expect(byMarker(out, marker).attrs.style, marker).toBeUndefined();
      expect(byMarker(out, marker).attrs.class, marker).toBe('twice');
    }
    // css-select cannot evaluate an unknown pseudo-class; inlineStyles skips the rule and keeps it as it was
    expect(styleText(out)).toContain('rect:unknown-thing{stroke:#000}');
    expect(styleText(out)).not.toContain('.box{fill:#00f}');
  });

  it('removeUnknownsAndDefaults keeps a default value that an attribute selector refers to', () => {
    const shapes = `<rect data-t="a" stroke-dasharray="none" fill-opacity="1" width="5" height="5"/>
      <rect data-t="b" stroke-dasharray="none" fill-opacity="1" x="10" width="5" height="5"/>`;
    const withRule = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10"><style>[stroke-dasharray] { stroke: #f00 }</style>${shapes}</svg>`;
    const withoutRule = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10">${shapes}</svg>`;

    // alone and inside preset-default (which also runs inlineStyles, minifyStyles and removeDeprecatedAttrs)
    for (const plugins of [['removeUnknownsAndDefaults'], ['preset-default']] satisfies Config['plugins'][]) {
      const kept = run(withRule, plugins);
      const removed = run(withoutRule, plugins);
      const where = plugins.join();
      for (const marker of ['a', 'b']) {
        expect(byMarker(kept, marker).attrs['stroke-dasharray'], `${where}, ${marker}`).toBe('none');
        expect(byMarker(kept, marker).attrs['fill-opacity'], `${where}, ${marker}`).toBeUndefined();
        expect(byMarker(removed, marker).attrs['stroke-dasharray'], `${where} without rule, ${marker}`).toBeUndefined();
        expect(byMarker(removed, marker).attrs['fill-opacity'], `${where} without rule, ${marker}`).toBeUndefined();
      }
      // the rule matches two elements, so inlineStyles in preset-default leaves it in <style>
      expect(styleText(kept), where).toContain('[stroke-dasharray]{');
    }
  });

  it('the CommonJS build of svgo loads css-what, which is ESM only since 8.0', () => {
    const require = createRequire(import.meta.url);
    const svgoCjs = require('svgo') as typeof import('svgo');
    const out = svgoCjs.optimize(
      '<svg xmlns="http://www.w3.org/2000/svg"><style>rect[data-t="a"] { fill: #00f }</style><rect data-t="a" width="1" height="1"/></svg>',
      { plugins: ['inlineStyles'] },
    ).data;
    expect(declarations(byMarker(out, 'a').attrs.style)).toEqual({ fill: '#00f' });
  });
});
