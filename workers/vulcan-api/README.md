# Vulcan API worker

Static file server for the preview bucket plus `/api/*`: Google sign-in session, admin allow-list, submissions.

Bindings: `BUCKET` (R2), `ALLOW` (KV), `GOOGLE_CLIENT_ID` (text), `SESSION_SECRET` (secret), `ADMIN_EMAILS` (secret, comma list), `ALLOWED_ORIGIN` (text).

Routes: `POST /api/auth/session`, `GET /api/auth/me`, `POST /api/auth/logout`, `GET|POST /api/admin/allowlist`, `DELETE /api/admin/allowlist/<email>`, `GET /api/admin/audit`, `POST /api/submissions`, `GET /api/admin/submissions`, `POST /api/admin/submissions/<id>/approve|reject`.

Roles are read from storage on every request. Run the tests with `node test.mjs` (Node 22).
