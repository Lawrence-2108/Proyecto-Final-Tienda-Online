@echo off
cd /d "%~dp0backend"
where node >nul 2>&1 || (echo Instala Node.js primero. & pause & exit /b 1)
if not exist .env (
 node -e "require('fs').writeFileSync('.env','MONGODB_URI=mongodb://127.0.0.1:27017/tienda_auth\nPORT=3000\nJWT_SECRET='+require('crypto').randomBytes(48).toString('hex')+'\n')"
)
call npm install
if errorlevel 1 (pause & exit /b 1)
start "" powershell -NoProfile -Command "Start-Sleep -Seconds 5; Start-Process 'http://localhost:3000'"
call npm start
pause
