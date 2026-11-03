# Principal Leadership Dashboard · Four-Week Pilot

New free four-week pilot wrapper around the existing Pilot 0.3.4 founding-access dashboard. The earlier $27 offer and original source files are unchanged. Includes the original dashboard, request composer, origin pages, and optional client-side date gate.

## Deploy
Upload the repository contents to GitHub; Netlify build command blank, publish directory `dist`. For drag-and-drop deploy, upload `dist` itself. Suggested site name: principal-leadership-pilot. The ChatGPT preview is private; use your Netlify address for participants.

## Start small
Recruit 3–5 principals or APs with a current practical need and willingness to return weekly. Ask for one routine and a workable start date. Send the welcome link; offer a brief orientation if needed. Follow up after their first use, once during weeks 2–3, and at week 4. Record first use, return, barriers, feedback, and next follow-up in your own contact tracker. Do not infer use from interest alone.

Each participant uses one browser/device. The guide has its own local saved plan and backup, separate from dashboard data. There is no registration backend, automatic email sending, telemetry, or cross-device sync. Guide dates do not change access.

## Optional individually timed access
Default: disabled, for browsing and demo. To enable, make a separate site copy for each participant. Edit dist/dashboard/pilot-access-config.js with a non-identifying pilot ID, full start/end ISO timestamps (28 days apart), contact details, enabled:true. Avoid putting private participant details in public source. Keep a separate site per individual schedule; changing a shared config changes dates for everyone on that site.

The gate is a trust-based browser-side pause, not password protection or secure paid licensing. Test configured dates before sharing. At expiry, free dashboard JSON export and a continuation/extension email link remain available. No checkout or automatic charge is implemented. Agree paid terms before any continuation purchase.

To extend, update expiresAt on the SAME site URL. To allow ongoing use, set enabled:false on that participant site. Never recycle or delete a participant site before they have exported their work. Dashboard JSON excludes media binaries; preserve photo/video originals separately. Existing dashboard storage keys/schema are preserved; a new URL does not automatically inherit the old workspace.

## Pilot review
Ask: What did you use this to do? What helped you return to a commitment or protect a priority? Where did you need help? Would you return without facilitation? Invite finish/export, extension, continued use, or PD/support. No outcome improvement is claimed from a four-week trial.

## Source and checks
Uses Principal-Leadership-Dashboard-Pilot-0.3.4-Founding-Access-v1.zip as the retained pilot-ready base. A separate later principal_landing_dashboard.html was found; it is not silently substituted for this established pilot workflow. Existing detailed notes remain in dist/dashboard/README.md.
