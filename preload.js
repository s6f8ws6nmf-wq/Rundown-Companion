// Bridge for the shared editor (web/host.js picks up window.rdHost).
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const listeners = {};
ipcRenderer.on('rd:event', (e, ev, data) => { for (const fn of listeners[ev] || []) fn(data); });
const call = (name) => (a) => ipcRenderer.invoke('rd:' + name, a || {});
contextBridge.exposeInMainWorld('rdHost', {
  load: call('load'), save: (a) => { ipcRenderer.send('rd:touched'); return ipcRenderer.invoke('rd:save', a); },
  exportFile: call('exportFile'), exportPdf: call('exportPdf'), renderPdf: call('renderPdf'), heicConvert: call('heicConvert'), dispoPdfBeside: call('dispoPdfBeside'), mailCompose: call('mailCompose'), http: call('http'), openUrl: call('openUrl'), talentOpen: call('talentOpen'), talentFetch: call('talentFetch'), talentRender: call('talentRender'), talentPageHtml: call('talentPageHtml'), talentProbe: call('talentProbe'), talentProbeWin: call('talentProbeWin'), talentLogout: call('talentLogout'),
  prefGet: call('prefGet'), prefSet: call('prefSet'), copy: call('copy'), paste: call('paste'),
  archiveList: call('archiveList'), archiveRead: call('archiveRead'), archiveSave: call('archiveSave'), sharedRead: call('sharedRead'), sharedWrite: call('sharedWrite'), archiveOpen: call('archiveOpen'),
  libTree: call('libTree'), castingMove: call('castingMove'), castingMeta: call('castingMeta'), castingDelete: call('castingDelete'), libLogo: call('libLogo'), libCreate: call('libCreate'), libMeta: call('libMeta'), castingSave: call('castingSave'), castingList: call('castingList'), castingRead: call('castingRead'), libReveal: call('libReveal'), langSet: call('langSet'), ghTokenGet: call('ghTokenGet'), ghTokenSet: call('ghTokenSet'), checkUpdate: call('checkUpdate'), ncClean: call('ncClean'), talentCredGet: call('talentCredGet'), talentCredSet: call('talentCredSet'), talentCredClear: call('talentCredClear'), talentTotpTest: call('talentTotpTest'), libDelete: call('libDelete'), trashScenario: call('trashScenario'), openHere: call('openHere'), newHere: call('newHere'), moveToLibrary: call('moveToLibrary'), libRename: call('libRename'), tidyProjects: call('tidyProjects'), migrateKinds: call('migrateKinds'), setLink: call('setLink'), setWork: call('setWork'), openApp: call('openApp'), loggerInstalled: call('loggerInstalled'), saveBeside: call('saveBeside'), attachFile: call('attachFile'), scenarioSetShow: call('scenarioSetShow'), pickFile: call('pickFile'),
  syncNow: call('syncNow'), syncStatus: call('syncStatus'), ncFolders: call('ncFolders'),
  libExport: call('libExport'), libImport: call('libImport'), scenPick: call('scenPick'), videoPick: call('videoPick'), vimeoUpload: call('vimeoUpload'), ncUploadFile: call('ncUploadFile'), scenAdd: call('scenAdd'),
  projDir: call('projDir'), projDirPick: call('projDirPick'), projDirReset: call('projDirReset'), storageSet: call('storageSet'), ncClient: call('ncClient'), diagGet: call('diagGet'), diagSend: call('diagSend'), diagSave: call('diagSave'), scenarioSetEp: call('scenarioSetEp'), helpAction: call('helpAction'), log: (level, area, msg) => { try { ipcRenderer.send('rd:log', { level, area, msg: String(msg || '') }); } catch (_) {} }, versions: call('versions'), versionCopy: call('versionCopy'), backupNow: call('backupNow'), backupSet: call('backupSet'), backupStatus: call('backupStatus'), archiveMove: call('archiveMove'), archiveRestore: call('archiveRestore'),
  shareStatus: call('shareStatus'), shareCreate: call('shareCreate'), shareRevoke: call('shareRevoke'), shareTunnel: call('shareTunnel'),
  on: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
  platform: process.platform, icloud: (() => { try { return ipcRenderer.sendSync('rd:info').icloud; } catch (_) { return true; } })(),
});
