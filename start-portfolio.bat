@echo off
title The Roth Chronicle - 3D Portfolio Server
cd /d "%~dp0"
echo Starting local server at http://127.0.0.1:8123/ ...
start "" "http://127.0.0.1:8123/"
python -m http.server 8123 --bind 127.0.0.1
