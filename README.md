# Auto Transaction Frontend

Simple React UI to send user-entered JSON to a backend.

## Features

- Add and remove key/value fields dynamically.
- Build JSON payload automatically from form fields.
- Send payload as `POST` request with `Content-Type: application/json`.
- Show request status and raw response body.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Backend Assumption

- Default endpoint: `/api/` in local development
- Method: `POST`
- Body: JSON object made from form key/value rows

You can change the endpoint in the UI before sending.

## Why You Might See OPTIONS

If you use a full URL like `http://localhost:8000/` from the browser, that is a cross-origin request from Vite (`http://localhost:5173`). Browsers send a CORS preflight `OPTIONS` request before `POST` when using JSON content type.

To avoid this in local development, use `/api/` in the UI. Vite proxies `/api/*` to `http://localhost:8000/*`, so the browser sees it as same-origin and sends your `POST` directly.
