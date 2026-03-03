const { app, BrowserWindow } = require("electron");

function createWindow() {
  const win = new BrowserWindow({
    width: 600,
    height: 800,
    show: false,
    icon: __dirname + "/build/icon.ico",
  });

  win.loadFile("index.html");
  win.once("ready-to-show", () => win.show());
}

app.whenReady().then(createWindow);
