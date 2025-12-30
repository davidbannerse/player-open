const fs = require('fs');
const obfuscator = require('javascript-obfuscator');

const packageJson = require(__dirname + '/../package.json');
const plyrVersion = packageJson.devDependencies.plyr;

let jsContent = fs.readFileSync(__dirname + '/../node_modules/plyr/dist/plyr.js').toString();
jsContent = jsContent.replace('https://cdn.plyr.io/' + plyrVersion + '/plyr.svg', '/dsp.svg');
jsContent = jsContent.replace('https://cdn.plyr.io/static/blank.mp4', '/blank.mp4');
jsContent = jsContent.replaceAll('plyr', 'dsp');
jsContent = jsContent.replaceAll('Plyr', 'Dsp');
jsContent = obfuscator.obfuscate(jsContent).getObfuscatedCode();
fs.writeFileSync(__dirname + '/../src/dsp.js', jsContent);

let cssContent = fs.readFileSync(__dirname + '/../node_modules/plyr/dist/plyr.css').toString();
cssContent = cssContent.replaceAll('plyr', 'dsp');
fs.writeFileSync(__dirname + '/../src/assets/css/dsp.css', cssContent);

let svgContent = fs.readFileSync(__dirname + '/../node_modules/plyr/dist/plyr.svg').toString();
svgContent = svgContent.replaceAll('plyr', 'dsp');
fs.writeFileSync(__dirname + '/../src/assets/css/dsp.svg', svgContent);
