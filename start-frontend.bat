@echo off
echo Starting Revise Frontend Server...
echo.
echo Make sure you have Node.js v16+ installed!
echo Current Node version:
node --version
echo.
cd apps\web
npm run dev
