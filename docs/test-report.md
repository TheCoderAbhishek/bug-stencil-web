# Test report

31 December 2026, Windows 11, Node.js 24, Chrome.

| Check                                                     | Result                         |
| --------------------------------------------------------- | ------------------------------ |
| Types, lint and formatting                                | Pass                           |
| Unit tests                                                | 108 of 108 pass                |
| Browser tests with a stand-in for the service             | 106 of 106 pass                |
| Full journey against the real service and SQL Server      | Pass on phone and desktop size |
| The same journey with the built app served by the service | Pass on phone and desktop size |
| Copies of the API description match the service           | Pass                           |
| Known vulnerabilities in packages (`npm audit`)           | 0                              |

## What the tests cover

| Area                | Checked                                                                                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scoring             | The same examples as the service, and every band edge                                                                                                                                                                                                         |
| Report form         | A full report at 360 px and 1280 px with only the keyboard. Focus moves to the errors. After a 503 nothing is lost and the retry is the same submission. Countdown after too many reports. Wrong and damaged images. Warning before a started report is lost. |
| Accounts and access | Register, sign in, sign out. An ended session leads back to the page. Another account cannot open a report.                                                                                                                                                   |
| Projects and links  | Create, rename, create link, copy, rotate, disable. A link is shown once.                                                                                                                                                                                     |
| Inbox               | Filters and pages stay in the address and survive opening a report. A page number that is too high goes to the last page.                                                                                                                                     |
| Report page         | Only allowed status changes. A conflict loads the latest version. Text from reporters is shown as text.                                                                                                                                                       |
| Markdown            | The PRD's example, letter for letter. Special characters are escaped. When the clipboard is blocked, the text is selected in a dialog.                                                                                                                        |
| Accessibility       | 14 screens in light and dark, phone and desktop, with axe (WCAG 2.2 AA rules). No violations.                                                                                                                                                                 |
| Layout              | 8 screens at 320, 360, 768, 1024 and 1280 px with texts 40% longer than English. Nothing is cut off.                                                                                                                                                          |

## Problems found and fixed

- The countdown after too many reports first showed a time that was too long, because it included the time spent on the form.
- The focus was lost after closing a dialog. It now returns to the button that opened it.
- Page titles were outside the main part of the page for screen readers.
- Very long words in the steps made the report page scroll sideways.
- Links in the list of errors were too small to tap.
- `npm run cert` failed in a fresh copy, because the folder for the certificate did not exist.
- A new project did not open after it was created, because the address check expected another kind of ID.

## Known limits

- Tested in Chrome only. Firefox, Safari and real phones were not tested.
- No test with a real screen reader. The automated rules find only part of the possible problems.
- Right-to-left layout is prepared but not tested, because none of the planned languages needs it.
- There is no password reset. The PRD lists it as later work.
