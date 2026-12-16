const postcss = require('postcss');
const assert = require('assert');
const fs = require('fs');
const prefixer = require('../index.js');
const postcssNested = require('postcss-nested');

it('should not make changes if no options are set', function () {
  const out = postcss().use(prefixer()).process(getFixtureContents('single-selector.css')).css;
  const expected = getFixtureContents('single-selector.css');

  assert.equal(out, expected);
});

it('should not make changes if no prefix is set', function () {
  const out = postcss().use(prefixer({})).process(getFixtureContents('single-selector.css')).css;
  const expected = getFixtureContents('single-selector.css');

  assert.equal(out, expected);
});

it('should prefix a selector', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
      })
    )
    .process(getFixtureContents('single-selector.css')).css;

  const expected = getFixtureContents('single-selector.expected.css');

  assert.equal(out, expected);
});

it('should prefix a group of selectors', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
      })
    )
    .process(getFixtureContents('group-selectors.css')).css;

  const expected = getFixtureContents('group-selectors.expected.css');

  assert.equal(out, expected);
});

it('should avoid prefixing excluded selectors', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        exclude: ['body', '.a *:not(.b)', /class-/],
      })
    )
    .process(getFixtureContents('exclude-selectors.css')).css;

  const expected = getFixtureContents('exclude-selectors.expected.css');

  assert.equal(out, expected);
});

it('should skip @keyframes selectors', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
      })
    )
    .process(getFixtureContents('keyframes.css')).css;

  const expected = getFixtureContents('keyframes.expected.css');

  assert.equal(out, expected);
});

it('should support an additional callback for prefix transformation', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello',
        transform(prefix, selector, prefixedSelector, filePath, rule) {
          if (selector === 'body') {
            return `body${prefix}`;
          }

          return prefixedSelector;
        },
      })
    )
    .process(getFixtureContents('transform.css')).css;

  const expected = getFixtureContents('transform.expected.css');

  assert.equal(out, expected);
});

it('should support an additional callback for prefix transformation to check a node before the rule', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello',
        transform(prefix, selector, prefixedSelector, filePath, rule) {
          const annotation = rule.prev();
          if (annotation?.type === 'comment' && annotation.text.trim() === 'no-prefix') {
            return selector;
          }

          return prefixedSelector;
        },
      })
    )
    .process(getFixtureContents('transform-by-rule.css')).css;

  const expected = getFixtureContents('transform-by-rule.expected.css');

  assert.equal(out, expected);
});

it('should support an additional callback for prefix transformation to check a node at root', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello',
        transform(prefix, selector, prefixedSelector, filePath, rule) {
          const root = rule.root();
          if (
            root.first.type === 'comment' &&
            root.first.text.trim() === 'no-prefix-for:' + selector
          ) {
            return selector;
          }

          return prefixedSelector;
        },
      })
    )
    .process(getFixtureContents('transform-by-rule-root.css')).css;

  const expected = getFixtureContents('transform-by-rule-root.expected.css');

  assert.equal(out, expected);
});

it('should not prefix selectors in ignored file', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        ignoreFiles: ['ignore-files.css'],
      })
    )
    .process(getFixtureContents('ignore-files.css'), {
      from: 'ignore-files.css',
    }).css;

  const expected = getFixtureContents('ignore-files.expected.css');

  assert.equal(out, expected);
});

it('should not prefix selectors in ignored file (regex)', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        ignoreFiles: [/ignore-(\w+).css/],
      })
    )
    .process(getFixtureContents('ignore-files.css'), {
      from: 'ignore-files.css',
    }).css;

  const expected = getFixtureContents('ignore-files.expected.css');

  assert.equal(out, expected);
});

it('should prefix selectors in unignored files', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        ignoreFiles: ['ignore-files.css'],
      })
    )
    .process(getFixtureContents('single-selector.css'), {
      from: 'single-selector.css',
    }).css;

  const expected = getFixtureContents('single-selector.expected.css');

  assert.equal(out, expected);
});

it('should prefix selectors in unignored files (regex)', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        ignoreFiles: [/ignore-(\w+).css/],
      })
    )
    .process(getFixtureContents('single-selector.css'), {
      from: 'single-selector.css',
    }).css;

  const expected = getFixtureContents('single-selector.expected.css');

  assert.equal(out, expected);
});

it('should prefix selectors in included file', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        includeFiles: ['include-files.css'],
      })
    )
    .process(getFixtureContents('include-files.css'), {
      from: 'include-files.css',
    }).css;

  const expected = getFixtureContents('include-files.expected.css');

  assert.equal(out, expected);
});

it('should prefix selectors in included file (regex)', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        includeFiles: [/include-(\w+).css/],
      })
    )
    .process(getFixtureContents('include-files.css'), {
      from: 'include-files.css',
    }).css;

  const expected = getFixtureContents('include-files.expected.css');

  assert.equal(out, expected);
});

it('should work as expected when included array is empty', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        includeFiles: [],
      })
    )
    .process(getFixtureContents('include-files.css'), {
      from: 'include-files.css',
    }).css;

  const expected = getFixtureContents('include-files.expected.css');

  assert.equal(out, expected);
});

it('should work as expected when included two items and more in array', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        includeFiles: ['include-files.css', /single-selector.(\w+)/, 'undefined.css'],
      })
    )
    .process(getFixtureContents('include-files.css'), {
      from: 'include-files.css',
    }).css;

  const expected = getFixtureContents('include-files.expected.css');

  assert.equal(out, expected);
});

it('should not prefix selectors in unincluded files', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        includeFiles: ['include-files.css'],
      })
    )
    .process(getFixtureContents('single-selector.css'), {
      from: 'single-selector.css',
    }).css;

  const expected = getFixtureContents('single-selector.css');

  assert.equal(out, expected);
});

it('should not prefix selectors in unincluded files (regex)', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello ',
        includeFiles: [/include-(\w+).css/],
      })
    )
    .process(getFixtureContents('single-selector.css'), {
      from: 'single-selector.css',
    }).css;

  const expected = getFixtureContents('single-selector.css');

  assert.equal(out, expected);
});

it('should use custom symbol between prefix and selector. Use empty to glue', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello',
        transform(prefix, selector) {
          return prefix + selector;
        },
      })
    )
    .process(getFixtureContents('between-symbol-selector.css')).css;

  const expected = getFixtureContents('between-symbol-selector.expected.css');

  assert.equal(out, expected);
});

it('should prefix a selector. Use ".hello .world"', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.hello .world',
      })
    )
    .process(getFixtureContents('single-long-selector.css')).css;

  const expected = getFixtureContents('single-long-selector.expected.css');

  assert.equal(out, expected);
});

it('should prefix postcss nested selectors', () => {
  const out = postcss()
    .use(postcssNested)
    .use(prefixer({ prefix: '.stuff' }))
    .process(getFixtureContents('nested-selectors.postcss')).css;

  const expected = getFixtureContents('nested-selectors.expected.css');

  assert.equal(out, expected);
});

it('should prefix pseudo-classes', () => {
  const out = postcss()
    .use(prefixer({ prefix: '.prefix' }))
    .process(getFixtureContents('pseudo-classes.css')).css;

  const expected = getFixtureContents('pseudo-classes.expected.css');
  assert.equal(out, expected);
});

it('should replace :root, body and html with the prefix', () => {
  const out = postcss()
    .use(prefixer({ prefix: '.prefix' }))
    .process(getFixtureContents('global-selectors.css')).css;

  const expected = getFixtureContents('global-selectors.expected.css');
  assert.equal(out, expected);
});

it('preserves selectors and attribute values that follow a global selector', () => {
  const css = 'html body .body, :root .html, body[data-layout="body"], body/* theme */ .card {}';
  const result = postcss([prefixer({ prefix: '.prefix' })]).process(css, { from: undefined });

  assert.deepEqual(result.root.first.selectors, [
    '.prefix .body',
    '.prefix .html',
    '.prefix[data-layout="body"]',
    '.prefix .card',
  ]);
});

it('scopes lookalike names when global selectors are skipped', () => {
  const css = 'html-panel, bodyguard, :rooted .card, html|body, body {}';
  const result = postcss([prefixer({ prefix: '.prefix', skipGlobalSelectors: true })]).process(
    css,
    { from: undefined }
  );

  assert.deepEqual(result.root.first.selectors, [
    '.prefix html-panel',
    '.prefix bodyguard',
    '.prefix :rooted .card',
    '.prefix html|body',
    'body',
  ]);
});

it('keeps the prefix literal when replacing a global selector', () => {
  const prefix = '[data-scope="$&"]';
  const result = postcss([prefixer({ prefix })]).process('body .card {}', { from: undefined });

  assert.deepEqual(result.root.first.selectors, [`${prefix} .card`]);
});

it('should skip global selectors when option is enabled', () => {
  const out = postcss()
    .use(
      prefixer({
        prefix: '.prefix',
        skipGlobalSelectors: true,
      })
    )
    .process(getFixtureContents('global-selectors.css')).css;

  const expected = getFixtureContents('global-selectors.css');
  assert.equal(out, expected);
});

function getFixtureContents(name) {
  return fs.readFileSync(`test/fixtures/${name}`, 'utf8').trim();
}
