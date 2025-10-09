# Flappy Duck Game

Flappy Duck Game is a browser-based arcade game inspired by the classic "Flappy Bird." Guide your duck through endless pipes, rack up the highest score you can, and personalize the experience with a built-in customization panel.

## Features
- 🎮 **Simple controls** – start the game and flap by pressing the Space bar or clicking the canvas.
- 🏆 **High score tracking** – your best score is saved to `localStorage` between sessions.
- 🎨 **Customization options** – tweak the duck, pipes, and background colors or upload your own images.
- ⚙️ **Responsive game loop** – smooth animation handled via `requestAnimationFrame` with collision detection and procedural pipe generation.

## Getting Started

### Prerequisites
All you need is a modern web browser. Running the game from a local HTTP server is recommended to ensure assets load correctly.

### Run locally
1. Clone or download this repository.
2. Start a simple static server from the project root. Examples:
   - **Python 3**
     ```bash
     python -m http.server 8000
     ```
   - **Node.js (http-server)**
     ```bash
     npx http-server . -p 8000
     ```
3. Open your browser to `http://localhost:8000/duck-flappy-bird/` to play.

## How to Play
1. Press **Start Game** or hit the **Space** bar/click the canvas to begin.
2. Keep the duck airborne by tapping **Space** or clicking – each input gives the duck a flap boost.
3. Dodge the top and bottom pipes; touching a pipe or the ground ends the run.
4. Challenge yourself to beat your saved high score!

## Customization
- Click **Customize** to open the modal.
- Adjust colors with the built-in color pickers.
- Upload custom images for the duck, pipes, or background (stored locally via `localStorage`).
- Changes persist automatically for future sessions. To reset, clear your browser's site data.

## Project Structure
```
flappy-duck-game/
├── README.md
└── duck-flappy-bird/
    ├── index.html   # HTML layout and modal controls
    ├── styles.css   # Styling for game canvas and modal
    └── game.js      # Game loop, physics, and customization logic
```

## License
This project is provided as-is without an explicit license. Feel free to experiment and extend it for personal use.
