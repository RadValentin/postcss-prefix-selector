# postcss-prefix-selector

[![NPM version][npm-image]][npm-url]
[![Test coverage][coveralls-image]][coveralls-url]
[![License][license-image]][license-url]
[![Downloads][downloads-image]][downloads-url]
[![Gitpod ready-to-code][gitpod-image]][gitpod-url]

> Scope an existing stylesheet to a wrapper by prefixing its selectors.

When you embed a widget, its stylesheet might contain generic selectors like
`.title` that also match elements elsewhere on the host page. This plugin
rewrites those selectors to match only inside the widget wrapper. Host-page CSS
can still style the widget, and keyframe names stay unchanged.

## Table of Contents

- [Install](#install)
- [Usage with PostCSS](#usage-with-postcss)
- [Usage with Webpack](#usage-with-webpack)
- [Usage with Vite](#usage-with-vite)
- [Options](#options)
- [Maintainer](#maintainer)
- [Contribute](#contribute)
- [License](#license)

## Install

```sh
npm install postcss@8 postcss-prefix-selector
```

## Usage with PostCSS

For a weather widget, add a wrapper class to the widget markup. The host page
can keep using its own `.title` elements outside the wrapper:

```html
<h2 class="title">Host page title</h2>

<section class="weather-widget">
  <h2 class="title">Local forecast</h2>
  <p class="temperature">21°C</p>
</section>
```

Save this example as `scope-widget.cjs` and run `node scope-widget.cjs`:

```js
const postcss = require('postcss');
const prefixer = require('postcss-prefix-selector');

const css = `
.title {
  color: navy;
}

.temperature {
  font-weight: 600;
}
`.trim();

postcss([prefixer({ prefix: '.weather-widget' })])
  .process(css, { from: undefined })
  .then(result => console.log(result.css))
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
```

The resulting CSS matches the widget's elements, not the host page's heading:

```css
.weather-widget .title {
  color: navy;
}

.weather-widget .temperature {
  font-weight: 600;
}
```

Use `exclude` if a selector should stay unchanged, for example
`exclude: ['.visually-hidden']`.

By default, a leading `html`, `body`, or `:root` is replaced with the prefix, so
styles originally aimed at the document can apply to the wrapper. Set
`skipGlobalSelectors: true` to leave those selectors unchanged. For example,
with a `.namespace` prefix:

```css
/* Input */
:root { --bs-blue:#0d6efd; }
html { padding: 0; }
body { margin: 0; }

/* Output */
.namespace { --bs-blue:#0d6efd; }
.namespace { padding: 0; }
.namespace { margin: 0; }
```

Use a `transform` callback to override how particular selectors are rewritten.
For example, to match a `body` element with the namespace class instead of an
arbitrary wrapper, use the same imports with:

```js
const plugin = prefixer({
  prefix: '.namespace',
  transform(prefix, selector, prefixedSelector) {
    if (selector === 'body') {
      return 'body' + prefix;
    }
    return prefixedSelector;
  },
});

const css = 'body {\n  background: red;\n}';
const out = postcss([plugin]).process(css, { from: undefined }).css;
console.log(out);
```

```css
body.namespace {
  background: red;
}
```

## Usage with webpack

Use it like you'd use any other PostCSS plugin. If you also have `autoprefixer` in your webpack config then make sure that `postcss-prefix-selector` is called first. This is needed to avoid running the prefixer twice on both standard selectors and vendor specific ones (ex: `@keyframes` and `@webkit-keyframes`).

```js
module: {
  rules: [{
    test: /\.css$/,
    use: [
      require.resolve('style-loader'),
      require.resolve('css-loader'),
      {
        loader: require.resolve('postcss-loader'),
        options: {
          postcssOptions: {
            plugins: {
              "postcss-prefix-selector": {
                prefix: '.my-prefix',
                transform(prefix, selector, prefixedSelector, filePath, rule) {
                  if (selector.match(/^(html|body)/)) {
                    return selector.replace(/^([^\s]*)/, `$1 ${prefix}`);
                  }
                  
                  if (filePath.match(/node_modules/)) {
                    return selector; // Do not prefix styles imported from node_modules
                  }
                  
                  const annotation = rule.prev();
                  if (annotation?.type === 'comment' && annotation.text.trim() === 'no-prefix') {
                    return selector; // Do not prefix style rules that are preceded by: /* no-prefix */
                  }

                  return prefixedSelector;
                },
              },
              autoprefixer: {
                browsers: ['last 4 versions']
              }
            }
          }
        }
      }
    ]
  }]
}
```


## Usage with Vite

Following the same way of Webpack but for Vite:

```js
import prefixer from 'postcss-prefix-selector';
import autoprefixer from 'autoprefixer';

...

export default defineConfig({
...
  css: {
    postcss: {
      plugins: [
        prefixer({
          prefix: '.my-prefix',
          transform(prefix, selector, prefixedSelector, filePath, rule) {
            if (selector.match(/^(html|body)/)) {
              return selector.replace(/^([^\s]*)/, `$1 ${prefix}`);
            }

            if (filePath.match(/node_modules/)) {
              return selector; // Do not prefix styles imported from node_modules
            }

            const annotation = rule.prev();
            if (annotation?.type === 'comment' && annotation.text.trim() === 'no-prefix') {
              return selector; // Do not prefix style rules that are preceded by: /* no-prefix */
            }

            return prefixedSelector;
          },
        }),

        autoprefixer({}) // add options if needed
      ],
    }
  },
...
});  
```

## Options

| Name | Type | Description |
|-|-|-|
| `prefix` | `string` | This string is added before every CSS selector |
| `exclude` | `string[]` or `RegExp[]` | It's possible to avoid prefixing some selectors by passing an array of selectors |
| `transform` | `Function` | In cases where you may want to use the prefix differently for different selectors, it is possible to pass in a custom transform method |
| `ignoreFiles` | `string[]` or `RegExp[]` | List of ignored files for processing |
| `includeFiles` | `string[]` or `RegExp[]` | List of included files for processing |
| `skipGlobalSelectors` | `boolean` | Leave selectors with a leading `html`, `body`, or `:root` unchanged. Default: `false`. |

## Maintainer

This project was originally created by [@jongleberry](https://github.com/jonathanong) and is being maintained by [@RadValentin](https://github.com/RadValentin). If you have any questions, feel free to ping the latter.

## Contribute

See the [contribution guide](CONTRIBUTING.md) for what to include in a proposal
or pull request and how to run the tests.

## License

[MIT](LICENSE) © 2015-2024 Jonathan Ong.

[gitpod-image]: https://img.shields.io/badge/Gitpod-ready--to--code-blue?logo=gitpod
[gitpod-url]: https://gitpod.io/#https://github.com/RadValentin/postcss-prefix-selector
[npm-image]: https://img.shields.io/npm/v/postcss-prefix-selector.svg?style=flat-square
[npm-url]: https://npmjs.org/package/postcss-prefix-selector
[coveralls-image]: https://img.shields.io/coveralls/jonathanong/postcss-prefix-selector.svg?style=flat-square
[coveralls-url]: https://coveralls.io/r/jonathanong/postcss-prefix-selector
[license-image]: http://img.shields.io/npm/l/postcss-prefix-selector.svg?style=flat-square
[license-url]: LICENSE
[downloads-image]: http://img.shields.io/npm/dm/postcss-prefix-selector.svg?style=flat-square
[downloads-url]: https://npmjs.org/package/postcss-prefix-selector
