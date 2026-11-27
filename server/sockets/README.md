# sockets

## Purpose
The `sockets` directory manages real-time bidirectional WebSocket events for Talentflow via Socket.IO, handling live messaging, status alerts, and collaborative team room authorization.

## Contents
- `index.js`: Exports `initSocketHandlers(io)`, registering socket event listeners for application chat, direct user notifications, and team workspace collaboration.

## How It Works
`server/app.js` binds Socket.IO to the shared HTTP server and invokes `initSocketHandlers(io)`. Clients connect via WebSocket (or HTTP long-polling fallback):
- Application conversation rooms (`join_conversation`, `send_message`) enable live candidate-recruiter messaging.
- Personal user notification rooms (`register_user`) receive stage progression alerts and interview schedules.
- Team workspace rooms (`join_team`, `send_team_message`) verify organization team membership via the `Team` Mongoose model before admitting the socket connection.

## Important Notes
- Team room admission validates `userId` against `team.members` and `team.leader`. Unauthorized attempts emit a `team_error` event.
- Controllers dispatch real-time events to connected clients using `req.app.get('io')`.
