const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let scrcpyProcess = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1050,
    minHeight: 680,
    backgroundColor: '#101114',
    title: 'PhoneDesk',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  if (scrcpyProcess && !scrcpyProcess.killed) scrcpyProcess.kill();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Only fixed, allow-listed commands are executed. No arbitrary command strings.
function runCommand(command, args, timeoutMs = 7000) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { windowsHide: true });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill();
      resolve({ ok: false, error: 'Команда превысила время ожидания.' });
    }, timeoutMs);
    child.stdout?.on('data', d => stdout += d.toString());
    child.stderr?.on('data', d => stderr += d.toString());
    child.on('error', err => {
      clearTimeout(timer);
      resolve({ ok: false, error: err.code === 'ENOENT' ? 'ADB не найден. Установите Android Platform Tools или добавьте adb в PATH.' : err.message });
    });
    child.on('close', code => {
      clearTimeout(timer);
      resolve({ ok: code === 0, code, stdout, stderr });
    });
  });
}

ipcMain.handle('android:scan', async () => {
  const result = await runCommand('adb', ['devices', '-l']);
  if (!result.ok) return { available: false, devices: [], message: result.error || result.stderr || 'Не удалось проверить устройства.' };
  const lines = result.stdout.split(/\r?\n/).slice(1);
  const devices = lines
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('*') && /\sdevice(?:\s|$)/.test(line))
    .map(line => {
      const parts = line.split(/\s+/);
      const serial = parts[0];
      const model = (line.match(/model:([^\s]+)/) || [])[1] || 'Android';
      const transport = serial.includes(':') ? 'Wi-Fi' : 'USB';
      return { serial, model: model.replace(/_/g, ' '), transport };
    });
  return { available: true, devices, message: devices.length ? 'Устройство найдено.' : 'Телефон пока не подключён.' };
});

ipcMain.handle('android:connect-wifi', async (_event, address) => {
  // Accept only IPv4/hostname-like ADB endpoint with optional port.
  if (typeof address !== 'string' || !/^[a-zA-Z0-9.-]{1,253}:\d{1,5}$/.test(address)) {
    return { ok: false, message: 'Введите адрес в формате 192.168.1.25:5555.' };
  }
  const port = Number(address.split(':').pop());
  if (!Number.isInteger(port) || port < 1 || port > 65535) return { ok: false, message: 'Некорректный порт.' };
  const result = await runCommand('adb', ['connect', address], 10000);
  return { ok: result.ok, message: result.stdout.trim() || result.stderr.trim() || result.error || 'Команда подключения завершена.' };
});

ipcMain.handle('android:launch', async (_event, serial) => {
  if (typeof serial !== 'string' || !/^[a-zA-Z0-9._:-]{1,128}$/.test(serial)) {
    return { ok: false, message: 'Некорректный идентификатор устройства.' };
  }
  if (scrcpyProcess && !scrcpyProcess.killed) scrcpyProcess.kill();
  // scrcpy must be installed separately and available in PATH for this starter.
  try {
    scrcpyProcess = spawn('scrcpy', ['-s', serial, '--window-title', 'PhoneDesk • Android'], { windowsHide: false });
    scrcpyProcess.on('error', () => {});
    return { ok: true, message: 'Открываю окно управления Android через scrcpy.' };
  } catch (err) {
    return { ok: false, message: 'Не удалось запустить scrcpy. Проверьте установку и PATH.' };
  }
});

ipcMain.handle('app:open-external', async (_event, url) => {
  const allowed = ['https://github.com/Genymobile/scrcpy', 'https://developer.android.com/tools/adb'];
  if (!allowed.includes(url)) return { ok: false };
  await shell.openExternal(url);
  return { ok: true };
});
