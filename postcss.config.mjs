export default {
  plugins: {
    '@tailwindcss/postcss': {},
    // Older phones (see `browserslist` in package.json) ignore everything inside @layer, among other things.
    'postcss-preset-env': {
      features: {
        // Handled in postcss-legacy.cjs, which also covers browsers without min()/max().
        clamp: false,
        'custom-properties': false,
        // These need extra JavaScript in the browser; the rules using them are only cosmetic.
        'focus-visible-pseudo-class': false,
        'focus-within-pseudo-class': false,
        'has-pseudo-class': false,
      },
    },
    './postcss-legacy.cjs': {},
  },
};
