@echo off
echo Clearing React development cache...
rmdir /s /q node_modules\.cache 2>nul
rmdir /s /q .eslintcache 2>nul
echo Cache cleared!
echo.
echo Please restart your development server:
echo npm start
pause