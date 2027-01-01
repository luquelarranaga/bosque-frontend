const { app, BrowserWindow, Menu, net, protocol, session, shell } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const HOME = "bosque://app/";
// The web version, made by `expo export --platform web`.
const WEB_FOLDER = app.isPackaged
  ? path.join(process.resourcesPath, "web")
  : path.join(__dirname, "..", "dist");

// Gives the pages a fixed address, so the login is remembered between visits.
protocol.registerSchemesAsPrivileged([
  {
    scheme: "bosque",
    privileges: { standard: true, secure: true, supportFetchAPI: true },
  },
]);

function serveWebFile(request) {
  const { pathname } = new URL(request.url);
  const file = path.join(WEB_FOLDER, decodeURIComponent(pathname));
  const isWebFile =
    file.startsWith(WEB_FOLDER + path.sep) &&
    fs.statSync(file, { throwIfNoEntry: false })?.isFile();

  // Screens such as /map have no file of their own: the app opens them itself.
  return net.fetch(
    pathToFileURL(isWebFile ? file : path.join(WEB_FOLDER, "index.html")).href,
  );
}

const windowFile = () => path.join(app.getPath("userData"), "window.json");

function readWindowSize() {
  try {
    return JSON.parse(fs.readFileSync(windowFile(), "utf8"));
  } catch {
    return { width: 1280, height: 820 };
  }
}

function openInBrowser(url) {
  if (url.startsWith("https://")) shell.openExternal(url);
}

let mainWindow = null;

function openWindow() {
  mainWindow = new BrowserWindow({
    ...readWindowSize(),
    // Any narrower and the 3D land is hidden, as on phones.
    minWidth: 800,
    minHeight: 600,
    title: "Bosque",
  });

  mainWindow.on("page-title-updated", (event) => event.preventDefault());
  mainWindow.on("close", () => {
    fs.writeFileSync(windowFile(), JSON.stringify(mainWindow.getNormalBounds()));
  });
  mainWindow.on("closed", () => (mainWindow = null));

  // Links to other sites open in the normal browser.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openInBrowser(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event) => {
    if (event.url.startsWith(HOME)) return;
    event.preventDefault();
    openInBrowser(event.url);
  });

  mainWindow.loadURL(HOME);
}

const menu = Menu.buildFromTemplate([
  {
    label: "Bosque",
    submenu: [
      { role: "about", label: "Acerca de Bosque" },
      { type: "separator" },
      { role: "hide", label: "Ocultar Bosque" },
      { role: "hideOthers", label: "Ocultar otros" },
      { role: "unhide", label: "Mostrar todo" },
      { type: "separator" },
      { role: "quit", label: "Salir de Bosque" },
    ],
  },
  {
    label: "Edición",
    submenu: [
      { role: "undo", label: "Deshacer" },
      { role: "redo", label: "Rehacer" },
      { type: "separator" },
      { role: "cut", label: "Cortar" },
      { role: "copy", label: "Copiar" },
      { role: "paste", label: "Pegar" },
      { role: "selectAll", label: "Seleccionar todo" },
    ],
  },
  {
    label: "Visualización",
    submenu: [
      { role: "reload", label: "Recargar" },
      { type: "separator" },
      { role: "resetZoom", label: "Tamaño real" },
      { role: "zoomIn", label: "Aumentar" },
      { role: "zoomOut", label: "Reducir" },
      { type: "separator" },
      { role: "togglefullscreen", label: "Pantalla completa" },
    ],
  },
  {
    label: "Ventana",
    submenu: [
      { role: "minimize", label: "Minimizar" },
      { role: "close", label: "Cerrar" },
    ],
  },
]);

if (app.requestSingleInstanceLock()) {
  app.on("second-instance", () => {
    if (mainWindow?.isMinimized()) mainWindow.restore();
    mainWindow?.focus();
  });
  app.on("window-all-closed", () => app.quit());

  app.whenReady().then(() => {
    protocol.handle("bosque", serveWebFile);
    // Bosque needs no camera, microphone or notifications.
    session.defaultSession.setPermissionRequestHandler((_page, permission, reply) =>
      reply(permission === "fullscreen"),
    );
    Menu.setApplicationMenu(menu);
    openWindow();
  });
} else {
  app.quit();
}
