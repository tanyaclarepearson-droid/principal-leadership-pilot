# Principal Leadership Dashboard · Pilot 0.3.4

A principal-owned leadership practice system for holding complexity, protecting follow-through, preserving possibility, widening participation, and carrying learning forward.

## Founding pilot access layer

This package adds a small, trust-based time gate for a 2–4 week founding pilot. It does not alter or delete dashboard records. During active access, a banner shows the participant and end date. When the configured period ends, dashboard access pauses behind a continuation screen with options to request continued access and download a JSON backup.

The access layer is intended for a small manually managed founding cohort. It is client-side and is not secure authentication, identity verification, digital-rights management, payment enforcement, or protection against someone who deliberately inspects or alters web code.

### Prepare one participant site

1. Duplicate the complete site or create a new Netlify site for the participant.
2. Open `pilot-access-config.js`.
3. Set a participant name and unique pilot ID.
4. Enter `startsAt` and `expiresAt` as full ISO timestamps with the Pacific timezone offset. For example, `2026-09-22T00:00:00-07:00` and `2026-10-13T23:59:59-07:00` create a 22-calendar-day access window.
5. Change `enabled` from `false` to `true` only after the participant name, dates, contact email, and site copy have been checked.
6. Upload all site files together. Test the active banner in a disposable browser profile before sharing the URL.

To extend or convert a participant, update `expiresAt` and redeploy to the **same exact Netlify URL**. Browser-local data is tied to the exact origin. A new domain, subdomain, protocol, port, browser, or device will not automatically receive the old workspace. If a move is unavoidable, the participant must export JSON from the old origin and import it into the new one.

Expiration does not prove that browser-local data is intact, backed up, or recoverable. The participant should confirm every downloaded file. Never delete or recycle a participant site until they have had a reasonable opportunity to export their work.

## Site files

- `index.html` — Principal Leadership Dashboard Pilot
- `update-requests.js` — Waiting For request composer and local communication history; keep beside `index.html`
- `pilot-access-config.js` — participant, date, contact, and continuation settings
- `pilot-access.js` — active-period banner and paused-access screen
- `why-this-exists.html` — Origin story
- `what-it-makes-possible.html` — What the system makes possible
- `CHANGES.md` — Readiness changes, test scope, and live-site checklist

## Publish on Netlify

Keep the three HTML pages, `update-requests.js`, `pilot-access-config.js`, and `pilot-access.js` together in the repository root. Connect the repository to Netlify, leave the build command blank, and publish from the repository root (`.`). Upload the extracted files, not the ZIP archive itself.

## Data boundary

Dashboard entries are stored in the browser used to access the site. Export a JSON backup before clearing browser data, changing devices, or moving later to a different domain. Keep confidential and personally identifiable records in approved district systems.

The same `pld_` storage prefix and schema 11 are retained. Before updating an existing site, export your current workspace and confirm the downloaded file exists. Keep the same site origin to retain access to its browser-local data. This package has not been deployed for you.

JSON exports contain text, settings, and attachment metadata, not photo/video files. Preserve media originals separately in an approved location. Browser-local recovery copies are not off-device backups and can disappear with browser cleanup or device loss.

## First visit and demonstration

A first-visit chooser offers a fictional demonstration, personal setup, or exploration without setup. Dismissing it does not complete onboarding or accept privacy acknowledgments. Demonstration mode preserves a browser-local copy of the prior text workspace. Use Exit demo to restore it; a failed restoration retains the recovery copy for another attempt.

## Import and recovery

- Import accepts identified Principal Leadership Dashboard JSON exports using schema 11. Unsupported schemas, malformed records, and active-demo exports are rejected before replacing data. Use the built-in demo to explore fictional data.
- Import validates the file, then asks before replacing the current text workspace. It does not merge. Cancel leaves storage unchanged. Close other dashboard tabs before importing; this is not a multi-tab transaction system.
- Before replacement, the dashboard saves and reads back a local pre-import safety copy. It then verifies the exact imported keys and text values. Failed writes trigger a rollback attempt, with a distinct warning if rollback also fails.
- Undo last import restores the immediately preceding text workspace and replaces subsequent changes. Each new import replaces the older undo copy. Export changes you want to keep before undoing. Media files are not modified by import or undo.
- Recovery copies are omitted from exported JSON to avoid accidentally exporting hidden prior workspace data. Clear dashboard deletes the local undo copy as well as dashboard records and local media.
- The import report distinguishes exact text verification before reload from collection-count checks after loading. It does not verify media, files on disk, or external copies. Closing the report does not mark a restore test successful.

## Backup wording

An export request means the download was requested, not that a file was saved successfully. The backup panel is a setup checklist, not a recovery guarantee. Location names are self-entered; the dashboard does not inspect those locations. Confirm saved files yourself and test restoration with non-confidential sample data.

## Current stage

Pilot 0.3.4 · single-user, principal-owned field-test edition. Source syntax and isolated storage/logic tests have passed. Live-browser interaction, visual layout, download behavior, and real storage restoration still need testing on the hosted site before use with pilot participants. See `CHANGES.md`.

## Request an update

Open a Waiting For item and choose **Request an update**. Review the recipient preview, edit the request, and optionally add your reply email or an existing HTTPS response-form link. Only the outcome, holder name, and check-back date are used to start the request; private notes, source references, attachments, and other workspace records are excluded. Any additional context you type is included in the shared request.

- **Save prepared request** saves a snapshot in this browser. It sends nothing.
- **Copy formatted email** copies an email-friendly styled card with reply/form links and a plain-text alternative. Open the email draft and replace its body using normal Paste. If automatic copy is unavailable, select and manually copy the rendered card offered below. Check the pasted result; email apps may change formatting.
- **Copy plain text** prepares plain text for your existing email tool. If clipboard access is unavailable, a selectable copy field appears.
- **Open email draft** requests a plain-text draft in your configured email app. It cannot insert styled HTML automatically. Your email app selects the sending account; the reply email entered in the dashboard is displayed in the request and used by its reply link, not set as an email header. It does not send or verify delivery.
- **Download styled request** requests a self-contained HTML file with the selected content and optional reply/form links. Confirm the file downloaded. You can attach it to your own message. Some recipient systems may block HTML attachments; use the copied message in that case.
- **Mark sent** records your confirmation that you sent it yourself. There is no delivery, open, or link-click tracking.
- **Record a reply** records a response you received elsewhere. Each reply remains in the request history. It does not automatically close or change the Waiting For item.
- Editing a saved request and saving/copying/downloading again creates a new request snapshot, preserving the earlier wording and events.

The **Request history** button above Waiting For shows all saved requests, including those whose original Waiting For item has been deleted. Requests and events use the `pld_update_requests` text collection and are included in JSON export/import and demo recovery. Clearing the dashboard clears this history. The human-readable archive does not yet include request history; preserve the JSON backup.

This release does not create a hosted recipient response page, send email automatically, or synchronize replies. The optional form link points to a form you already manage separately. Live forms and automatic return of responses remain a future backend implementation, with recipient access and storage decisions still to be made.
