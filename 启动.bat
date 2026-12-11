@echo off
chcp 65001 >nul
title 光笺 LumiCard
cd /d "%~dp0"

rem 服务已在运行则直接打开浏览器
netstat -ano | findstr /c:"127.0.0.1:5173" >nul
if not errorlevel 1 start "" http://127.0.0.1:5173
if not errorlevel 1 exit /b

if not exist node_modules echo 首次运行，正在安装依赖，请稍候...
if not exist node_modules call npm install

start "LumiCard Server" /min cmd /c "npm run dev"
timeout /t 4 >nul
start "" http://127.0.0.1:5173
