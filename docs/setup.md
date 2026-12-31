# Setup on your computer

These steps take a new Windows computer from the ZIP file or a Git clone to a running web app.

## 1. Install the tools

| Tool     | Version                          | Needed for                                           |
| -------- | -------------------------------- | ---------------------------------------------------- |
| Node.js  | 22.22 or later                   | Everything                                           |
| .NET SDK | 10.0.400 or a later 10.0 version | The local HTTPS certificate, and running the service |
| Chrome   | Any current version              | Browser tests. Edge also works, see "Settings".      |
| Git      | Any current version              | Version control                                      |

```powershell
winget install OpenJS.NodeJS.LTS
winget install Microsoft.DotNet.SDK.10
winget install Git.Git
```

Open a new terminal, then check with `node --version` and `dotnet --version`.

## 2. Get the packages

Run this in the folder that holds `package.json`. `npm ci` installs exactly the versions this repository was tested with.

```powershell
npm ci
npm run check
```

`npm run check` needs nothing else. If it passes, the folder is complete. You can also run `npm run test:browser` now, because
those tests answer the API requests themselves.

## 3. Start the service

The app needs the BugStencil service for its data. It is in the separate `bug-stencil-service` repository. Set it up as its
own `docs/setup.md` describes, then start it in its folder with the address of this app:

```powershell
$env:App__Origin = "https://localhost:5173"; dotnet run --project src/BugStencil.Api
```

Without `App__Origin`, sign-in is refused and new reporting links point to the wrong address.

## 4. Start the web app

In this folder, in a second terminal. The first command is needed once. Windows may ask you to trust the certificate.

```powershell
npm run cert
npm run dev
```

Open <https://localhost:5173>, create an account with any made-up address, and follow the [product tour](product-tour.md).

## Settings

The defaults work, so this is optional. To change one, copy `.env.example` to `.env` and edit it. Git ignores `.env`.

```powershell
Copy-Item .env.example .env
```

| Setting              | Default                  | Meaning                                             |
| -------------------- | ------------------------ | --------------------------------------------------- |
| `BUGSTENCIL_API`     | `https://localhost:7180` | Where the development server sends API requests     |
| `BUGSTENCIL_WEB`     | `https://localhost:5173` | Address that `npm run test:live` opens              |
| `BUGSTENCIL_SERVICE` | `../bug-stencil-service` | Folder of the service, for the `contracts` commands |
| `PLAYWRIGHT_CHANNEL` | `chrome`                 | Browser for the tests: `chrome` or `msedge`         |
| `BUGSTENCIL_HTTP`    | Not set                  | `1` turns HTTPS off. Sign-in does not work then.    |

These are for development and tests only. The built app has no settings.

## If something does not work

| What you see                                          | What to do                                                                              |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `EBADENGINE` or a syntax error from Vite              | Install Node.js 22.22 or later                                                          |
| "We couldn’t reach BugStencil" or an error on sign-in | The service is not running. Start it as in step 3.                                      |
| "Your browser session changed" on every try           | The address must start with `https://`. Run `npm run cert`, then restart `npm run dev`. |
| `Port 5173 is already in use`                         | Another copy is running. Stop it.                                                       |
| The browser warns about the certificate               | Run `dotnet dev-certs https --clean`, then `npm run cert`                               |
| `Chromium distribution 'chrome' is not found`         | Install Chrome, or set `PLAYWRIGHT_CHANNEL` to `msedge`                                 |
| `contracts:check` says "Service not found"            | Put the service folder beside this one, or set `BUGSTENCIL_SERVICE`                     |
