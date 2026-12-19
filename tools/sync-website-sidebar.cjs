const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { isDeepStrictEqual } = require('node:util');

const root = path.resolve(__dirname, '..');
const desktop = path.resolve(process.env.NEURAL_DESKTOP_ROOT || root);
const cataloguePath = path.resolve(process.env.NEURAL_WEBSITE_CATALOGUE ||
  path.join(root, 'website', 'lesson-catalogue.json'));
const app = fs.readFileSync(path.join(desktop, 'ui', 'app.js'), 'utf8');
const grouping = fs.readFileSync(path.join(desktop, 'assets', 'navigation_groups.js'), 'utf8');
const start = app.indexOf('const navGroups=');
const end = app.indexOf('const descriptions=', start);
if (start < 0 || end < 0) throw new Error('Could not find the desktop navigation definitions.');

const context = vm.createContext({ window: {} });
vm.runInContext(grouping, context, { timeout: 1000 });
const desktopGroups = JSON.parse(vm.runInContext(
  app.slice(start, end) + '\nJSON.stringify(window.partitionNeuralNavigation(navGroups).lessons)',
  context, { timeout: 1000 },
));

const catalogue = JSON.parse(fs.readFileSync(cataloguePath, 'utf8'));
const isEngine = ([title]) => title.startsWith('PUBLIC ENGINE');
const publicGroups = catalogue.groups.filter(group => !isEngine(group));
const keys = groups => new Set(groups.flatMap(([, entries]) => entries.map(([id]) => id)));
const publicKeys = keys(publicGroups);
const desktopKeys = keys(desktopGroups);
const desktopOnly = [...desktopKeys].filter(id => !publicKeys.has(id));
const websiteOnly = [...publicKeys].filter(id => !desktopKeys.has(id));
if (desktopOnly.length || websiteOnly.length) {
  throw new Error([
    'Resolve lesson availability before syncing the sidebar.',
    'Desktop only: ' + (desktopOnly.join(', ') || 'none'),
    'Website only: ' + (websiteOnly.join(', ') || 'none'),
  ].join('\n'));
}

if (isDeepStrictEqual(publicGroups, desktopGroups)) {
  console.log('Website sidebar matches all ' + publicKeys.size + ' public desktop entries.');
} else if (process.argv.includes('--check')) {
  console.error('Website sidebar is out of sync. Run node tools/sync-website-sidebar.cjs.');
  process.exitCode = 1;
} else {
  catalogue.groups = [...desktopGroups, ...catalogue.groups.filter(isEngine)];
  fs.writeFileSync(cataloguePath, JSON.stringify(catalogue) + '\n');
  console.log('Synced the website sidebar to the desktop lesson order.');
}
