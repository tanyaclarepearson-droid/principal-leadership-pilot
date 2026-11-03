(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else {
    root.PLDPilotGate = api;
    api.boot(root.PLDPilotAccess || {});
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const DAY = 24 * 60 * 60 * 1000;

  function parseTimestamp(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  function accessState(config, nowValue) {
    const now = nowValue instanceof Date ? nowValue : new Date(nowValue || Date.now());
    if (!config || config.enabled !== true) return { state: "disabled", now };
    const startsAt = parseTimestamp(config.startsAt);
    const expiresAt = parseTimestamp(config.expiresAt);
    if (!startsAt || !expiresAt || startsAt >= expiresAt) {
      return { state: "invalid", now, startsAt, expiresAt };
    }
    if (now < startsAt) return { state: "upcoming", now, startsAt, expiresAt };
    if (now > expiresAt) return { state: "expired", now, startsAt, expiresAt };
    return {
      state: "active",
      now,
      startsAt,
      expiresAt,
      daysRemaining: Math.max(1, Math.ceil((expiresAt.getTime() - now.getTime()) / DAY))
    };
  }

  function formatDate(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "the configured date";
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric", month: "long", day: "numeric"
    }).format(date);
  }

  function mailto(config, state) {
    const email = typeof config.contactEmail === "string" ? config.contactEmail.trim() : "";
    if (!email) return "";
    const subject = state === "expired"
      ? "Continue my Principal Leadership Dashboard access"
      : "Principal Leadership Dashboard pilot access";
    const participant = config.participantName ? `Participant: ${config.participantName}\n` : "";
    const id = config.pilotId ? `Pilot ID: ${config.pilotId}\n` : "";
    const body = `${participant}${id}\nI would like to discuss continuing or extending access to the Principal Leadership Dashboard.`;
    return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function injectStyles() {
    if (document.getElementById("pldPilotAccessStyles")) return;
    const style = document.createElement("style");
    style.id = "pldPilotAccessStyles";
    style.textContent = `
      html.pld-access-pending body { visibility: hidden; }
      .pld-pilot-banner {
        position: sticky; top: 0; z-index: 100000; display: flex;
        align-items: center; justify-content: center; gap: .65rem; flex-wrap: wrap;
        padding: .62rem 1rem; color: #fffdf8; background: #344d42;
        border-bottom: 1px solid rgba(255,255,255,.18);
        font: 700 .88rem/1.35 Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .pld-pilot-banner span { font-weight: 500; opacity: .92; }
      .pld-access-overlay {
        position: fixed; inset: 0; z-index: 2147483647; display: grid;
        place-items: center; padding: 1.25rem; overflow: auto;
        background: rgba(35,48,45,.78); backdrop-filter: blur(7px);
        font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .pld-access-card {
        width: min(700px, 100%); padding: clamp(1.45rem, 5vw, 2.6rem);
        border: 1px solid #d9d4c8; border-top: 10px solid #4f6659;
        border-radius: 24px; background: #fffdf8; color: #23302d;
        box-shadow: 0 28px 80px rgba(18,29,24,.28);
      }
      .pld-access-kicker { margin: 0 0 .65rem; color: #a05a3e; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
      .pld-access-card h1 { margin: 0 0 .8rem; font: 800 clamp(2rem, 6vw, 3.3rem)/1.05 Georgia, serif; }
      .pld-access-card p { margin: .65rem 0; font-size: 1.04rem; line-height: 1.55; }
      .pld-access-note { margin-top: 1.25rem !important; padding: 1rem 1.1rem; border-radius: 14px; background: #eaf0ea; }
      .pld-access-actions { display: flex; gap: .7rem; flex-wrap: wrap; margin-top: 1.4rem; }
      .pld-access-action {
        display: inline-flex; align-items: center; justify-content: center;
        min-height: 46px; padding: .72rem 1rem; border: 1px solid #4f6659;
        border-radius: 12px; color: #344d42; background: transparent;
        font: inherit; font-size: .96rem; font-weight: 750; line-height: 1.2;
        text-decoration: none; cursor: pointer;
      }
      .pld-access-action.primary { color: #fff; background: #4f6659; }
      .pld-access-meta { margin-top: 1.25rem !important; color: #66736f; font-size: .86rem !important; }
      @media (max-width: 560px) {
        .pld-access-action { width: 100%; }
        .pld-pilot-banner { align-items: flex-start; justify-content: flex-start; }
      }
      @media print { .pld-pilot-banner, .pld-access-overlay { display: none !important; } }
    `;
    document.head.appendChild(style);
  }

  function button(label, className, handler) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = `pld-access-action ${className || ""}`.trim();
    item.textContent = label;
    item.addEventListener("click", handler);
    return item;
  }

  function link(label, href, primary) {
    const item = document.createElement("a");
    item.className = `pld-access-action${primary ? " primary" : ""}`;
    item.href = href;
    item.textContent = label;
    if (/^https?:/i.test(href)) item.rel = "noopener";
    return item;
  }

  function requestBackup() {
    const exportButton = document.getElementById("exportBtn");
    if (!exportButton) {
      alert("The dashboard backup control is not available yet. Keep this page open, refresh once, and try again before clearing browser data.");
      return;
    }
    exportButton.click();
  }

  function showBanner(config, status) {
    const banner = document.createElement("div");
    banner.className = "pld-pilot-banner no-print";
    banner.setAttribute("role", "status");
    if (config.activeMessage) banner.title = config.activeMessage;
    const cohort = document.createElement("strong");
    cohort.textContent = config.cohortName || "Principal Dashboard Pilot";
    const detail = document.createElement("span");
    const person = config.participantName ? `For ${config.participantName} · ` : "";
    detail.textContent = `${person}${status.daysRemaining} day${status.daysRemaining === 1 ? "" : "s"} remaining · Access through ${formatDate(status.expiresAt)}`;
    banner.append(cohort, detail);
    document.body.insertBefore(banner, document.body.firstChild);
  }

  function showGate(config, status) {
    const overlay = document.createElement("div");
    overlay.className = "pld-access-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "pldAccessTitle");

    const card = document.createElement("main");
    card.className = "pld-access-card";
    const kicker = document.createElement("p");
    kicker.className = "pld-access-kicker";
    kicker.textContent = config.cohortName || "Principal Dashboard Pilot";
    const heading = document.createElement("h1");
    heading.id = "pldAccessTitle";
    heading.tabIndex = -1;
    const body = document.createElement("p");

    if (status.state === "expired") {
      heading.textContent = "Your pilot access is paused";
      body.textContent = `This pilot period ended on ${formatDate(status.expiresAt)}. Your browser-local dashboard information has not been intentionally deleted.`;
    } else if (status.state === "upcoming") {
      heading.textContent = "Your pilot opens soon";
      body.textContent = `Access begins on ${formatDate(status.startsAt)}. Return to this same link when the pilot opens.`;
    } else {
      heading.textContent = "This pilot link needs configuration";
      body.textContent = "The access dates are missing or invalid. Contact the person who shared this link before entering information.";
    }

    const note = document.createElement("p");
    note.className = "pld-access-note";
    note.innerHTML = "<strong>Your work remains yours.</strong> Export is free; no purchase is required. You may stop, request an extension, or discuss optional paid continued use or support.  Keep this exact URL if access is continued. Before changing devices, browsers, or web addresses, download a dashboard backup and confirm that the file exists.";
    const actions = document.createElement("div");
    actions.className = "pld-access-actions";

    if (status.state === "expired" && typeof config.continuationUrl === "string" && /^https:\/\//i.test(config.continuationUrl)) {
      actions.appendChild(link("Continue access", config.continuationUrl, true));
    }
    const emailLink = mailto(config, status.state);
    if (emailLink) actions.appendChild(link(status.state === "expired" ? "Discuss continuation or request an extension" : "Contact Tanya", emailLink, status.state !== "expired" || !config.continuationUrl));
    actions.appendChild(button("Download workspace backup · free", "", requestBackup));

    const meta = document.createElement("p");
    meta.className = "pld-access-meta";
    meta.textContent = [config.participantName && `Participant: ${config.participantName}`, config.pilotId && `Pilot ID: ${config.pilotId}`].filter(Boolean).join(" · ");
    card.append(kicker, heading, body, note, actions);
    if (meta.textContent) card.appendChild(meta);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    window.setTimeout(() => heading.focus?.(), 0);
  }

  function render(config, status) {
    if (status.state === "active") showBanner(config, status);
    else if (status.state !== "disabled") showGate(config, status);
    document.documentElement.classList.remove("pld-access-pending");
  }

  function boot(config) {
    if (typeof document === "undefined") return accessState(config);
    const initial = accessState(config);
    if (initial.state === "disabled") return initial;
    document.documentElement.classList.add("pld-access-pending");
    injectStyles();
    const begin = function () {
      try {
        const status = accessState(config);
        render(config, status);
        if (status.state === "active") {
          window.setInterval(function () {
            const next = accessState(config);
            if (next.state !== "active") window.location.reload();
          }, 60000);
        }
      } catch (error) {
        document.documentElement.classList.remove("pld-access-pending");
        throw error;
      }
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin, { once: true });
    else begin();
  }

  return { parseTimestamp, accessState, formatDate, mailto, boot };
});
