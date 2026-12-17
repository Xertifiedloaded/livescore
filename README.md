# LiveScore Platform API

## Requirements

- Node.js 20+
- MongoDB
- API-Football account and API key
- Google OAuth credentials
- SMTP credentials

## Setup

```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:push
npm run dev
```

## Production

```bash
npm run build
npm start
```

## Tests

```bash
npm test
```

## REST API

Base URL: `/api/v1`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Login |
| POST | `/auth/refresh` | Rotate refresh token |
| POST | `/auth/logout` | Revoke refresh token |
| POST | `/auth/forgot-password` | Send password reset |
| POST | `/auth/reset-password` | Reset password |
| GET | `/auth/google` | Start Google OAuth |
| GET | `/auth/google/callback` | OAuth callback |
| GET | `/matches` | List fixtures |
| GET | `/matches/:providerId` | Match details |
| POST | `/matches/sync` | Admin/editor fixture sync |
| GET | `/users/me` | Current user |
| GET | `/users/favorites` | Favorite teams |
| POST | `/users/favorites` | Add favorite team |
| DELETE | `/users/favorites/:teamId` | Remove favorite team |

## WebSocket

Connect to the API origin with Socket.IO.

Events emitted:
- `connection:ready`
- `scores:update`
- `match:update`

Client subscription events:
- `match:subscribe` with a provider fixture ID
- `match:unsubscribe` with a provider fixture ID
- `league:subscribe` with a league ID

The live poller requests current live fixtures from API-Football on the configured interval, persists changes to MongoDB, then broadcasts the updated fixtures. Provider plan limits and polling limits apply.

## API-Football

Configure `API_FOOTBALL_KEY`. Daily fixtures are fetched when `/matches/sync` is called. Live fixtures are polled automatically after the server starts.

## Security

Access tokens are short-lived JWTs. Refresh tokens are stored in HTTP-only cookies and only their SHA-256 hashes are persisted. Password reset tokens are hashed in the database and expire after 30 minutes. Roles are `USER`, `EDITOR`, and `ADMIN`.

For production, configure HTTPS, strict CORS origins, strong secrets, a managed MongoDB deployment, SMTP delivery, OAuth redirect URIs, provider rate limits, monitoring, backups, and a frontend that stores access tokens safely.
