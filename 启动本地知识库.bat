@echo off
chcp 65001 >nul
title 倪海厦中医与易学数字化知识库
echo ============================================================
echo   ☯️ 倪海厦中医与易学数字化知识库 正在启动中...
echo ============================================================
echo.
echo 正在开启本地高速 Web 服务，并在浏览器中自动打开...
echo.
cd /d "%~dp0nihaisha-web"
start http://localhost:3000
npm run dev
