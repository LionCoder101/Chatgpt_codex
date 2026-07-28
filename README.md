# AI Path MM

## Run locally

```powershell
$env:ADMIN_USERNAME = "your-admin-name"
$env:ADMIN_PASSWORD = "use-a-long-random-password"
$env:COOKIE_SECURE = "false"
node server.js
```

Open `http://localhost:3000`. The first run creates `data/auth-db.json`; it stores only a salted `scrypt` password hash and hashed server-side session tokens.

For production, set `COOKIE_SECURE=true`, use HTTPS, supply strong `ADMIN_USERNAME` and `ADMIN_PASSWORD` before the first start, and do not commit the `data/` folder.
