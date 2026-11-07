# notifications

## Purpose
The `notifications` directory manages in-app notifications and real-time message broadcasting across connected clients via Socket.IO.

## Contents
- `notificationService.js`: Helper functions to create, persist, and dispatch notification records to target users or team channels.
- `index.js`: Barrel export file for the notifications module.

## How It Works
When significant events occur (such as an offer being extended, a candidate accepting, or a teammate assigning a task), controllers call `notificationService.notifyUser(userId, payload)`. The service persists a `Notification` record in MongoDB and, if the user is connected via Socket.IO, emits an immediate `notification:new` event to their client session.

## Important Notes
- Notifications persist in the database so offline users see unread alerts upon their next login.
- Real-time broadcasts validate room membership before forwarding messages.
