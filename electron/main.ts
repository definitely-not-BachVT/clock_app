// electron/main.ts
import { app, BrowserWindow } from 'electron';
import path from 'path';

// Khởi tạo cửa sổ chính
function createWindow() {
     const win = new BrowserWindow({
          width: 800,
          height: 600,
          webPreferences: {
               // Khuyến nghị bảo mật: contextIsolation nên được bật trong môi trường production
               contextIsolation: true,
               nodeIntegration: false,
          },
     });

     // Vite sẽ đặt URL của dev server vào biến môi trường này khi chạy npm run dev
     if (process.env.VITE_DEV_SERVER_URL) {
          win.loadURL(process.env.VITE_DEV_SERVER_URL);
          // win.webContents.openDevTools(); // Mở DevTools nếu cần
     } else {
          // Khi build ra file thực thi, load file index.html từ thư mục dist
          win.loadFile(path.join(__dirname, '../dist/index.html'));
     }
}

app.whenReady().then(() => {
     createWindow();

     app.on('activate', () => {
          // Trên macOS, việc click vào icon trên dock thường mở lại cửa sổ
          if (BrowserWindow.getAllWindows().length === 0) {
               createWindow();
          }
     });
});

app.on('window-all-closed', () => {
     // Thoát app khi tất cả các cửa sổ bị đóng (ngoại trừ macOS)
     if (process.platform !== 'darwin') {
          app.quit();
     }
});