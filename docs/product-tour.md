# Product tour

BugStencil turns a client's vague complaint into a bug report that a developer can act on. This page walks through every
feature in the order you would use it. All names and reports are made up.

[![Watch the demo video](demo/bugstencil-demo.jpg)](demo/bugstencil-demo.mp4)

**[Watch the demo video](demo/bugstencil-demo.mp4)** (2 minutes 13 seconds, narrated, with English subtitles). The subtitles
are part of the picture, and also available as a [separate file](demo/bugstencil-demo.srt).

## Who uses it

| Person    | What they do                                                           | Account |
| --------- | ---------------------------------------------------------------------- | ------- |
| Developer | Creates projects, sends out links, reads reports, changes their status | Yes     |
| Client    | Opens a private link and reports a problem. Sees nothing else.         | No      |

## 1. Create an account and sign in

![Create your account](demo/screenshots/01-register.png)

- An account needs an email address and a password of 12 to 128 characters.
- After registering, you sign in. A session lasts eight hours.
- After five failed tries, sign-in pauses for 15 minutes.
- When a session ends, signing in takes you back to the page you were on.

## 2. Create a project and its link

![A new reporting link](demo/screenshots/02-new-link.png)

- A project holds one reporting link and the reports it collects. The pencil beside the name renames it.
- **Create link** makes a private address. It is shown only once, so copy it straight away. The service stores only a
  fingerprint of it.
- **Rotate** makes a new link and stops the old one at once.
- **Disable** stops the link without a new one. Your reports stay.

## 3. The client reports a problem

| The form                                        | Something is missing                                       | Everything is supplied                                      |
| ----------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------- |
| ![The form](demo/screenshots/03-form-phone.png) | ![Errors in the form](demo/screenshots/04-form-errors.png) | ![A complete report](demo/screenshots/05-form-complete.png) |

The client needs no account. The form has four parts:

1. **What went wrong?** Title, description, affected page and severity.
2. **How can we make it happen again?** Up to 20 steps, what happened, what should have happened, and how often.
3. **What did you see?** One PNG or JPEG screenshot up to 5 MB, and the device. The browser fills in the device details, and
   the client confirms, changes or leaves them out.
4. **Check and send.** Only a title, a description, one step and what happened are required.

The score at the top rises as details are added, and names the next useful one:

| Part of the report       | Points |
| ------------------------ | ------ |
| Title and description    | 15     |
| Steps                    | 25     |
| Expected result          | 15     |
| Actual result            | 15     |
| Screenshot               | 15     |
| Confirmed device details | 10     |
| How often it happens     | 5      |

Below 50 is "Incomplete", from 50 "Needs more details", from 70 "Useful" and from 90 "Comprehensive". The service calculates
the final score itself.

## 4. The client gets a receipt

<img src="demo/screenshots/06-receipt.png" alt="The receipt with a reference number" width="300">

The receipt shows a reference such as RK-1048. If the connection fails while sending, nothing is lost. Sending again never
creates a second report.

## 5. The developer reads the inbox

![The inbox](demo/screenshots/07-inbox.png)

- The inbox shows reports from all projects, or from one, newest first.
- The status buttons show how many reports are in each status, and filter the list.
- The severity filter combines with them. Filters stay in the address, so the browser's back button works.

![Open and critical reports only](demo/screenshots/08-filters.png)

## 6. The developer works on a report

![The report page](demo/screenshots/09-report.png)

- The page shows the description, steps, both results, the screenshot, the device and what the score is made of.
- **Change status** offers only the moves that make sense: Open → In Progress → Resolved → Closed. Resolved and Closed can go
  back to Open.
- If somebody else changed the report in the meantime, the page says so and loads the latest version.
- **Copy Markdown** copies the whole report for an issue tracker. If the browser blocks the clipboard, the text is shown
  selected instead.

The copied text for the report above, after it was moved to In Progress:

```markdown
# RK-1048 Pay button freezes

- Project: Acme Store
- Severity: High
- Status: In Progress
- Page: /checkout

## Description

I cannot pay for my order.

## Steps

1. Open the cart
2. Tap Pay

## Expected

The payment page opens.

## Actual

The button freezes.

- Frequency: Always
- Environment: Chrome, Android, 412 × 915 (confirmed)
- Score: 100 / 100
- Report: https://localhost:7180/app/reports/1048
```

## 7. Turn the link off

<img src="demo/screenshots/10-link-off.png" alt="The page a client sees after the link is off" width="300">

After **Disable** or **Rotate**, the old address shows this page. It gives the same answer for a link that never existed.

## 8. Dark theme and small screens

| Dark theme                                  | Tablet                                         |
| ------------------------------------------- | ---------------------------------------------- |
| ![Dark theme](demo/screenshots/11-dark.png) | ![On a tablet](demo/screenshots/12-tablet.png) |

- The theme follows the device, or you choose light or dark.
- Every page works with the keyboard alone, and from 320 pixels wide.
- On small screens the table becomes a list of cards.

## When something goes wrong

| Situation                                            | What the person sees                                          |
| ---------------------------------------------------- | ------------------------------------------------------------- |
| Answers are missing or too long                      | A list of what to fix. Each entry leads to its field.         |
| The screenshot is too large, damaged or another type | A clear reason. The report can be sent without it.            |
| More than 10 reports in a minute on one link         | A countdown. The report stays on the page.                    |
| No connection, or the service is down                | "Your report was not sent", with everything still filled in   |
| Another person's report or project                   | "We can't find that report", without revealing that it exists |
| Leaving a started report                             | The browser asks first                                        |

## Not included

Password reset, email messages, teams that share a project, and languages other than English are not part of this version.
