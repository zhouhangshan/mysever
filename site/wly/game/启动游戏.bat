@echo off
chcp 65001 >nul
title 神农大战绿豆 · 本地服务器
cd /d "%~dp0"

set "NODE_BIN=node"
where node >nul 2>nul
if errorlevel 1 (
  if exist "C:\Users\86183\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe" (
    set "NODE_BIN=C:\Users\86183\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
  ) else (
    echo.
    echo   没有找到 Node.js。
    echo   请安装 Node.js，或直接双击 index.html 试试（部分浏览器会拦截关卡文件）。
    echo.
    pause
    exit /b 1
  )
)

echo.
echo   正在启动《神农大战绿豆》本地服务器...
echo   2 秒后自动打开 http://127.0.0.1:8787/
echo   关闭这个窗口即可停止服务器。
echo.
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://127.0.0.1:8787/'"
"%NODE_BIN%" server.mjs
pause