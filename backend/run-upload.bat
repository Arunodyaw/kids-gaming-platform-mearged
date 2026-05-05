@echo off
REM Direct upload to MongoDB test database
REM Run this from the backend folder

echo.
echo ╔═══════════════════════════════════════════════════════════╗
echo ║  Puzzle Data Upload to MongoDB (test database)            ║
echo ╚═══════════════════════════════════════════════════════════╝
echo.

echo Installing dependencies if needed...
call npm install mongoose dotenv node-fetch 2>nul

echo.
echo Starting upload...
echo.

node upload-puzzle-to-test-db.js

echo.
echo ╔═══════════════════════════════════════════════════════════╗
echo ║  Upload Complete!                                         ║
echo ║  Check MongoDB Atlas -> test database -> puzzle_data      ║
echo ╚═══════════════════════════════════════════════════════════╝
echo.

pause
