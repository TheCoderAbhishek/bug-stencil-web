# Deployment

The web app is deployed together with the service, as one container behind one HTTPS address. It cannot be hosted alone: it
calls `/api` on its own address, and the service's cookies are only sent there.

## 1. Build

```powershell
npm ci
npm run check
npm run build
```

`dist` then holds plain files. They contain no settings, addresses or secrets, so the same build works for every address.

## 2. Hand it to the service

In the `bug-stencil-service` folder, beside this one. This builds one container image with both:

```powershell
dotnet publish src/BugStencil.Api -c Release -t:PublishContainer --os linux --arch x64 -p:WebAppDist=../bug-stencil-web/dist -p:ContainerImageTag=1.0.0
```

`docs/deployment.md` in the service repository describes everything after that: database, certificate, storage, settings and an
example for Google Cloud Run.

## What the server must do

The service already does all of this. It matters only if you put another server in front.

| Rule                                                      | Why                                                         |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| Serve the app and `/api` from the same HTTPS address      | The cookies work only there, and there are no CORS rules    |
| Answer unknown addresses outside `/api` with `index.html` | Addresses such as `/app/reports/1048` exist in the app only |
| Never cache `/api` or pages under `/r/`                   | They hold private data and private links                    |
| Send `Referrer-Policy: no-referrer`                       | A reporting link must not leak to other sites               |

## Update

Build again, build a new image and deploy it. When the API changed, run `npm run contracts:update` first, so the types match.
