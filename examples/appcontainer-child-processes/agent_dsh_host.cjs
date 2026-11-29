/* Headless component harness for the released DesktopHostProcess class.
 * The tested declarations are selected unchanged from the verified app.asar.
 * This exercises the real Host entry, streams, IPC readiness and shutdown;
 * it does not claim full desktop-window acceptance.
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');

const args = process.argv.slice(2);
const option = name => args[args.indexOf(name) + 1];
const desktop = path.resolve(option('--desktop'));
const scopePackage = path.resolve(option('--scope-package'));
const scopeAnalysis = require(path.join(scopePackage, 'node_modules/eslint-scope'));
const project = path.resolve(option('--project'));
const resources = path.join(desktop, 'resources');
const mainFile = path.join(resources, 'app.asar', 'lib/main.js');
const source = fs.readFileSync(mainFile, 'utf8');
const ast = acorn.parse(source, { ecmaVersion: 'latest', sourceType: 'module', ranges: true });
const declarations = new Map(), imports = new Map();
for (const statement of ast.body) {
  if (statement.type === 'ImportDeclaration') {
    for (const specifier of statement.specifiers) imports.set(specifier.local.name, { statement, specifier });
  } else if (statement.type === 'FunctionDeclaration' || statement.type === 'ClassDeclaration') {
    if (statement.id) declarations.set(statement.id.name, statement);
  } else if (statement.type === 'VariableDeclaration') {
    for (const item of statement.declarations) if (item.id.type === 'Identifier') declarations.set(item.id.name, statement);
  }
}
function identifiers(statement) {
  const program = { type: 'Program', sourceType: 'module', body: [statement],
    start: 0, end: source.length, range: [0, source.length] };
  const scopes = scopeAnalysis.analyze(program, { ecmaVersion: 2024, sourceType: 'module',
    optimistic: true, ignoreEval: true });
  return new Set(scopes.globalScope.through.map(reference => reference.identifier.name));
}
const selected = new Set(), neededImports = new Map();
// Zod's bundled global initializer is a standalone expression rather than a
// declaration. Preserve that exact released statement before its declaration.
const globalInitializer = ast.body.find(statement => statement.type === 'ExpressionStatement'
  && source.slice(statement.start, statement.end).includes('globalThis).__zod_globalConfig ??'));
if (!globalInitializer) throw new Error('Released Zod global initializer was not found');
selected.add(globalInitializer);
const pending = ['DesktopHostProcess', 'createPluginProfile'];
pending.push(...identifiers(globalInitializer));
const visited = new Set();
while (pending.length) {
  const name = pending.pop();
  if (visited.has(name)) continue;
  visited.add(name);
  if (imports.has(name)) { neededImports.set(name, imports.get(name)); continue; }
  const statement = declarations.get(name);
  if (!statement || selected.has(statement)) continue;
  selected.add(statement);
  for (const dependency of identifiers(statement)) pending.push(dependency);
}
// An unexpected UI dependency must fail the harness rather than receive a stub.
if ([...neededImports.values()].some(item => item.statement.source.value === 'electron')) {
  throw new Error('Declaration selection included Electron UI bindings; review the component extraction');
}
const emit = (event, fields = {}) => console.log(JSON.stringify({ probe: 'ac-child-process', event, ...fields }));
emit('process', { role: 'root', pid: process.pid, ppid: process.ppid, runtime: 'electron-node', versions: process.versions });
emit('implementation', { product: 'dsh-desktop', version: '0.2.2-rc.5', source: mainFile,
  sha256: createHash('sha256').update(source).digest('hex'), scope: 'headless released DesktopHostProcess API; desktop windows not tested' });
const selectedImports = [...neededImports.entries()].map(([name, item]) => {
  const { specifier, statement } = item;
  const binding = specifier.type === 'ImportDefaultSpecifier' ? name
    : specifier.type === 'ImportNamespaceSpecifier' ? `* as ${name}`
      : `{ ${specifier.imported.name} as ${name} }`;
  return `import ${binding} from ${JSON.stringify(statement.source.value)};`;
});
const code = selectedImports.join('\n') + '\n' + [...selected].sort((a, b) => a.start - b.start)
  .map(statement => source.slice(statement.start, statement.end)).join('\n')
  + '\nexport { DesktopHostProcess, createPluginProfile };';
const vendorRequire = createRequire(path.join(resources, 'app.asar/package.json'));
let host;
(async () => {
  try {
    const module = new vm.SourceTextModule(code, {
      identifier: pathToFileURL(mainFile).href,
      initializeImportMeta(meta) { meta.url = pathToFileURL(mainFile).href; },
    });
    await module.link(async specifier => {
      const namespace = specifier.startsWith('node:') ? await import(specifier)
        : await import(pathToFileURL(vendorRequire.resolve(specifier)).href);
      const names = Object.keys(namespace);
      return new vm.SyntheticModule(names, function () {
        for (const name of names) this.setExport(name, namespace[name]);
      });
    });
    await module.evaluate();
    fs.mkdirSync(project, { recursive: true });
    module.namespace.createPluginProfile(project);
    host = new module.namespace.DesktopHostProcess(path.join(desktop, 'DeepSeek Harness.exe'),
      path.join(resources, 'app.asar/dsh'), project, undefined, process.env,
      error => emit('host_failure', { message: error.message }),
      path.join(resources, 'runtime/primary-runtime'));
    emit('entry', { name: 'DesktopHostProcess.start' });
    let timer;
    try {
      const ready = await Promise.race([host.start(), new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Host readiness watchdog expired')), 30000);
      })]);
      emit('agent_output', { url: ready.url, runId: host.runId });
      if (!ready.url.startsWith('http://127.0.0.1:')) throw new Error('Host returned an unexpected readiness URL');
      emit('process', { role: 'host', pid: host.child.pid });
      host.child.on('message', message => emit('host_ipc', { type: message?.type }));
      emit('agent_output', { quitInspection: await host.inspectQuit() });
    } finally { clearTimeout(timer); }
    await host.stop(true);
    emit('result', { case: 'dsh-host', status: 'pass', details: { ipc_ready: true, graceful_shutdown: true,
      scope: 'headless DesktopHostProcess API and real packaged Host; desktop windows not tested' } });
  } catch (error) {
    emit('result', { case: 'dsh-host', status: 'fail', error_type: error.name, message: error.message, stack: error.stack,
      host_stderr: host?.stderr });
    process.exitCode = 1;
  } finally {
    if (host?.child) await host.stop().catch(error => emit('cleanup_error', { message: error.message }));
  }
})();
