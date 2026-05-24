@echo off
title 劳动智援

:: 切换到脚本所在目录
cd /d "%~dp0"

:: 首次自动安装依赖
if not exist "node_modules\" (
    echo 正在安装依赖，请稍候...
    call npm install --legacy-peer-deps
)

echo.
echo   劳动智援平台启动中...
echo   前端: http://localhost:5173
echo   后端: http://localhost:3001
echo.

npm run dev
pause
