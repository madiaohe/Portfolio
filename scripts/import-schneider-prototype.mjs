import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Read-only import of the Schneider Electric HMI prototype into a self-contained static snapshot.
const sourceRoot = process.argv[2];
if (!sourceRoot)
  throw new Error(
    'Usage: node scripts/import-schneider-prototype.mjs <project-directory>',
  );

const resolvedSource = path.resolve(sourceRoot);
const target = fileURLToPath(
  new URL('../public/prototypes/schneider-electric/', import.meta.url),
);

const ALLOWED_RESOLUTIONS = [
  '1920x1080',
  '1366x768',
  '1280x800',
  '1024x600',
  '800x480',
  '480x272',
];

const PORTFOLIO_BRIDGE_SOURCE = `import { useHmiStore } from './store/useHmiStore';
import type { ResolutionId } from './types/hmi';

const ALLOWED_RESOLUTIONS = new Set<ResolutionId>(${JSON.stringify(ALLOWED_RESOLUTIONS)});
const ARTBOARD_SHADOW = '0 18px 48px rgba(15, 23, 30, 0.22), 0 3px 10px rgba(15, 23, 30, 0.1)';

// Start in embedded presentation mode: hide upstream simulator chrome and lock fit scaling.
useHmiStore.setState({
  showSimBar: false,
  fitToScreen: true,
  resolution: '1920x1080',
  brightness: 100,
});

let boundsFrame = 0;
let lastBoundsKey = '';
let observedArtboard: Element | null = null;
let observedWrapper: Element | null = null;
const resizeObserver = new ResizeObserver(() => scheduleArtboardReport());
resizeObserver.observe(document.documentElement);

function findArtboard() {
  return document.querySelector('[data-portfolio-artboard]');
}

function attachArtboardObserver() {
  const el = findArtboard();
  const wrapper = el?.parentElement ?? null;
  if (el && el !== observedArtboard) {
    if (observedArtboard) resizeObserver.unobserve(observedArtboard);
    observedArtboard = el;
    resizeObserver.observe(el);
  }
  if (wrapper && wrapper !== observedWrapper) {
    if (observedWrapper) resizeObserver.unobserve(observedWrapper);
    observedWrapper = wrapper;
    resizeObserver.observe(wrapper);
  }
  return el;
}

function reportArtboard(force = false) {
  cancelAnimationFrame(boundsFrame);
  boundsFrame = requestAnimationFrame(() => {
    const el = attachArtboardObserver();
    if (!el || !window.innerWidth || !window.innerHeight) return;
    const { x, y, width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    const borderRadius = getComputedStyle(el).borderRadius || '0px';
    const key = [x, y, width, height].map((n) => n.toFixed(2)).join(',') + ':' + borderRadius;
    if (!force && key === lastBoundsKey) return;
    lastBoundsKey = key;
    window.parent.postMessage(
      {
        channel: 'portfolio-prototype',
        type: 'artboard',
        value: {
          x,
          y,
          width,
          height,
          shadow: ARTBOARD_SHADOW,
          borderRadius,
        },
      },
      window.location.origin,
    );
  });
}

function scheduleArtboardReport(force = false) {
  reportArtboard(force);
  requestAnimationFrame(() => reportArtboard(force));
}

const domObserver = new MutationObserver(() => {
  scheduleArtboardReport();
});
domObserver.observe(document.documentElement, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['style', 'data-resolution'],
});

useHmiStore.subscribe((state, prev) => {
  if (state.resolution !== prev.resolution) {
    scheduleArtboardReport();
  }
});

window.addEventListener('resize', scheduleArtboardReport);
window.visualViewport?.addEventListener('resize', scheduleArtboardReport);

window.addEventListener(
  'keydown',
  (event) => {
    if (event.key !== 'Escape') return;
    const state = useHmiStore.getState();
    const hasModal =
      Boolean(state.keyboardSession) ||
      Boolean(state.pendingNavigation) ||
      state.runtimeModalOpen ||
      state.saveDialogState !== 'idle';
    if (!hasModal) {
      window.parent.postMessage(
        { channel: 'portfolio-prototype', type: 'escape' },
        window.location.origin,
      );
    }
  },
  true,
);

window.addEventListener('message', (event) => {
  if (
    event.source !== window.parent ||
    event.origin !== window.location.origin
  ) {
    return;
  }
  const message = event.data;
  if (message?.channel !== 'portfolio-prototype') return;

  if (message.type === 'initialize') {
    window.parent.postMessage(
      { channel: 'portfolio-prototype', type: 'ready' },
      window.location.origin,
    );
    scheduleArtboardReport(true);
  }

  if (
    message.type === 'background' &&
    typeof message.value === 'string' &&
    CSS.supports('color', message.value)
  ) {
    document.documentElement.style.setProperty(
      'background',
      message.value,
      'important',
    );
  }

  if (message.type === 'language') {
    const nextLang = message.value === 'zh' ? '1 简体中文' : '0 English';
    useHmiStore.setState({ systemLanguage: nextLang });
  }

  if (
    message.type === 'resolution' &&
    typeof message.value === 'string' &&
    ALLOWED_RESOLUTIONS.has(message.value as ResolutionId)
  ) {
    useHmiStore.getState().setResolution(message.value as ResolutionId);
    scheduleArtboardReport();
  }
});
`;

async function listFiles(root, directory = '') {
  const entries = await readdir(path.join(root, directory), {
    withFileTypes: true,
  });
  const result = [];
  for (const entry of entries) {
    const relative = directory ? path.join(directory, entry.name) : entry.name;
    if (entry.isDirectory()) {
      result.push(...(await listFiles(root, relative)));
    } else {
      result.push(relative);
    }
  }
  return result.sort((a, b) => a.localeCompare(b));
}

const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'schneider-hmi-import-'));

try {
  // Copy only build inputs into the isolated temp workspace; keep upstream repo untouched.
  const rootFiles = [
    'package.json',
    'tsconfig.json',
    'tsconfig.app.json',
    'tsconfig.node.json',
    'vite.config.ts',
    'index.html',
  ];
  for (const file of rootFiles) {
    await cp(path.join(resolvedSource, file), path.join(tempRoot, file));
  }
  await cp(path.join(resolvedSource, 'src'), path.join(tempRoot, 'src'), {
    recursive: true,
  });
  await cp(path.join(resolvedSource, 'public'), path.join(tempRoot, 'public'), {
    recursive: true,
  });
  await symlink(
    path.join(resolvedSource, 'node_modules'),
    path.join(tempRoot, 'node_modules'),
  );

  // Rewrite root-relative /assets/ references in source files to relative ./assets/ paths.
  const srcFiles = await listFiles(path.join(tempRoot, 'src'));
  let rewrittenCount = 0;
  for (const relative of srcFiles) {
    if (!/\.(ts|tsx|css)$/.test(relative)) continue;
    const filePath = path.join(tempRoot, 'src', relative);
    const content = await readFile(filePath, 'utf8');
    const updated = content
      .replaceAll('"/assets/', '"./assets/')
      .replaceAll("'/assets/", "'./assets/")
      .replaceAll('url(/assets/', 'url(./assets/');
    if (updated !== content) {
      rewrittenCount += 1;
      await writeFile(filePath, updated);
    }
  }
  if (rewrittenCount === 0)
    throw new Error(
      'Expected /assets/ references in upstream source; review asset paths before importing.',
    );

  // Patch SimulatorShell in the temp copy for artboard measurement, clean background, and short-viewport scaling.
  const shellPath = path.join(
    tempRoot,
    'src',
    'components',
    'layout',
    'SimulatorShell.tsx',
  );
  let shellSource = await readFile(shellPath, 'utf8');
  const expectedShellRoot =
    '<div className="flex h-full w-full flex-col bg-[#0e1113] text-[#d5dce0]">';
  const expectedRestoreBtn = '{!showSimBar && (\n        <button';
  const expectedArtboard =
    'className="hmi-root relative overflow-hidden border border-[#2e363a] shadow-[0_24px_70px_rgba(0,0,0,0.65)]"';
  const expectedMinW = 'const availW = Math.max(200, stageSize.width - padX);';
  const expectedMinH = 'const availH = Math.max(200, stageSize.height - padY);';
  const expectedBrightness =
    'const brightnessFilter = `brightness(${(0.35 + (brightness / 100) * 0.7).toFixed(2)})`;';

  for (const [label, snippet] of [
    ['shell root', expectedShellRoot],
    ['sim bar restore button', expectedRestoreBtn],
    ['fixed artboard container', expectedArtboard],
    ['fit width floor', expectedMinW],
    ['fit height floor', expectedMinH],
    ['brightness filter', expectedBrightness],
  ]) {
    if (!shellSource.includes(snippet)) {
      throw new Error(
        `Upstream SimulatorShell changed (${label}); review before importing.`,
      );
    }
  }

  shellSource = shellSource
    .replace(
      expectedShellRoot,
      '<div data-portfolio-shell className="flex h-full w-full flex-col bg-[#0e1113] text-[#d5dce0]">',
    )
    .replace(
      expectedRestoreBtn,
      '{!showSimBar && (\n        <button\n          data-portfolio-sim-restore',
    )
    .replace(
      expectedArtboard,
      `data-portfolio-artboard\n              ${expectedArtboard}`,
    )
    .replace(
      expectedMinW,
      'const availW = Math.max(1, stageSize.width - padX);',
    )
    .replace(
      expectedMinH,
      'const availH = Math.max(1, stageSize.height - padY);',
    )
    .replace(
      expectedBrightness,
      'const brightnessFilter = brightness >= 100 ? undefined : `brightness(${(0.35 + (brightness / 100) * 0.65).toFixed(2)})`;',
    );
  await writeFile(shellPath, shellSource);

  // Inject the portfolio postMessage bridge in the temp entry point.
  await writeFile(
    path.join(tempRoot, 'src', 'portfolio-bridge.ts'),
    PORTFOLIO_BRIDGE_SOURCE,
  );
  const mainPath = path.join(tempRoot, 'src', 'main.tsx');
  const mainSource = await readFile(mainPath, 'utf8');
  await writeFile(mainPath, `import './portfolio-bridge';\n${mainSource}`);

  // Run the upstream Vite build with relative asset base.
  const viteBin = path.join(tempRoot, 'node_modules', '.bin', 'vite');
  execFileSync(viteBin, ['build', '--base=./'], {
    cwd: tempRoot,
    stdio: 'inherit',
  });

  // Collect built vendor files and write snapshot to public/prototypes/schneider-electric/.
  const distDir = path.join(tempRoot, 'dist');
  const builtFiles = await listFiles(distDir);
  const builtIndex = await readFile(path.join(distDir, 'index.html'), 'utf8');
  const entryHtml = builtIndex
    .replace('<head>', '<head>\n    <base href="./vendor/" />')
    .replace(
      '</head>',
      '    <link rel="stylesheet" href="../portfolio.css" />\n  </head>',
    );

  const vendorDir = path.join(target, 'vendor');
  await rm(vendorDir, { recursive: true, force: true });
  await mkdir(vendorDir, { recursive: true });
  const hashes = {};
  for (const relative of builtFiles) {
    const data = await readFile(path.join(distDir, relative));
    const destination = path.join(vendorDir, relative);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, data);
    hashes[relative] = createHash('sha256').update(data).digest('hex');
  }
  await writeFile(path.join(target, 'index.html'), entryHtml);

  const git = (...args) =>
    execFileSync('git', ['-C', resolvedSource, ...args], {
      encoding: 'utf8',
    }).trim();
  const snapshot = {
    project: path.basename(resolvedSource),
    branch: git('branch', '--show-current') || null,
    revision: git('rev-parse', 'HEAD'),
    dirty: Boolean(git('status', '--porcelain')),
    sha256: hashes,
  };
  await writeFile(
    path.join(target, 'snapshot.json'),
    JSON.stringify(snapshot, null, 2) + '\n',
  );

  console.log(`Imported ${builtFiles.length} built files to ${target}`);
} finally {
  await rm(tempRoot, { recursive: true, force: true });
}
