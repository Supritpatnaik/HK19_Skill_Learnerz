@echo off
title LearnForge Backend
cd /d "d:\project AV\backend"
echo Starting LearnForge Backend on port 8002...
C:\Users\Arunjoy\AppData\Local\Programs\Python\Python312\python.exe -m uvicorn main:app --port 8002 --host 0.0.0.0 --reload
pause
