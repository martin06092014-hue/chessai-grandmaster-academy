# ChessAI Grandmaster Academy

Customizable board and pieces simulation for chess training.

## Features

- Player name and alias registration
- 1500 ELO novice profile
- Seven selectable AI trainers:
  - GitHub Copilot - 1850 ELO
  - Claude - 1920 ELO
  - ChatGPT - 1900 ELO
  - Gemini - 2000 ELO
  - Verity - 1950 ELO
  - Patricio - 400 ELO
  - Levvy - 1200 ELO
- Interactive chess board with legal move highlights
- Basic AI responses, captures, pawn promotion, and board reset
- Responsive desktop and mobile layout

## Run locally

Serve the repository directory with any static web server:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## GitHub Pages

Pushes to `main` automatically deploy the static app through the included Pages workflow.
