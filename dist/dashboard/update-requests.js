/* Waiting For requests. Local preparation and user-recorded history only.
   No mail is sent, no recipient is contacted, and no opens are tracked here. */
(function (root) {
  'use strict';
  const KEY = 'pld_update_requests';
  const FIELDS = ['toName','toEmail','fromName','fromEmail','subject','message','context','responseBy','responseUrl'];
  const STATUSES = ['Confirmed','Need more information','Unable to help','Other update'];
  const esc = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const id = () => root.crypto.randomUUID();
  const stamp = () => new Date().toISOString();
  const localDate = () => { const date = new Date(); return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-'); };
  function email(value) {
    const text = String(value || '').trim();
    if (text && (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(text) || /[\r\n?&#]/.test(text))) throw Error('Use one valid email address per email field.');
    return text;
  }
  function responseURL(value) {
    if (!String(value || '').trim()) return '';
    let url;
    try { url = new URL(String(value).trim()); } catch { throw Error('Enter a complete HTTPS response-form link.'); }
    if (url.protocol !== 'https:' || url.username || url.password) throw Error('The optional response form must use an HTTPS link without embedded credentials.');
    return url.href;
  }
  function validate(input) {
    const result = {};
    FIELDS.forEach(key => {
      if (typeof input[key] !== 'string') throw Error('Request fields must contain text.');
      result[key] = input[key].trim();
    });
    if (!result.subject || !result.message) throw Error('Add a subject and a request before saving.');
    if (result.subject.length > 180 || result.message.length > 4000 || result.context.length > 2000) throw Error('Keep the subject under 180 characters, request under 4,000, and context under 2,000.');
    if (/[\r\n]/.test(result.subject)) throw Error('Keep the subject on one line.');
    result.toEmail = email(result.toEmail); result.fromEmail = email(result.fromEmail);
    result.responseUrl = responseURL(result.responseUrl);
    if (result.responseBy && (!/^\d{4}-\d{2}-\d{2}$/.test(result.responseBy) || !Number.isFinite(Date.parse(result.responseBy + 'T12:00:00Z')) || new Date(result.responseBy + 'T12:00:00Z').toISOString().slice(0,10) !== result.responseBy)) throw Error('Choose a valid response date.');
    return result;
  }
  function defaults(item, sender = '') {
    return {toName: item.delegatedTo || '', toEmail: '', fromName: sender, fromEmail: '',
      subject: 'Update requested: ' + (item.outcome || 'our next step').slice(0,150),
      message: 'Could you share an update on the following?\n\n' + (item.outcome || ''),
      context: '', responseBy: item.checkBackDate || '', responseUrl: ''};
  }
  function plain(request) {
    return [request.subject, '', request.toName ? 'Hello ' + request.toName + ',' : 'Hello,', '', request.message,
      request.context ? '\nContext\n' + request.context : '',
      request.responseBy ? '\nPlease respond by ' + request.responseBy : '',
      '\nPlease reply with: Confirmed / Need more information / Unable to help, and any useful details.',
      request.responseUrl ? '\nResponse form: ' + request.responseUrl : '',
      request.fromEmail ? '\nReply to: ' + request.fromEmail : '',
      request.fromName ? '\nThank you,\n' + request.fromName : '\nThank you.',
      request.id ? '\nRequest reference: ' + request.id : ''].filter(value => value !== '').join('\n');
  }
  function mailto(request, reply = false) {
    const address = email(reply ? request.fromEmail : request.toEmail);
    if (!address) throw Error(reply ? 'Add your reply email first.' : 'Add the recipient email, or use Copy plain text instead.');
    const subject = reply ? 'Re: ' + request.subject : request.subject;
    const body = reply ? 'Update: [Confirmed / Need more information / Unable to help]\n\nDetails:\n\nRequest reference: ' + (request.id || '') : plain(request);
    // Keep the address separator literal for mail handlers that parse it before decoding.
    const encodedAddress = encodeURIComponent(address).replace(/%40/g, '@');
    const url = 'mailto:' + encodedAddress + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    if (url.length > 7000) throw Error('This request is too long for a reliable email draft link. Use Copy plain text and paste it into your email.');
    return url;
  }
  function cardHTML(request) {
    const formURL = responseURL(request.responseUrl);
    const replyLink = request.fromEmail ? '<a class="ur-link" href="' + esc(mailto(request, true)) + '">Reply by email</a>' : '';
    return '<article class="ur-card"><p class="ur-kicker">A REQUEST FOR AN UPDATE</p><h2>' + esc(request.subject) + '</h2>' +
      '<p class="ur-meta">' + esc(request.fromName ? 'From ' + request.fromName : 'A shared next step') + (request.toName ? ' · For ' + esc(request.toName) : '') + '</p>' +
      '<div class="ur-message">' + esc(request.message) + '</div>' +
      (request.context ? '<section class="ur-context"><h3>Helpful context</h3><p class="ur-message">' + esc(request.context) + '</p></section>' : '') +
      (request.responseBy ? '<p class="ur-date">Please respond by <strong>' + esc(request.responseBy) + '</strong></p>' : '') +
      '<section class="ur-response"><h3>A short reply is enough</h3><p>Confirmed · Need more information · Unable to help</p><p>Please add any useful details or a proposed next step.</p>' + replyLink +
      (formURL ? '<p><a class="ur-link" target="_blank" rel="noopener noreferrer" href="' + esc(formURL) + '">Open response form</a></p><p class="ur-meta">Response form: ' + esc(new URL(formURL).hostname) + '</p>' : '') +
      (!replyLink && !formURL ? '<p>Reply to the person who sent you this request.</p>' : '') + '</section>' +
      '<footer class="ur-meta">' + (request.id ? 'Request reference: ' + esc(request.id) + '<br>' : '') + 'This page contains only the request shown here. It has no access to the sender’s dashboard. Replies go through email or the linked form.</footer></article>';
  }
  const CARD_CSS = '.ur-card{background:#fffdf8;border:1px solid #deded2;border-top:6px solid #4e695d;border-radius:16px;padding:clamp(22px,4vw,42px);color:#26372e;font:16px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}.ur-card h2{font:700 clamp(24px,4vw,34px)/1.2 Georgia,serif;margin:10px 0 18px}.ur-card h3{font:700 18px/1.3 system-ui,sans-serif}.ur-kicker{font-size:11px;letter-spacing:.16em;font-weight:800;color:#a05a3e}.ur-meta{font-size:13px;color:#58665e}.ur-message{white-space:pre-wrap}.ur-context{border-left:3px solid #d7ded6;padding-left:16px;margin:24px 0}.ur-date{background:#eef2eb;padding:12px;border-radius:8px}.ur-response{border-top:1px solid #deded2;margin-top:26px;padding-top:10px}.ur-link{display:inline-block;color:#fff!important;background:#4e695d;padding:10px 16px;border-radius:8px;text-decoration:none}.ur-card footer{border-top:1px solid #deded2;margin-top:28px;padding-top:16px}';
  function emailHTML(request) {
    const data = {...validate(request), id: request.id || ''};
    const lines = value => esc(value).replace(/\r?\n/g, '<br>');
    const paragraph = body => '<p style="margin:0 0 20px;font:16px/1.6 Arial,sans-serif;color:#26372e">' + body + '</p>';
    const link = (url, label) => '<a href="' + esc(url) + '" style="display:inline-block;background:#4e695d;color:#ffffff;padding:12px 18px;border-radius:6px;text-decoration:none;font:700 16px Arial,sans-serif">' + label + '</a>';
    return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="width:100%;max-width:640px;border-collapse:separate;background:#fffdf8;border:1px solid #deded2;border-top:6px solid #4e695d;border-radius:12px"><tr><td style="padding:28px;word-wrap:break-word;overflow-wrap:anywhere">' +
      '<p style="margin:0 0 16px;font:700 12px Arial,sans-serif;letter-spacing:2px;color:#a05a3e">A REQUEST FOR AN UPDATE</p>' +
      '<h2 style="margin:0 0 20px;font:700 30px/1.2 Georgia,serif;color:#26372e">' + esc(data.subject) + '</h2>' +
      paragraph(esc(data.fromName ? 'From ' + data.fromName : 'A shared next step') + (data.toName ? ' · For ' + esc(data.toName) : '')) +
      paragraph(lines(data.message)) +
      (data.context ? paragraph('<strong>Helpful context</strong><br>' + lines(data.context)) : '') +
      (data.responseBy ? '<p style="margin:0 0 24px;padding:14px;background:#eef2eb;color:#26372e;font:16px/1.6 Arial,sans-serif">Please respond by <strong>' + esc(data.responseBy) + '</strong></p>' : '') +
      '<h3 style="border-top:1px solid #deded2;padding-top:20px;margin:0 0 12px;font:700 20px Arial,sans-serif;color:#26372e">A short reply is enough</h3>' +
      paragraph('Confirmed · Need more information · Unable to help<br>Please add any useful details or a proposed next step.') +
      (data.fromEmail ? paragraph(link(mailto(data, true), 'Reply by email')) + paragraph('Reply email: ' + esc(data.fromEmail)) : '') +
      (data.responseUrl ? paragraph(link(data.responseUrl, 'Open response form')) : '') +
      (!data.fromEmail && !data.responseUrl ? paragraph('Reply to the person who sent you this request.') : '') +
      '<p style="border-top:1px solid #deded2;padding-top:16px;margin:0;font:12px/1.5 Arial,sans-serif;color:#58665e">' +
      (data.id ? 'Request reference: ' + esc(data.id) + '<br>' : '') + 'Only this request is shared. Replies go through email or the linked form.</p></td></tr></table>';
  }
  function copyFormatted(request, environment = root) {
    if (!environment.navigator?.clipboard?.write || !environment.ClipboardItem) return Promise.reject(Error('Formatted clipboard unavailable.'));
    return environment.navigator.clipboard.write([new environment.ClipboardItem({
      'text/html': new Blob([emailHTML(request)], {type:'text/html'}),
      'text/plain': new Blob([plain(request)], {type:'text/plain'})
    })]);
  }
  function documentHTML(request) {
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>' + esc(request.subject) + '</title><style>body{margin:0;padding:24px;background:#eef0e9}main{max-width:760px;margin:auto}' + CARD_CSS + '</style></head><body><main>' + cardHTML(request) + '</main></body></html>';
  }
  function readLedger(storage) {
    const raw = storage.getItem(KEY);
    let records;
    try { records = raw === null ? [] : JSON.parse(raw); } catch { throw Error('Request history could not be read. Export a dashboard backup before attempting recovery.'); }
    if (!Array.isArray(records) || records.some(record => !record || typeof record !== 'object' || Array.isArray(record) || Object.values(record).some(value => typeof value !== 'string') || !['request','sent','reply'].includes(record.kind) || !record.id || !record.waitingId || !record.createdAt || !Number.isFinite(Date.parse(record.createdAt)))) throw Error('Request history has an invalid structure. Nothing was replaced.');
    const ids = new Set();
    records.forEach(record => {
      if (ids.has(record.id)) throw Error('Request history contains duplicate identifiers. Nothing was replaced.');
      ids.add(record.id);
      if (record.kind === 'request') validate(record);
      if (record.kind === 'reply' && (!STATUSES.includes(record.replyStatus) || !record.replyNote || !record.occurredOn)) throw Error('A recorded reply is incomplete. Nothing was replaced.');
    });
    return {raw, records};
  }
  function append(storage, expectedRaw, event) {
    const current = readLedger(storage);
    if (current.raw !== expectedRaw) throw Error('Request history changed in another tab. Close and reopen this window before saving.');
    if (current.records.some(record => record.id === event.id)) throw Error('This event is already saved.');
    if (event.kind !== 'request' && !current.records.some(record => record.kind === 'request' && record.id === event.requestId && record.waitingId === event.waitingId)) throw Error('The original request is no longer available.');
    const serialized = JSON.stringify([...current.records, event]);
    // Validate the complete candidate before touching storage.
    readLedger({getItem: () => serialized});
    try {
      storage.setItem(KEY, serialized);
      if (storage.getItem(KEY) !== serialized) throw Error('Saved request could not be read back.');
    } catch (cause) {
      try { if (current.raw === null) storage.removeItem(KEY); else storage.setItem(KEY, current.raw); } catch {}
      throw Error('The browser could not save request history. Nothing was sent. Keep this draft and export a backup before retrying.');
    }
    return {raw: serialized, records: [...current.records, event]};
  }

  let dialog, form, activeItem, savedId = '', ledger, opener;
  const byId = name => root.document.getElementById(name);
  function notice(text, error = false) { const node = byId('urNotice'); node.textContent = text; node.style.color = error ? '#9d3027' : '#365747'; }
  function protect(run) { return async () => { try { await run(); } catch (error) { notice(error.message, true); } }; }
  function fields() { return Object.fromEntries(FIELDS.map(key => [key, form.elements.namedItem(key).value])); }
  function showPreview() {
    try {
      const request = validate(fields());
      byId('urPreview').innerHTML = emailHTML({...request, id: savedId});
      byId('urPreviewWarning').textContent = savedId ? 'Saved request. Only the content below is included when copied or downloaded.' : 'Preview only. Save, copy, or download to keep a prepared request in history.';
    } catch (error) { byId('urPreview').replaceChildren(); byId('urPreviewWarning').textContent = error.message; }
  }
  function ensureSaved() {
    const data = validate(fields());
    // Native reads make storage failures visible; the rest of the app's memory
    // fallback must not claim this communication history is saved.
    if (savedId) {
      const current = readLedger(root.localStorage);
      if (current.raw !== ledger.raw) throw Error('Request history changed. Close and reopen this window before continuing.');
      const saved = current.records.find(record => record.kind === 'request' && record.id === savedId);
      if (saved && FIELDS.every(key => saved[key] === data[key])) return saved;
    }
    const request = {...data, id: id(), kind: 'request', waitingId: activeItem.id, createdAt: stamp()};
    ledger = append(root.localStorage, ledger.raw, request);
    savedId = request.id; renderHistory(); showPreview();
    return request;
  }
  function download(request) {
    const blob = new Blob([documentHTML(request)], {type: 'text/html;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = root.document.createElement('a');
    link.href = url; link.download = 'update-request-' + request.id.replace(/[^a-z0-9-]/gi,'').slice(0,48) + '.html';
    root.document.body.appendChild(link); link.click(); link.remove();
    root.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function loadRequest(request) {
    activeItem = {id:request.waitingId}; savedId = request.id;
    byId('urCompose').hidden = false;
    FIELDS.forEach(key => { form.elements.namedItem(key).value = request[key] || ''; });
    byId('urReplyPanel').hidden = true;
    byId('urCopyFallback').hidden = true; byId('urFormattedFallback').hidden = true;
    renderHistory(); showPreview(); notice('Viewing a saved request. Editing it creates a new prepared request.');
    dialog.scrollTop = 0;
  }
  function recordEvent(request, kind, extras = {}) {
    ledger = append(root.localStorage, ledger.raw, {id:id(), kind, requestId:request.id, waitingId:request.waitingId, createdAt:stamp(), ...extras});
    renderHistory();
  }
  function renderHistory() {
    const container = byId('urHistory'); container.replaceChildren();
    const requests = ledger.records.filter(record => record.kind === 'request' && (!activeItem || record.waitingId === activeItem.id)).slice().reverse();
    byId('urHistoryTitle').textContent = activeItem ? 'Requests for this Waiting For item' : 'All update requests';
    if (!requests.length) { container.textContent = 'No requests prepared yet.'; return; }
    requests.forEach(request => {
      const entry = root.document.createElement('article'); entry.className = 'ur-history-entry';
      const title = root.document.createElement('h4'); title.textContent = request.subject; entry.appendChild(title);
      const recipient = root.document.createElement('p'); recipient.textContent = 'For ' + (request.toName || request.toEmail || 'recipient not named'); entry.appendChild(recipient);
      const events = ledger.records.filter(record => record.requestId === request.id);
      const lines = root.document.createElement('ul');
      const prepared = root.document.createElement('li'); prepared.textContent = 'Prepared · ' + new Date(request.createdAt).toLocaleString(); lines.appendChild(prepared);
      events.forEach(event => {
        const line = root.document.createElement('li');
        line.textContent = event.kind === 'sent' ? 'Marked sent by you · ' + new Date(event.createdAt).toLocaleString() : 'Reply recorded by you · ' + event.replyStatus + ' · Received ' + event.occurredOn + '\n' + event.replyNote;
        line.style.whiteSpace = 'pre-wrap'; lines.appendChild(line);
      }); entry.appendChild(lines);
      const actions = root.document.createElement('div'); actions.className = 'ur-actions';
      function button(label, action) { const btn = root.document.createElement('button'); btn.type = 'button'; btn.className = 'btn small'; btn.textContent = label; btn.addEventListener('click', protect(action)); actions.appendChild(btn); }
      button('View request', () => loadRequest(request));
      if (!events.some(event => event.kind === 'sent')) button('Mark sent', () => {
        if (!root.confirm('Have you sent this request yourself? This records your confirmation; it does not send or verify delivery.')) return;
        recordEvent(request, 'sent'); notice('Marked sent by you. Delivery and reading are not tracked.');
      });
      button('Record a reply', () => {
        byId('urReplyPanel').hidden = false; byId('urReplyForm').dataset.requestId = request.id;
        byId('urReplySubject').textContent = request.subject;
        byId('urReplyForm').reset(); byId('urReceivedOn').value = localDate();
        byId('urReplyStatus').focus();
      });
      entry.appendChild(actions); container.appendChild(entry);
    });
  }
  function initialize() {
    if (dialog) return;
    const style = root.document.createElement('style');
    style.textContent = CARD_CSS + '\n#urDialog{box-sizing:border-box;width:min(1150px,96vw);max-width:96vw;max-height:92dvh;border:1px solid #d9ded6;border-radius:20px;padding:0;background:#f8f8f2;color:#26372e;overflow:auto}#urDialog::backdrop{background:rgba(23,39,30,.6)}#urDialog *{box-sizing:border-box}#urDialog [hidden]{display:none!important}.ur-shell{padding:clamp(18px,3vw,32px)}.ur-head{display:flex;justify-content:space-between;gap:20px;align-items:start}.ur-head h2{margin:0;font:700 30px/1.2 Georgia,serif}.ur-sub{font-size:14px;line-height:1.55;color:#55635a}.ur-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;margin-top:20px}.ur-fields{display:grid;grid-template-columns:1fr 1fr;gap:14px}.ur-fields label{display:block;font:600 13px/1.4 system-ui,sans-serif}.ur-wide{grid-column:1/-1}#urDialog input,#urDialog textarea,#urDialog select{display:block;width:100%;padding:10px;border:1px solid #bbc6bb;border-radius:8px;background:white;color:#23352b;font:16px/1.45 system-ui,sans-serif;margin-top:5px}#urDialog textarea{min-height:100px;resize:vertical}.ur-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}#urNotice{position:sticky;top:0;background:#f0f3ea;padding:12px;z-index:1;font:600 14px/1.4 system-ui,sans-serif;min-height:44px}.ur-history-entry{background:white;padding:18px;border:1px solid #d9ded6;border-radius:12px;margin:12px 0}.ur-history-entry h4{margin:0;font-size:17px}.ur-history-entry p,.ur-history-entry li{font-size:14px;overflow-wrap:anywhere}.ur-history-entry li{margin-bottom:8px}#urReplyPanel{background:#edf2e9;padding:20px;border-radius:12px;margin-top:18px}#urDialog button:focus-visible,#urDialog a:focus-visible{outline:3px solid #ad654b;outline-offset:3px}@media(max-width:760px){.ur-grid,.ur-fields{grid-template-columns:1fr}.ur-wide{grid-column:auto}.ur-head h2{font-size:25px}}';
    root.document.head.appendChild(style);
    dialog = root.document.createElement('dialog'); dialog.id = 'urDialog'; dialog.setAttribute('aria-labelledby','urTitle');
    dialog.innerHTML = `<div class="ur-shell"><header class="ur-head"><div><p class="ur-kicker">WAITING FOR · FOLLOW-THROUGH</p><h2 id="urTitle">Request an update</h2><p class="ur-sub">Prepare a clear request, send it through your own email, and keep a record of what comes back.</p></div><button class="btn" type="button" id="urClose" aria-label="Close update requests">Close</button></header>
      <p id="urDemoNotice" class="ur-sub" hidden>Fictional demonstration: requests prepared here belong to the demo and are removed when you exit it. Use sample recipient details.</p><p id="urNotice" role="status" aria-live="polite"></p>
      <div id="urCompose" class="ur-grid"><section><form id="urForm"><div class="ur-fields">
      <label>Recipient name<input name="toName" maxlength="160"></label><label>Recipient email<input name="toEmail" type="email" maxlength="254" autocomplete="off"></label>
      <label>Your name<input name="fromName" maxlength="160"></label><label>Reply email shown in request<input name="fromEmail" type="email" maxlength="254" autocomplete="email"></label>
      <label class="ur-wide">Subject<input name="subject" maxlength="180" required></label>
      <label class="ur-wide">What are you asking?<textarea name="message" maxlength="4000" rows="5" required></textarea></label>
      <label class="ur-wide">Context to share (optional)<textarea name="context" maxlength="2000" placeholder="Only add context you want the recipient to receive."></textarea></label>
      <label>Respond by<input name="responseBy" type="date"></label>
      <label>Existing response-form link (optional)<input name="responseUrl" type="url" placeholder="https://…" maxlength="2000"></label></div>
      <p class="ur-sub">Private notes, source references, attachments, and other dashboard items are excluded. Review the preview before sharing. A linked form is managed separately; its replies do not sync here.</p>
      <div class="ur-actions"><button class="btn primary" type="submit">Save prepared request</button><button class="btn" type="button" id="urCopyFormatted">Copy formatted email</button><button class="btn" type="button" id="urCopy">Copy plain text</button><button class="btn" type="button" id="urEmail">Open email draft</button><button class="btn" type="button" id="urDownload">Download styled request</button></div><p class="ur-sub">For a styled email: copy formatted email, open the email draft, then replace its message body with a normal paste (Command+V on Mac, Ctrl+V on Windows). Keep the recipient and subject. Your email app controls the sending account and ordinary replies; the reply email above is shown in the request and used by its Reply by email link. Formatting may vary by email app.</p></form>
      <div id="urFormattedFallback" hidden><p class="ur-sub">Automatic formatted copy was unavailable. Select the card below, copy it with Command+C or Ctrl+C, and paste into your email. Check the formatting before sending.</p><button class="btn" type="button" id="urSelectFormatted">Select email card</button><div id="urFormattedCard" tabindex="0" aria-label="Formatted email card for manual copying"></div></div>
      <div id="urCopyFallback" hidden><label for="urCopyText">Select and copy this message</label><textarea id="urCopyText" readonly rows="8"></textarea></div></section>
      <section><h3>Recipient preview</h3><p class="ur-sub" id="urPreviewWarning"></p><div id="urPreview"></div></section></div>
      <section><div class="ur-head" style="margin-top:28px"><h3 id="urHistoryTitle">Request history</h3><button class="btn small" id="urAllHistory" type="button">Show all requests</button></div><p class="ur-sub">Stored in this browser and included in JSON backups. Sending and replies are recorded by you; email delivery, opens, link visits, and form responses are not automatically tracked. Recording a reply does not close the Waiting For item.</p><div id="urHistory"></div></section>
      <section id="urReplyPanel" hidden><h3>Record a reply you received</h3><p id="urReplySubject"></p><form id="urReplyForm"><div class="ur-fields"><label>Response<select id="urReplyStatus" required><option>Confirmed</option><option>Need more information</option><option>Unable to help</option><option>Other update</option></select></label><label>Received on<input id="urReceivedOn" type="date" required></label><label class="ur-wide">Reply or your summary<textarea id="urReplyNote" maxlength="4000" required></textarea></label></div><div class="ur-actions"><button class="btn primary" type="submit">Save recorded reply</button><button class="btn" id="urCancelReply" type="button">Cancel</button></div></form></section></div>`;
    root.document.body.appendChild(dialog); form = byId('urForm');
    byId('urClose').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => { if (opener && opener.isConnected) opener.focus(); });
    form.addEventListener('input', () => { savedId = ''; byId('urCopyFallback').hidden = true; byId('urFormattedFallback').hidden = true; showPreview(); notice('Draft changed. It has not been sent.'); });
    form.addEventListener('submit', event => { event.preventDefault(); protect(() => { ensureSaved(); notice('Prepared request saved. Nothing has been sent.'); })(); });
    function selectFormattedCard() {
      const card = byId('urFormattedCard'); card.focus();
      const range = root.document.createRange(); range.selectNodeContents(card);
      const selection = root.getSelection(); selection.removeAllRanges(); selection.addRange(range);
    }
    byId('urSelectFormatted').addEventListener('click', protect(selectFormattedCard));
    byId('urCopyFormatted').addEventListener('click', protect(async () => {
      const request = ensureSaved();
      byId('urFormattedFallback').hidden = true; byId('urCopyFallback').hidden = true;
      try {
        await copyFormatted(request);
        notice('Formatted email copied. Open the email draft, select its message body, and paste normally. Check formatting and the sending account before sending.');
      } catch {
        byId('urFormattedCard').innerHTML = emailHTML(request);
        byId('urFormattedFallback').hidden = false;
        selectFormattedCard();
        notice('Automatic formatted copy was unavailable. The email card below is selected: press Command+C or Ctrl+C, then paste into your email.');
      }
    }));
    byId('urCopy').addEventListener('click', protect(async () => {
      const request = ensureSaved(); const text = plain(request);
      try { await root.navigator.clipboard.writeText(text); notice('Message copied. Paste it into your email and send it yourself.'); }
      catch { byId('urCopyFallback').hidden = false; byId('urCopyText').value = text; byId('urCopyText').focus(); byId('urCopyText').select(); notice('Clipboard access is unavailable. Copy the selected message below.'); }
    }));
    byId('urEmail').addEventListener('click', protect(() => { const request = ensureSaved(); const href = mailto(request); root.location.href = href; notice('Plain-text draft requested. To use the styled version, replace its message body with the formatted email you copied. Review the sending account, send in your email app, then mark sent here.'); }));
    byId('urDownload').addEventListener('click', protect(() => { download(ensureSaved()); notice('Styled request download requested. Confirm the file was saved, then attach or share it yourself. Nothing has been sent.'); }));
    byId('urAllHistory').addEventListener('click', protect(() => { ledger = readLedger(root.localStorage); activeItem = null; byId('urCompose').hidden = true; byId('urReplyPanel').hidden = true; renderHistory(); notice('Showing all requests, including those whose Waiting For item was deleted.'); }));
    byId('urCancelReply').addEventListener('click', () => { byId('urReplyPanel').hidden = true; });
    byId('urReplyForm').addEventListener('submit', event => { event.preventDefault(); protect(() => {
      const request = ledger.records.find(record => record.kind === 'request' && record.id === byId('urReplyForm').dataset.requestId);
      if (!request) throw Error('The original request is unavailable.');
      const occurredOn = byId('urReceivedOn').value;
      validate({...request, responseBy:occurredOn});
      if (!occurredOn || occurredOn > localDate()) throw Error('Choose the date you received the reply, today or earlier.');
      const replyNote = byId('urReplyNote').value.trim(); if (!replyNote) throw Error('Add the reply or a short summary.');
      recordEvent(request,'reply',{occurredOn,replyNote,replyStatus:byId('urReplyStatus').value});
      byId('urReplyPanel').hidden = true; notice('Reply recorded by you. Review the original Waiting For item to decide the next action.');
    })(); });
  }
  function open(item) {
    initialize(); opener = root.document.activeElement;
    activeItem = item || null; savedId = '';
    byId('urReplyPanel').hidden = true; byId('urCopyFallback').hidden = true; byId('urFormattedFallback').hidden = true;
    byId('urCompose').hidden = !item;
    if (!dialog.open) dialog.showModal(); dialog.scrollTop = 0;
    try {
      ledger = readLedger(root.localStorage);
      byId('urDemoNotice').hidden = root.localStorage.getItem('pld_pilot_demo_active') !== 'true' && !root.localStorage.getItem('pld_pilot_pre_demo_snapshot');
      if (item) {
        const data = defaults(item, byId('principalName')?.value || '');
        FIELDS.forEach(key => { form.elements.namedItem(key).value = data[key]; }); showPreview();
      }
      renderHistory(); notice('Local preparation and manual history. No automatic sending or reply syncing.');
    } catch (error) { byId('urCompose').hidden = true; byId('urHistory').replaceChildren(); notice(error.message, true); }
  }
  const api = {open, showHistory: () => open(null)};
  if (typeof module !== 'undefined' && module.exports) module.exports = {KEY,FIELDS,STATUSES,validate,defaults,plain,mailto,cardHTML,emailHTML,copyFormatted,documentHTML,readLedger,append};
  else root.PLDUpdateRequests = Object.freeze(api);
})(globalThis);
