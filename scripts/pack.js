// Packages the Mac app for Intel (x64) and Apple Silicon (arm64). Run on macOS (GitHub Actions) or Linux.
const { execSync } = require('child_process');
const archs = (process.argv[2] || 'x64,arm64').split(',');
for (const arch of archs) {
  execSync(`npx electron-packager . "Rundown Companion" --platform=darwin --arch=${arch} --out=dist --overwrite ` +
    '--app-copyright="© 2026 CREATIVISION s. r. o." --app-bundle-id=sk.creativision.rundown --icon=build/icon.icns --extend-info=build/Info.extra.plist ' +
    '--ignore=^/dist --ignore=^/ios --ignore=^/scripts --ignore=^/samples --ignore=^/skills --ignore=^/dist-skill --ignore=^/\\.github --ignore=^/\\.claude', { stdio: 'inherit' });
}
