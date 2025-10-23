# Simple Chats (Google Chat–style demo)

What I added
- server.js — Express + Socket.IO server that serves the Public folder and provides real-time messaging.
- package.json — minimal package file to install dependencies and run the server.
- (Your existing Public/ folder contains the UI: index.html, styles.css, app.js.)

How it works (quickly)
- The client (Public/app.js) connects to Socket.IO.
- When a user clicks "Join" the client emits `join` with {room, user}. Server sends back `history` for that room.
- Sending a message emits `message`, the server records it in memory (per-room history) and broadcasts `message` to everyone in the room.
- Typing notifications are emitted as `typing` and broadcast to other room members.
- System join/leave messages are broadcast as `system`.

Run locally
1. Ensure Node.js is installed (Node 14+ recommended).
2. From your project root (where server.js & package.json live):
   - npm install
   - npm start
3. Open http://localhost:3000 in multiple browser tabs to test rooms, join, send messages, typing indicators.

Notes & next steps
- Persistence: history is currently in-memory. Add a DB (SQLite/Postgres/Mongo) to keep messages between restarts.
- Authentication: add sign-in (OAuth or JWT) to prevent name spoofing and to tie messages to accounts.
- Security: sanitize messages if you accept HTML, set appropriate CORS/helmet headers for production.
- Scaling: Socket.IO + multiple server instances requires a message broker (Redis adapter) so events are shared across nodes.
- Features to add: message edits/deletes, reactions, message timestamps formatting, user presence list, message read receipts, file/image attachments.

Add these files to the repository and start the server — the UI in Public will work with the backend I created.