const sass = require('sass');
const {fileURLToPath} = require('url');

const [input, ...loadPaths] = process.argv.slice(2);
const result = sass.compile(input, {
  loadPaths: loadPaths,
  logger: sass.Logger.silent,
});
console.log(JSON.stringify(result.loadedUrls
  .filter(url => url.protocol === 'file:')
  .map(fileURLToPath)));
