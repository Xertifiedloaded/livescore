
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

