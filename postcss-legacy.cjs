// Adds fallbacks for older browsers that postcss-preset-env does not cover. Browsers use the last value they
// understand, so current ones keep the original declaration.
const { atRule, list, rule: cssRule } = require('postcss');

const VIEWPORT_UNIT = /(\d)[sdl]v([hw])\b/g;

/** Replaces each clamp()/min()/max() in `value` using `pick(name, args)`. */
function replaceMath(value, pick) {
  const match = /(^|[^\w-])(clamp|min|max)\(/.exec(value);
  if (!match) return value;
  const start = match.index + match[1].length;
  const open = start + match[2].length;
  let depth = 0;
  let end = open;
  for (; end < value.length; end++) {
    if (value[end] === '(') depth++;
    if (value[end] === ')' && --depth === 0) break;
  }
  const args = list.comma(value.slice(open + 1, end)).map(arg => replaceMath(arg, pick));
  return value.slice(0, start) + pick(match[2], args) + replaceMath(value.slice(end + 1), pick);
}

const withoutMath = value => replaceMath(value, (name, args) => {
  if (name === 'clamp') return args[0];
  const plain = args.filter(arg => !arg.includes('env('));
  return plain.find(arg => /%|v[hw]/.test(arg)) ?? plain[0] ?? args[0];
});
const withoutClamp = value => replaceMath(value, (name, args) => (
  name === 'clamp' ? `max(${args[0]}, min(${args[1]}, ${args[2]}))` : `${name}(${args.join(', ')})`
));

module.exports = () => ({
  postcssPlugin: 'wedding-legacy',
  OnceExit(root) {
    // Tailwind only sets its --tw-* defaults for some browsers without @property; old Chrome needs them too.
    root.walkAtRules('supports', rule => {
      if (rule.params.includes('margin-trim')) rule.replaceWith(rule.nodes);
    });

    // One unknown pseudo-element invalidates the whole selector list, so give ::backdrop its own rule.
    root.walkRules(rule => {
      const backdrop = rule.selectors.filter(selector => selector.includes('::backdrop'));
      if (!backdrop.length || backdrop.length === rule.selectors.length) return;
      rule.cloneAfter({ selectors: backdrop });
      rule.selectors = rule.selectors.filter(selector => !selector.includes('::backdrop'));
    });

    root.walkDecls('inset', decl => {
      const [top, right = top, bottom = top, left = right] = list.space(decl.value);
      decl.replaceWith(Object.entries({ top, right, bottom, left }).map(([prop, value]) => decl.clone({ prop, value })));
    });

    root.walkDecls(decl => {
      if (decl.prop.startsWith('--')) return;
      if (/^overflow/.test(decl.prop) && decl.value === 'clip') decl.cloneBefore({ value: 'hidden' });

      // Next's CSS minifier keeps only the last of several padding/margin values, so these fallbacks need a
      // rule of their own. max(a, min(b, c)) is the same as clamp(a, b, c).
      if (/^(padding|margin)/.test(decl.prop)) {
        const plain = withoutMath(decl.value);
        if (plain === decl.value) return;
        decl.value = withoutClamp(decl.value);
        const fallback = cssRule({ selector: decl.parent.selector }).append(decl.clone({ value: plain }));
        decl.parent.after(atRule({ name: 'supports', params: 'not (width: max(1px, 2px))' }).append(fallback));
        return;
      }

      const viewport = decl.value.replace(VIEWPORT_UNIT, '$1v$2');
      const fallbacks = [withoutMath(viewport), withoutClamp(viewport), viewport];
      new Set(fallbacks.filter(value => value !== decl.value)).forEach(value => decl.cloneBefore({ value }));
    });
  },
});
module.exports.postcss = true;
