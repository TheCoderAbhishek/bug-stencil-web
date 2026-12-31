# BugStencil web app

**[Open the live BugStencil app](https://bug-stencil.aridentris.com)**

The web app of BugStencil. A client opens a private link and is guided through a bug report. A developer reads the
reports, changes their status and copies them as Markdown.

It is a React app in TypeScript, built with Vite and Tailwind CSS. It needs the BugStencil service,
which holds the data and is in a second repository, `bug-stencil-service`. English is the only language for now, and the code is ready for more.

[![Watch the demo video](docs/demo/bugstencil-demo.jpg)](docs/demo/bugstencil-demo.mp4)

| Document                                      | Holds                                                                               |
| --------------------------------------------- | ----------------------------------------------------------------------------------- |
| [Product tour](docs/product-tour.md)          | Every feature with screenshots, and the [demo video](docs/demo/bugstencil-demo.mp4) |
| [Setup](docs/setup.md)                        | From a new computer to a running app, settings, and help with problems              |
| [Deployment](docs/deployment.md)              | Building the app and handing it to the service                                      |
| [From the ZIP file to GitHub](docs/github.md) | Restoring this folder on another computer and pushing it                            |
| [Test report](docs/test-report.md)            | What was tested, results and known limits                                           |

## Run it on your computer

You need Node.js 22.22 or later, the .NET 10 SDK, and the service set up as its own README describes. For more detail, see
[Setup](docs/setup.md).

1. Get the packages, and save a local certificate for HTTPS. The second command is needed once. Windows may ask you to
   trust the certificate.

   ```powershell
   npm install
   npm run cert
   ```

2. In the service folder, start the service. `App__Origin` tells it that the web app runs on port 5173. Without it, sign-in
   is refused and new reporting links point to the wrong address.

   ```powershell
   $env:App__Origin = "https://localhost:5173"; dotnet run --project src/BugStencil.Api
   ```

3. In this folder, in a second terminal, start the web app.

   ```powershell
   npm run dev
   ```

Then open <https://localhost:5173>. Always use HTTPS, because the service's cookies are refused over plain HTTP.

## Tests

| Command                   | What it does                                                         | Needs                                  |
| ------------------------- | -------------------------------------------------------------------- | -------------------------------------- |
| `npm run check`           | Types, lint, formatting and unit tests                               | Nothing else                           |
| `npm run test:browser`    | Builds the app and tests it in Chrome, on a phone and a desktop size | Chrome                                 |
| `npm run test:live`       | One full journey against the real service                            | Chrome, and both servers from "Run it" |
| `npm run contracts:check` | Compares the API description with the service's copy                 | The service folder beside this one     |

The browser tests answer API requests themselves, so they need no service or database. The live test creates accounts and
reports with made-up data in your local database. To use Edge, set `PLAYWRIGHT_CHANNEL` to `msedge`.
Optional settings such as this one can be kept in a `.env` file, see [`.env.example`](.env.example).

## Build

```powershell
npm run build
```

The result is in `dist`. The built app has no settings and no secrets. It calls the API on its own address, so it must be served by
the service: when the service finds the built files in its `wwwroot` folder, it serves them. To try that without copying
anything, stop the service from "Run it", then run this in a new terminal in the service folder and open <https://localhost:7180>:

```powershell
$env:ASPNETCORE_WEBROOT = (Resolve-Path ..\bug-stencil-web\dist); $env:App__Origin = "https://localhost:7180"; dotnet run --project src/BugStencil.Api
```

## Structure

| Folder                  | Holds                                                        |
| ----------------------- | ------------------------------------------------------------ |
| `src/app`               | Addresses, access rules and the pages that combine features  |
| `src/features/auth`     | Sign in and register                                         |
| `src/features/projects` | Projects and their reporting links                           |
| `src/features/intake`   | The public report form                                       |
| `src/features/reports`  | Inbox, report page and Markdown                              |
| `src/shared`            | API client, components, theme, languages and scoring         |
| `src/locales`           | All texts, one folder for each language                      |
| `contracts`             | Copies of the service's API description and scoring examples |
| `tests`                 | Unit tests and browser tests                                 |

- `shared` uses nothing from `app` or `features`, and a feature never uses another feature. Lint checks this.
- Colours, sizes and shadows come from `src/shared/theme/tokens.css`, which has the same names as the Figma file.
- All requests go through `src/shared/api/client.ts`. It adds the CSRF token and turns every failure into an `ApiProblem`.
- `src/shared/api/contract.ts` is generated. After the API changes, run `npm run contracts:update`.

## Add a language

1. Copy `src/locales/en` to a folder with the language code, such as `src/locales/de`, and translate the values.
2. Ask a native speaker to check them.
3. Add the language to `src/shared/i18n/languages.ts`. The language menu appears when there is more than one.
4. Run `npm test`. It fails when a text or a placeholder is missing.

To see whether longer texts fit, run `npm run dev -- --mode stretch`. It makes every text about 40% longer.

## Before you publish changes

This repository is meant to be public. Never commit passwords, certificates, real reports or client names. `.gitignore`
leaves out `.env` files and the local certificate.

Fonts: Besley, Stardos Stencil and IBM Plex (SIL Open Font License). Icons: Font Awesome Free (CC BY 4.0).
