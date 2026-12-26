const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const allowedApps = {
  firefox: { command: 'firefox.exe', args: [] },
  chrome: { command: 'chrome.exe', args: [] },
  notepad: { command: 'notepad.exe', args: [] },
  calculator: { command: 'calc.exe', args: [] },
  calc: { command: 'calc.exe', args: [] },
  explorer: { command: 'explorer.exe', args: [] },
  'file explorer': { command: 'explorer.exe', args: [] },
  paint: { command: 'mspaint.exe', args: [] }
};

function createWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 820, minWidth: 900, minHeight: 650,
    backgroundColor: '#070b14',
    title: 'CTRL',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

ipcMain.handle('ctrl:open-app', async (_event, requested) => {
  const key = String(requested || '').trim().toLowerCase();
  if (key === 'roblox') {
    try { await shell.openExternal('roblox://'); return { ok: true, message: 'Roblox launch requested.' }; }
    catch { return { ok: false, message: 'Could not open Roblox. Check that it is installed.' }; }
  }
  const entry = allowedApps[key];
  if (!entry) return { ok: false, message: 'That app is not on CTRL’s approved app list.' };
  const candidates = {
    firefox: [path.join(process.env.ProgramFiles || 'C:\\\\Program Files', 'Mozilla Firefox', 'firefox.exe'), path.join(process.env['ProgramFiles(x86)'] || 'C:\\\\Program Files (x86)', 'Mozilla Firefox', 'firefox.exe')],
    chrome: [path.join(process.env.ProgramFiles || 'C:\\\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'), path.join(process.env['ProgramFiles(x86)'] || 'C:\\\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe')]
  };
  const executable = (candidates[key] || []).find(p => fs.existsSync(p)) || entry.command;
  return new Promise(resolve => {
    const child = spawn(executable, entry.args, { detached: true, stdio: 'ignore', windowsHide: true });
    child.once('error', () => resolve({ ok: false, message: key + ' was not found. Is it installed?' }));
    child.once('spawn', () => { child.unref(); resolve({ ok: true, message: 'Opening ' + key + '.' }); });
  });
});

ipcMain.handle('ctrl:external-link', async (_event, url) => {
  try {
    const parsed = new URL(String(url));
    if (!['https:', 'http:'].includes(parsed.protocol)) return false;
    await shell.openExternal(parsed.toString());
    return true;
  } catch { return false; }
});