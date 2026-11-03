# Founding pilot access layer 0.1.0

- Adds an optional, disabled-by-default client-side access period configured in `pilot-access-config.js`.
- Shows the participant, remaining days, and access-through date while the pilot is active.
- Pauses dashboard access before the start date, after expiration, or when enabled dates are invalid.
- Offers an official dashboard backup request and a continuation/extension contact path from the paused screen.
- Does not intentionally delete, migrate, or rewrite `pld_` browser-local workspace data.
- Preserves Pilot 0.3.4 and data schema 11. This is a trust-based founding-cohort convenience layer, not authentication, subscription billing, or tamper-resistant licensing.
- Keep the same exact site origin when extending or converting access. Moving to a different URL requires JSON export/import for text workspace continuity; local media does not travel in that backup.

# Pilot 0.3.4 · Reply recipient compatibility

- Preserve the literal @ separator in mailto recipient addresses while encoding address data, subject, and body. Applies to the reply button, styled download, formatted clipboard, and outgoing draft.
- The prior version encoded @ as %40. The user's mail handler filled the subject/body but left To blank. This change addresses that likely compatibility cause; the user's live retest is still required.
- Existing received emails retain their old links. After deploying, refresh the dashboard, copy a fresh request, send it to yourself, and test its reply button.
- No data migration. Upload index.html, update-requests.js, README.md, and CHANGES.md. Companion pages are unchanged.

# Pilot 0.3.3 · Formatted email copy

- Added Copy formatted email with HTML and plain-text clipboard formats, an inline-styled email card, and manual card-selection fallback if clipboard access is unavailable.
- Recipient preview now shows the email-friendly version. The standalone HTML download remains available.
- Added instructions to replace the email draft body using normal Paste. Clarified that Mail controls the actual sending account and ordinary replies.
- Copying still records only a prepared request. Sending and replies remain manually recorded; the data schema is unchanged.
- Versioned the script URL so this deployment requests the updated asset.

The user deployed 0.3.2 and confirmed the plain-text email draft opens. Version 0.3.3 has not been deployed by the assistant. Upload index.html, update-requests.js, README.md, and CHANGES.md over their existing names. Both companion pages are unchanged.

Validation: source syntax and isolated regression checks, including dual-format clipboard payloads, denied/unavailable clipboard handling, escaping, and excluded private fields. Actual clipboard/paste appearance requires testing in the user's browser and Mail. Test normal paste, reply links, and manual-copy fallback with fictional data before sharing with participants.

# Pilot 0.3.2 · Waiting For requests

## Added in 0.3.2

- Request an update from any Waiting For record: editable recipient/sender details, subject, message, deliberately included context, response date, and optional existing response-form link.
- Responsive recipient preview, copied plain-text message, email-draft link, and self-contained styled HTML download. No recipient is contacted automatically.
- Prepared-request snapshots and append-only manual sent/reply events. All-history access preserves visibility after a Waiting For item is deleted. Recording a reply never automatically closes the underlying item.
- Strict local-history writes with readback checks, stale-tab protection, input validation, escaped recipient content, and HTTPS-only external form links.
- Request history included in schema-11 JSON exports/imports and demo recovery. Existing 0.3.1 import/undo protections retained.
- New `update-requests.js` asset must be uploaded beside `index.html`.

Automated email delivery, recipient-page hosting, reply syncing, and open/click tracking are not implemented. The response choices in the styled request are instructions for replying, not buttons that submit data. A linked external form can be interactive, but it remains separate from the dashboard.

## Additional validation

48 source and isolated-logic checks pass: 11 request-specific checks plus 37 prior import, recovery, and status checks. Both inline scripts and the new external script parse. New tests cover privacy boundaries, markup escaping, links/email encoding, local event history, quota errors, stale writes, and JSON import/undo of request history. These do not substitute for live-browser testing.

Before sharing with participants, use fictional data to open a request on desktop and phone, test all four preparation actions, cancel and confirm a manual sent record, record two replies, and verify the original Waiting For status stays unchanged. Verify history after reload, after deleting its Waiting For item, and after a JSON export/import. Test Escape/Close and keyboard navigation in the request dialog. Confirm generated downloads contain only the previewed material.

Compared with the user-supplied GitHub ZIP from commit `ace3bd35689b114c74274ce35bc3f128deb7181e` (August 24, 2026): all four repository files exactly match the original baseline used for this release. No additional repository changes require merging. Replace `index.html` and `README.md`; add `update-requests.js` and `CHANGES.md`. Both companion HTML pages are byte-for-byte unchanged. This comparison verifies the supplied repository snapshot, not any subsequent commits. Nothing has been deployed or sent.

# Pilot 0.3.1 readiness pass (included)

## Changed

- Optional demo-first welcome without treating dismissal as completed setup.
- Demo exit keeps the original workspace recovery copy until native-storage restoration is checked.
- Schema-11 import validation, explicit replace confirmation, verified pre-import safety copy, exact text readback, rollback attempts, and Undo last import.
- Incoming backups cannot award their own restore-verification status. Reports distinguish exact write verification from post-load collection counts.
- Export/request and backup-checklist wording replaces misleading save/readiness assurances. Snapshot clicks no longer automatically complete the weekly review's manual backup checkbox.
- Backup-location text is inserted as text, not interpreted as markup.
- Visible dashboard version labels aligned at Pilot 0.3.1. Data schema remains 11. Companion pages are unchanged.

## Validation completed

The final two inline scripts compile. Static HTML IDs are unique. Isolated Node tests use synthetic storage and DOM adapters, not browser or real user data. They cover schema and shape validation, cancellation, quota/write failures, rollback, undo, exact text mismatches despite equal record counts, transient-key exclusion, verification-status honesty, literal text rendering, welcome behavior, and demo recovery.

This is a bounded readiness pass, not a comprehensive security audit or production certification. The existing app still uses forgiving storage wrappers outside the protected import/restore paths. In particular, storage limits can interrupt fictional-demo seeding; the original recovery snapshot remains available, but sample records may be incomplete. Multi-tab conflicts are not locked out. Browser-local data and recovery copies remain vulnerable to browser cleanup and device loss.

## Live-site checklist before sharing with participants

Use a separate browser profile and fictional information for these checks. Never clear an established workspace simply to obtain a clean test.

1. Open the hosted dashboard in the test profile. Confirm the welcome chooser, keyboard navigation, close behavior, and mobile layout.
2. Add a distinctive fictional note, enter the built-in demo, exit, and confirm the original note and settings return.
3. Follow the proposed short demonstration: Quick Capture → a fictional Waiting For commitment → a return date → Open Loops → Return Queue → Open source.
4. Export JSON and a human-readable archive. Confirm both files actually exist and open. Keep media separate.
5. Modify the fictional note, select the JSON backup, and cancel. Confirm nothing changes. Repeat, confirm import, and inspect the report and restored note. Use Undo last import and confirm the pre-import note returns.
6. Try an unrelated JSON file and an unsupported-schema copy. Confirm rejection without changes. Test storage-denied and quota-limited behavior in a disposable test profile if available.
7. Refresh and reopen the hosted site; check records, welcome behavior, report behavior, and recovery controls. Check both companion links.

Do not treat source-level test results as proof that these live interactions have passed. This package has not been published or sent to prospects.
