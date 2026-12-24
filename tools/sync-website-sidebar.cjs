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

// Keep the release check independent of the runtime, local settings and network.
if (process.argv.includes('--check')) {
  const website = path.dirname(cataloguePath);
  const read = (dir, name) => fs.readFileSync(path.join(dir, name), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const shared = [
  "assets/reader.css",
  "assets/reader.js",
  "assets/guided_curriculum.js",
  "assets/learning_support.js",
  "assets/lesson_registry.js",
  "assets/fresh_module.js",
  "assets/module_loader.js",
  "assets/readability.js",
  "assets/faith_discernment_note.js"
];
  for (const name of shared) {
    if (read(website, name) !== read(desktop, name))
      throw Error('Reader mismatch in ' + name + '. Update both copies.');
  }
  const home = read(website, 'index.html');
  const references = ['assets/reader.css', 'website.js'].map(name => {
    const ref = home.split('"').find(s => s.split('?')[0] === name);
    if (!ref) throw Error('Missing ' + name + ' in website/index.html');
    read(website, name);
    return ref;
  });
  for (const id of publicKeys) {
    if (!/^[a-z0-9_-]+$/i.test(id)) throw Error('Invalid lesson identifier ' + id);
    const html = read(website, id + '.html');
    if (!html.includes('window.INITIAL_LESSON=' + JSON.stringify(id)) ||
        !references.every(ref => html.includes('"' + ref + '"'))) {
      throw Error('Incorrect lesson ID or outdated reader in website/' + id + '.html');
    }
  }
  const registry = dir => JSON.parse(read(dir, 'assets/lesson-routes.json')).routes;
  const routes = registry(website), appRoutes = registry(desktop);
  for (const id of new Set([...Object.keys(routes), ...Object.keys(appRoutes)])) {
    const entry = routes[id];
    if (!publicKeys.has(id) || !entry || entry.module !== appRoutes[id]?.module || entry.mount !== appRoutes[id]?.mount)
      throw Error('Lesson registration mismatch for ' + id);
    if (!/^[a-z0-9_-]+\.js$/.test(entry.module) || !/^mount[A-Za-z0-9]+$/.test(entry.mount) ||
        !read(website, 'assets/' + entry.module).includes(entry.mount))
      throw Error('Missing renderer for ' + id);
  }
  console.log('Verified ' + shared.length + ' shared reader files, ' + publicKeys.size + ' direct pages and ' + Object.keys(routes).length + ' lesson registrations.');
}

