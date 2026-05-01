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

- Default endpoint: `http://localhost:8000/`
- Method: `POST`
- Body: JSON object made from form key/value rows

You can change the endpoint in the UI before sending.
