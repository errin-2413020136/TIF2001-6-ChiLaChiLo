# User Guide — ChiLaChiLo Authentication

## Prerequisites

1. Install Node.js 22 or a compatible version required by the project's Vite toolchain.
2. Ensure access to the PostgreSQL database configured for the backend.
3. Never commit real credentials. Keep local environment files private; only the sanitized `.env.example` files belong in Git.

## Configure the environment

### Web client

1. Open a terminal in `client/`.
2. Copy `.env.example` to `.env`.
3. Keep or update `VITE_API_BASE_URL` to the backend API base URL. The repository example is `http://localhost:5000/api/v1`.
4. Do not put database passwords, JWT secrets, or other server-only credentials in a Vite variable. Variables prefixed with `VITE_` are exposed to the browser bundle.

### Backend

1. Open a terminal in `server/`.
2. Copy `.env.example` to `.env`.
3. Set `PORT` to the local server port (the example uses `5000`).
4. Replace the sample `DATABASE_URL` with the PostgreSQL connection string supplied for your environment.
5. Replace `JWT_SECRET` with a unique random secret of at least 32 characters. Never reuse the example value in a deployed environment.
6. Set `JWT_EXPIRES_IN` to the required token lifetime. The example uses `1h`.
7. Set `NODE_ENV` to `development` locally and to the appropriate production value only in a production deployment.

## Run the web client

1. Install locked dependencies with `npm ci` in `client/`.
2. Start the development server with `npm run dev`.
3. Ensure the backend is running and reachable at the API base URL configured by `VITE_API_BASE_URL`.

## Register

1. Select **Daftar sekarang**.
2. Enter a username (at least 2 characters), a valid email address, a password (at least 8 characters), and the same password in the confirmation field.
3. Select **Buat akun**.
4. If registration succeeds, the UI returns to the login form. If the server rejects the request or cannot be reached, an error message is displayed.

## Login

1. Enter the email and password registered with the backend.
2. Select **Masuk**.
3. When the response includes a `token`, the client saves it as `auth_token` in localStorage. A server response without a token is not proof that a session was established.

## Validation and troubleshooting

- Email must have a valid basic format.
- Password must have at least 8 characters.
- Registration confirmation must exactly match the password.
- If the server cannot be reached, check that the backend is running and that `VITE_API_BASE_URL` points to the correct API base. The repository example uses port `5000` and the `/api/v1` path.
- If the database connection fails, check the backend `DATABASE_URL`, network access, database availability, and any required TLS settings.
- If authentication fails unexpectedly, verify that the backend `JWT_SECRET` is configured and that the client is calling the correct API.
- UI validation does not replace backend validation.

## Verification commands

From `client/`, run `npm run lint`, `npm test`, and `npm run build`.

From `server/`, run `npm run lint` and `npm run test:coverage`. The CI workflow also checks JavaScript syntax under `server/src` and `server/tests`.

GitHub Actions runs the client and server checks for relevant pushes and pull requests. A passing local command does not replace checking the corresponding GitHub Actions run.
