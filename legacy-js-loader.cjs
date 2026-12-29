// Next.js only converts this project's own code for the browsers in `browserslist`; its runtime and other
// packages ship newer syntax that stops the page on older phones. This converts those files too.
const { transform } = require('next/dist/build/swc');

module.exports = function legacyJsLoader(source) {
  const done = this.async();
  transform(source, {
    filename: this.resourcePath,
    isModule: 'unknown',
    sourceMaps: false,
    jsc: { target: 'es2017', parser: { syntax: 'ecmascript' } },
  }).then(result => done(null, result.code), done);
};
