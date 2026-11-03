/*
  Principal Leadership Four-Week Pilot access settings

  Make one copy of this site for each participant. Keep that copy on the same
  Netlify URL if access is extended or purchased so browser-local dashboard
  data remains available on the same origin.
*/
window.PLDPilotAccess = Object.freeze({
  enabled: false,
  cohortName: "Principal Leadership Four-Week Pilot",
  participantName: "",
  pilotId: "LEADERSHIP-001",

  // Use full ISO timestamps with a timezone offset, for example:
  // "2026-09-22T00:00:00-07:00"
  startsAt: "",
  expiresAt: "",

  contactName: "Tanya Pearson",
  contactEmail: "tanyaclarepearson@mac.com",

  // Add a payment or continuation page later. Leave blank for now and the
  // request-by-email action will remain the primary continuation path.
  continuationUrl: "",

  activeMessage: "Your pilot workspace remains private to this browser. Access pauses at the end of the pilot; your locally stored information is not automatically erased."
});
