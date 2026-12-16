module.exports = function(config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine'],
    files: [
      'tests/js/setup.js',
      'src/js/utils.js',
      'src/js/table_of_contents.js',
      'tests/js/utils.js',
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
