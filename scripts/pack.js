// Packages the app: Mac for Intel (x64) and Apple Silicon (arm64) – `node scripts/pack.js x64,arm64`,
// Windows x64 – `node scripts/pack.js x64 win32`. Runs on macOS / Windows (GitHub Actions) or Linux.
const { execSync } = require('child_process');
const fs = require('fs');
const archs = (process.argv[2] || 'x64,arm64').split(',');
const platform = process.argv[3] || 'darwin';
const ignore = '--ignore=^/dist --ignore=^/ios --ignore=^/scripts --ignore=^/samples --ignore=^/skills --ignore=^/test --ignore=^/CHANGELOG --ignore=^/dist-skill --ignore=^/vendor --ignore=^/out --ignore=^/stage --ignore=^/\\.github --ignore=^/\\.claude';
for (const arch of archs) {
  // cloudflared (sharing over the internet) – downloaded by the release workflow into vendor/cloudflared
  const cf = `vendor/cloudflared/cloudflared-${arch}${platform === 'win32' ? '.exe' : ''}`;
  const extra = fs.existsSync(cf) ? `--extra-resource="${cf}" ` : '';
  const plat = platform === 'win32'
    ? '--icon=build/icon.ico --win32metadata.CompanyName="CREATIVISION s. r. o." --win32metadata.FileDescription="Rundown Companion" --win32metadata.ProductName="Rundown Companion" --win32metadata.InternalName="Rundown Companion" '
    : '--app-bundle-id=sk.creativision.rundown --icon=build/icon.icns --extend-info=build/Info.extra.plist ';
  execSync(`npx electron-packager . "Rundown Companion" --platform=${platform} --arch=${arch} --out=dist --overwrite ${extra}` +
    '--app-copyright="© 2026 CREATIVISION s. r. o." ' + plat + ignore, { stdio: 'inherit' });
}
