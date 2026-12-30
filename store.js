// Verzie pre obchody (Mac App Store, Microsoft Store): bez vlastných aktualizácií a nákupy cez obchod.
'use strict';
const STORE = !!(process.mas || process.windowsStore || process.env.RDC_STORE);

// nákupy v Mac App Store (StoreKit cez Electron). Kúpené produkty sa pamätajú v prefs „owned“.
// Pozn.: účtenka sa lokálne neoveruje – pre prísnejšiu ochranu doplniť overenie účtenky na serveri.
function purchases(ipcMain, { prefs, savePrefs }) {
  if (!process.mas) return;
  const { inAppPurchase } = require('electron');
  const wait = new Map();      // produkt → [resolve, reject]
  const own = (id) => { prefs.owned = [...new Set([...(prefs.owned || []), id])]; savePrefs(); };
  inAppPurchase.on('transactions-updated', (e, list) => {
    for (const t of Array.isArray(list) ? list : []) {
      const id = t.payment && t.payment.productIdentifier, w = wait.get(id);
      if (t.transactionState === 'purchased' || t.transactionState === 'restored') { own(id); if (w) w[0](true); }
      else if (t.transactionState === 'failed') { if (w) w[1](new Error(t.errorMessage || 'Nákup bol zrušený.')); }
      else continue;      // purchasing / deferred
      wait.delete(id);
      inAppPurchase.finishTransactionByDate(t.transactionDate);
    }
  });
  ipcMain.handle('rd:iapOwned', () => prefs.owned || []);
  ipcMain.handle('rd:iapRestore', () => new Promise((res) => { inAppPurchase.restoreCompletedTransactions(); setTimeout(() => res(prefs.owned || []), 4000); }));
  ipcMain.handle('rd:iapBuy', async (e, { product }) => {
    if (!inAppPurchase.canMakePayments()) throw new Error('Nákupy sú na tomto počítači vypnuté.');
    await inAppPurchase.getProducts([product]);
    const done = new Promise((res, rej) => wait.set(product, [res, rej]));
    if (!(await inAppPurchase.purchaseProduct(product, 1))) { wait.delete(product); throw new Error('Produkt sa v obchode nenašiel.'); }
    return done;
  });
}
module.exports = { STORE, purchases };
