// Balíky pre obchody (nič nevydáva). Kópia zdrojov bez vstavaných kľúčov a tokenu → Electron balík.
//   node scripts/pack-store.js mas  [arm64|x64|universal]   Mac App Store (podpis iba na Macu, ak je MAS_IDENTITY)
//   node scripts/pack-store.js appx                         Microsoft Store (beží na Windows)
// Premenné: MAS_IDENTITY, MAS_INSTALLER_IDENTITY, MAS_PROFILE (cesta k .provisionprofile), APPLE_TEAM_ID, BUILD_NUMBER,
//           APPX_IDENTITY, APPX_PUBLISHER, APPX_PUBLISHER_NAME (z Partner Center)
'use strict';
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const target = process.argv[2];
if (target !== 'mas' && target !== 'appx') { console.error('Použitie: node scripts/pack-store.js mas|appx [arch]'); process.exit(1); }
const arch = process.argv[3] || (target === 'appx' ? 'x64' : process.platform === 'darwin' ? 'universal' : 'arm64');
const stage = path.join(root, 'out', 'store-src');
const dist = path.join(root, 'out', 'store');
const env = process.env;

// 1. kópia zdrojov, ktoré patria do appky
fs.rmSync(stage, { recursive: true, force: true });
fs.mkdirSync(stage, { recursive: true });
for (const f of fs.readdirSync(root)) if (/\.(js|json)$/.test(f) || f === 'web') fs.cpSync(path.join(root, f), path.join(stage, f), { recursive: true });
fs.cpSync(path.join(root, 'node_modules'), path.join(stage, 'node_modules'), { recursive: true });

// 2. žiadne kľúče ani token v balíku z obchodu (dal by sa z neho vytiahnuť a zneužiť)
const strip = (file, names) => {
  const p = path.join(stage, file);
  let s = fs.readFileSync(p, 'utf8');
  for (const n of names) {
    const re = new RegExp(`(\\b${n}\\s*=\\s*)(['"])[^'"\\n]*\\2`);
    if (!re.test(s)) throw new Error(`Kľúč ${n} som v ${file} nenašiel – balík sa nevytvorí.`);
    s = s.replace(re, "$1''");
  }
  fs.writeFileSync(p, s);
};
strip('web/app.js', ['GH_TOKEN', 'MAPY_KEY', 'GROQ_KEY', 'VIMEO_TOKEN', 'GEMINI_KEY', 'SERP_KEY']);
strip('main.js', ['GH_TOKEN']);

// 3. Electron balík (bez cloudflared – sandbox a obchody nepovoľujú pribalený tunel)
const q = (s) => `"${s}"`;
const build = env.BUILD_NUMBER ? ` --build-version=${env.BUILD_NUMBER}` : '';
const plat = target === 'mas'
  ? `--platform=mas --arch=${arch} --app-bundle-id=sk.creativision.rundown --app-category-type=public.app-category.productivity --icon=${q(path.join(root, 'build/icon.icns'))} --extend-info=${q(path.join(root, 'build/Info.extra.plist'))}${build}`
  : `--platform=win32 --arch=${arch} --icon=${q(path.join(root, 'build/icon.ico'))} --win32metadata.CompanyName="CREATIVISION s. r. o." --win32metadata.ProductName="Rundown Companion"`;
execSync(`npx electron-packager ${q(stage)} "Rundown Companion" ${plat} --electron-version=${require('electron/package.json').version} --out=${q(dist)} --overwrite --app-copyright="© 2026 CREATIVISION s. r. o."`, { stdio: 'inherit', cwd: root });
const out = path.join(dist, `Rundown Companion-${target === 'mas' ? 'mas' : 'win32'}-${arch}`);

// 4a. Mac App Store: podpis a .pkg
if (target === 'mas') {
  if (!env.MAS_IDENTITY) { console.log(`Nepodpísané (chýba MAS_IDENTITY): ${out}`); process.exit(0); }
  const ent = path.join(dist, 'entitlements.mas.plist');
  fs.writeFileSync(ent, fs.readFileSync(path.join(root, 'build/entitlements.mas.plist'), 'utf8').replaceAll('TEAMID', env.APPLE_TEAM_ID || 'TEAMID'));
  const { signAsync, flatAsync } = require('@electron/osx-sign');
  const app = path.join(out, 'Rundown Companion.app');
  (async () => {
    await signAsync({ app, platform: 'mas', identity: env.MAS_IDENTITY, provisioningProfile: env.MAS_PROFILE,
      optionsForFile: (file) => ({ hardenedRuntime: false, entitlements: file === app ? ent : path.join(root, 'build/entitlements.mas.inherit.plist') }) });
    if (env.MAS_INSTALLER_IDENTITY) await flatAsync({ app, platform: 'mas', identity: env.MAS_INSTALLER_IDENTITY, pkg: path.join(dist, 'Rundown-Companion-MAS.pkg') });
  })().catch((e) => { console.error(e); process.exit(1); });
} else {
  // 4b. Microsoft Store: .appx (obchod ho podpíše sám)
  const cfg = {
    appId: 'sk.creativision.rundown', productName: 'Rundown Companion', directories: { output: dist, buildResources: path.join(root, 'build') },
    win: { target: 'appx' },
    appx: { identityName: env.APPX_IDENTITY || 'CREATIVISION.RundownCompanion', publisher: env.APPX_PUBLISHER || 'CN=00000000-0000-0000-0000-000000000000',
      publisherDisplayName: env.APPX_PUBLISHER_NAME || 'CREATIVISION s. r. o.', applicationId: 'RundownCompanion', displayName: 'Rundown Companion', languages: ['sk-SK', 'en-US'] },
    fileAssociations: [{ ext: 'rundown', name: 'Scenár Rundown Companion' }, { ext: 'rundownlib', name: 'Knižnica Rundown Companion' }, { ext: 'rundownlog', name: 'Logy z výroby' }],
  };
  const file = path.join(dist, 'appx.json');
  fs.writeFileSync(file, JSON.stringify(cfg, null, 2));
  execSync(`npx --yes electron-builder@26.18.0 --win appx --x64 --prepackaged ${q(out)} --projectDir ${q(stage)} --config ${q(file)} --publish never`, { stdio: 'inherit', cwd: root });
}
