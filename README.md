# CTRL — Desktop AI Assistant

A Windows desktop assistant with a dark sci-fi interface, Google Gemini API chat, voice replies, and an allowlisted app launcher.

## Features
- Gemini API chat (API key entered locally in Settings)
- Animated dark desktop UI
- Text-to-speech replies using an available Windows voice
- Launch approved apps: Firefox, Chrome, Notepad, Calculator, File Explorer, Paint, Roblox
- Windows installer built by GitHub Actions

## Run locally
Install Node.js 20+ and then:
```bash
npm install
npm start
```

## Connect Google Gemini
1. Open Google AI Studio: https://aistudio.google.com/app/apikey
2. Create an API key.
3. Open CTRL → Settings → paste the key → Save settings.
4. Press Test connection.

The key is stored in the app's localStorage on this PC. Do not commit API keys to GitHub or share screenshots that show them. Gemini API usage may be subject to Google's quotas and pricing.

## Build Windows EXE
Push to the `main` branch or manually run the **Build CTRL for Windows** workflow under GitHub → Actions. Download the `CTRL-Windows-Installer` artifact when the workflow succeeds.

## PC control safety
CTRL only launches a fixed allowlist of applications. It does not execute arbitrary shell, PowerShell, or terminal commands. Some apps must already be installed and available on Windows PATH.

Built by ANI STUDIO.