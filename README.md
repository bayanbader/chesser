# chesser

A chess game for young children who are just learning. No build step and no dependencies: open `index.html` in a browser (works on phones and tablets).

## What is in it

- **Learn the pieces** – each of the six pieces has five steps: *watch and follow* (the owl demonstrates each kind of move, then asks the child to repeat them one at a time), three *star hunts* (free practice catching stars and capturing pawns), and a *quiz* with no helper dots (three stars are shown, only one is reachable in a single move; four first-try answers out of five earns the medal).
- **Play a game** – against a gentle robot (Chick plays random moves, Cat sometimes grabs pieces, Fox looks ahead) or two players on one screen. "Pawn battle" uses only pawns and kings; "Big game" is full chess.
- **English and Arabic** – switch with the button at the top of the home screen. Arabic runs right to left and is spoken with the device's Arabic voice.
- **Helpers for pre-readers** – every message is spoken aloud (tap the owl to repeat), tapping a piece shows where it can go, green dots are safe squares and orange dots are squares where the piece could be captured, plus "Help me" hints and "Take back".

## Files

- `engine.js` – chess rules (castling, en passant, promotion to queen, check, checkmate, stalemate) and the robot player.
- `app.js` – screens, lessons, sounds and speech.
- `style.css` – styling, light and dark themes.

Check the engine with `node -e "const E=require('./engine.js');console.log(E.perft(E.newGame('full'),4))"` (expect `197281`).
