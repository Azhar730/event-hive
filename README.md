# Event Hive API

Event Hive is a REST API for managing events and ticket bookings. It is built with Express and TypeScript, uses PostgreSQL for persistence, and supports attendee and organizer accounts.

## Project links

- **Live API:** _Add the deployed API URL here._
- **Interview video:** _Add the interview video URL here._
- **Postman Url:** https://shariful-islam-2062.postman.co/workspace/Azhar-Mahmud-Workspace~f4d8142b-6c42-4d03-8827-d67c7c407e0a/collection/39434732-6516d56a-42ed-4866-9721-cfb1ab0924dc?action=share&creator=39434732



The deployment and interview URLs were not present in the project configuration. Replace these placeholders when the links are available.

## Features

- Sign up and log in as an attendee or organizer.
- Create and manage events.
- Book tickets and cancel eligible bookings.
- Store users, events, and bookings in PostgreSQL.
- Use cookie-based JWT authentication for selected endpoints.

## Tech stack

- Bun
- TypeScript
- Express 5
- PostgreSQL (`pg`)
- JSON Web Tokens (`jsonwebtoken`)

## Requirements

- [Bun](https://bun.sh/) installed
- A PostgreSQL database

## Setup

1. Clone the repository and enter the project directory.
2. Install dependencies:

   ```bash
   bun install
   ```

3. Create a local environment file from the example:

   ```bash
   # Windows PowerShell
   Copy-Item .env.example .env
   ```

   On macOS or Linux, use `cp .env.example .env`.

4. Update `.env` with your PostgreSQL connection string and secret values.
5. Start the development server:

   ```bash
   bun run dev
   ```

The server listens on the port in `PORT`. On startup, it creates the `users`, `events`, and `bookings` tables if they do not already exist. The default local API base URL below assumes `PORT=5000`.

```text
http://localhost:5000
```

Build the TypeScript project with:

```bash
bun run build
```

## Environment variables

See [`.env.example`](./.env.example) for a copyable template.

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | Yes | HTTP port used by the Express server (for example, `5000`). |
| `DATABASE_URL` | Yes | PostgreSQL connection URI. |
| `JWT_SECRET` | Yes | Secret used to sign access tokens. |
| `JWT_REFRESH_SECRET` | Yes | Secret used to sign refresh tokens. |

Use unique, strong secrets in each environment. Do not commit `.env` or real credentials.

## API reference

All API routes are under `/api/v1`. Send JSON request bodies with `Content-Type: application/json`. Authentication reads the `accessToken` cookie; the login endpoint sets that cookie.

### Health/root

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Basic root response. |

### Authentication

| Method | Endpoint | Access | Request body / input | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Public | `{ "name": "Sam", "email": "sam@example.com", "password": "secret", "role": "attendee" }` | Creates a user. `role` is optional and defaults to `attendee`; supported roles are `attendee` and `organizer`. |
| `POST` | `/api/v1/auth/login` | Public | `{ "email": "sam@example.com", "password": "secret" }` | Logs in and sets an `accessToken` HTTP cookie. |
| `POST` | `/api/v1/auth/refresh-token` | Requires a `refreshToken` cookie | Cookie: `refreshToken` | Returns a new access token. The current login implementation does not issue a `refreshToken` cookie, so this endpoint requires that cookie to be supplied by another mechanism. |

### Users

| Method | Endpoint | Access | Request body / input | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/users` | Public in current implementation | — | Returns all users. |
| `GET` | `/api/v1/users/:id` | Public in current implementation | `id` path parameter | Returns a user by ID. |
| `PUT` | `/api/v1/users/:id` | Public in current implementation | Any of `name`, `password`, `age`, `is_Active` | Updates the supplied user fields. |
| `DELETE` | `/api/v1/users/:id` | Public in current implementation | `id` path parameter | Deletes a user. |

### Events

| Method | Endpoint | Access | Request body / input | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/events` | Organizer (`accessToken` cookie) | `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` | Creates an event for the authenticated organizer. `available_seats` is initialized from `total_seats`. |
| `GET` | `/api/v1/events` | Public | — | Returns all events. |
| `GET` | `/api/v1/events/:id` | Public | `id` path parameter | Returns an event with organizer details. |
| `PUT` | `/api/v1/events/:id` | Public in current implementation | Any event fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `available_seats`, `price`, `organizer_id` | Updates the supplied event fields. |
| `DELETE` | `/api/v1/events/:id` | Public in current implementation | `id` path parameter | Deletes an event. |

Example event request:

```json
{
  "title": "Community Meetup",
  "description": "A local community event",
  "category": "Community",
  "date": "2027-10-15T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 100,
  "price": 25
}
```

### Bookings

| Method | Endpoint | Access | Request body / input | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/bookings` | Authenticated attendee or organizer; booking service accepts attendees only | `{ "event_id": 1, "tickets_booked": 2 }` | Books tickets. The server calculates the total price from the event price and ticket count. |
| `GET` | `/api/v1/bookings` | Public in current implementation | — | Returns all bookings. |
| `GET` | `/api/v1/bookings/:id` | Public in current implementation | `id` path parameter | Returns one booking. |
| `GET` | `/api/v1/bookings` | Intended to require an authenticated attendee or organizer | — | A user-bookings handler is registered on the same method and path as the all-bookings handler; it is shadowed and is not reachable as a separate endpoint currently. |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Authenticated attendee or organizer; only the booking owner can cancel | `id` path parameter; no body | Cancels a booking before the event starts and restores the reserved seats. |

### Response and access notes

Successful responses generally use a JSON object with `success`, `message`, and (when applicable) `data`. Error response details vary by route.

Only event creation and booking create/cancel routes currently apply authentication middleware. User management, event updates/deletion, and booking reads are public in the current implementation. Review and restrict these routes before using the API with production data.
