@echo off
chcp 65001 >nul
echo ====================================
echo Minecraft Auth Server 一键部署脚本
echo ====================================
echo.

REM 检查Node.js是否安装
echo 检查Node.js环境...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未安装Node.js，请先安装Node.js 18或更高版本
    pause
    exit /b 1
)

echo Node.js版本: 
node --version
echo.

REM 检查npm是否安装
echo 检查npm环境...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未安装npm
    pause
    exit /b 1
)

echo npm版本: 
npm --version
echo.

REM 安装前端依赖
echo 安装前端依赖...
pushd "%~dp0..\frontend"
npm install --legacy-peer-deps
echo.

REM 构建前端项目
echo 构建前端项目...
npm run build
echo.

REM 安装后端依赖
echo 安装后端依赖...
pushd "%~dp0..\backend"
npm install --legacy-peer-deps
echo.

REM 构建后端项目
echo 构建后端项目...
npm run build
echo.

REM 启动后端服务器
echo 启动Minecraft Auth Server...
echo 服务器地址: http://localhost:3000
echo API状态检查: http://localhost:3000/status
echo Yggdrasil认证API: http://localhost:3000/auth
echo 会话服务器API: http://localhost:3000/sessionserver
echo.
echo 按 Ctrl+C 停止服务器
npm run start

popd
popd

pause
