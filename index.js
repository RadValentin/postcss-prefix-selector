const leadingGlobalSelector = /^(?:(?:html|:root)(?:\s+body)?|body)(?=$|[\s.#:>+~]|\[|\/\*)/;

/**
 * @type {import('postcss').PluginCreator<{
 *  prefix: string,
 *  exclude?: ReadonlyArray<string | RegExp>,
 *  transform?: (prefix: string, selector: string, prefixedSelector: string, filePath: string | undefined, rule: import('postcss').Rule) => string
 *  ignoreFiles?: ReadonlyArray<string|RegExp>,
 *  includeFiles?: ReadonlyArray<string|RegExp>,
 *  skipGlobalSelectors?: boolean
 * }>}
 */
const prefixPlugin = options => {
  // If options isn't set or prefix not provided, do nothing.
  if (!options || !isObj(options) || !options.prefix) {
    return {
      postcssPlugin: 'postcss-prefix-selector',
    };
  }

  const prefix = options.prefix;
  const prefixWithSpace = /\s+$/.test(prefix) ? prefix : `${prefix} `;
  const ignoreFiles = options.ignoreFiles ? [].concat(options.ignoreFiles) : [];
  const includeFiles = options.includeFiles ? [].concat(options.includeFiles) : [];

  return {
    postcssPlugin: 'postcss-prefix-selector',
    prepare(result) {
      const root = result.root;
      const file = root.source.input.file;

      // Skip ignored or non included files
      if (ignoreFiles.length && file && isFileInArray(file, ignoreFiles)) {
        return;
      } else if (includeFiles.length && file && !isFileInArray(file, includeFiles)) {
        return;
      }

      return {
        Rule(rule, { result }) {
          const keyframeRules = [
            'keyframes',
            '-webkit-keyframes',
            '-moz-keyframes',
            '-o-keyframes',
            '-ms-keyframes',
          ];

          if (rule.parent && keyframeRules.includes(rule.parent.name)) {
            return;
          }

          rule.selectors = rule.selectors.map(selector => {
            if (options.exclude && excludeSelector(selector, options.exclude)) {
              return selector;
            }

            if (options.transform) {
              return options.transform(
                prefix,
                selector,
                prefixWithSpace + selector,
                root.source.input.file,
                rule
              );
            }

            // replace :root, body, html with the prefix
            const globalMatch = leadingGlobalSelector.exec(selector);
            if (globalMatch) {
              if (options.skipGlobalSelectors) {
                return selector;
              }

              return prefix + selector.slice(globalMatch[0].length);
            }

            return prefixWithSpace + selector;
          });
        },
      };
    },
  };
};

function isFileInArray(file, arr) {
  return arr.some(ruleOrString => {
    if (ruleOrString instanceof RegExp) {
      return ruleOrString.test(file);
    }

    return file.includes(ruleOrString);
  });
}

function excludeSelector(selector, excludeArr) {
  return excludeArr.some(excludeRule => {
    if (excludeRule instanceof RegExp) {
      return excludeRule.test(selector);
    }

    return selector === excludeRule;
  });
}

function isObj(obj) {
  return Object.prototype.toString.call(obj) === '[object Object]';
}

prefixPlugin.postcss = true;

module.exports = prefixPlugin;
