const path = require('path');
const sass = require('sass');

module.exports = function(config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine'],
    plugins: [
      'karma-jasmine',
      'karma-chrome-launcher',
      {
        'preprocessor:hotdoc-sass': ['factory', function() {
          return async function(content, file) {
            const result = await sass.compileAsync(file.originalPath, {
              loadPaths: [path.join(__dirname, 'src/css/stubs')],
              logger: sass.Logger.silent,
            });
            file.path = file.path.replace(/\.scss$/, '.css');
            return result.css;
          };
        }],
      },
    ],
    preprocessors: {
      'src/css/dark-frontend.scss': ['hotdoc-sass'],
      'tests/js/fixtures/padded-frontend.scss': ['hotdoc-sass'],
    },
    files: [
      {pattern: 'src/css/dark-frontend.scss', included: false},
      {pattern: 'tests/js/fixtures/padded-frontend.scss', included: false},
      {pattern: 'node_modules/mustache/mustache.min.js', included: false},
      {pattern: 'src/js/language_switching.js', included: false},
      {pattern: 'tests/js/fixtures/frontend.html', included: false},
      'tests/js/setup.js',
      'src/js/utils.js',
      'src/js/navbar_offset_scroller.js',
      'src/js/table_of_contents.js',
      'tests/js/utils.js',
      'tests/js/navbar_offset_scroller.js',
      'tests/js/frontend.js',
      'tests/js/table_of_contents.js',
    ],
    reporters: ['progress'],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    browsers: ['ChromeHeadless'],
    singleRun: true,
  });
};
