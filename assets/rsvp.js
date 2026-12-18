/* RSVP on the home page.
   The form is plain HTML in it.qmd / en.qmd. The guest already gave their name on the entry page, so
   the question is asked by first name ("Enea, will you be able to join?") and the name is sent along
   without being asked again (the name field shows only if the name is unknown).
   If the guest list pairs the guest with a partner ("Coppia con", see tools/sync_guests.py), one of the
   two answers for both: "Enea, will you and Gaia be able to join?" with a yes / no for each of them.
   Children listed under "Figli" get their own yes / no ("Ci sarà anche Leo?") once a parent is coming; the food question too. The answer goes where
   assets/rsvp-config.js says (with Google Forms: one row per person), and is remembered on this
   device so the guest sees it (and can change it) next time. */
(function () {
  // site.js (which knows the guest) loads at the end of the page, so wait for it
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  function init() {
  var form = document.getElementById('rsvp-form');
  if (!form) return;
  var C = window.RSVP_CONFIG || {}, en = document.body.classList.contains('page-en');
  var T = en ? {
    needName: 'Please write your name.', need: 'Please tell us whether you can join.', need2: 'Please answer for everyone.',
    fail: 'Something went wrong. Please try again, or write to us.',
    yes: 'Yes', no: 'No', thanksYes: 'Wonderful, see you there!', thanksNo: 'We will miss you!', thanksNo2: 'We will miss you both!',
    sent: 'Your answer has been sent.', mail: 'Your email app has opened with the answer ready: just press send.', wa: 'WhatsApp has opened with your answer ready: just press send.',
    by: 'Please reply by ', subject: 'RSVP: ', kidQ: 'Will {k} be coming too?', and: ' and ',
    L: { name: 'Name', attending: 'Coming', kids: 'Kids', diet: 'Food allergies / intolerances', notes: 'Message' },
    said: 'You said: ', isYes: ' is coming', isNo: ' cannot make it',
    sum1: function (a) { return a.attending === 'yes' ? 'You said: yes.' : 'You said: you cannot make it.'; }
  } : {
    needName: 'Scrivi il tuo nome.', need: 'Dicci se riuscirai a esserci.', need2: 'Rispondi per tutti.',
    fail: 'Qualcosa non ha funzionato. Riprova, oppure scrivici.',
    yes: 'Sì', no: 'No', thanksYes: 'Che bello, vi aspettiamo!', thanksNo: 'Ci mancherai!', thanksNo2: 'Ci mancherete!',
    sent: 'La tua risposta è stata inviata.', mail: 'Si è aperta la posta con la risposta già scritta: basta premere invia.', wa: 'Si è aperto WhatsApp con la risposta già scritta: basta premere invia.',
    by: 'Rispondi entro il ', subject: 'RSVP: ', kidQ: 'Ci sarà anche {k}?', and: ' e ',
    L: { name: 'Nome', attending: 'Presenza', kids: 'Bambini', diet: 'Intolleranze / allergie', notes: 'Messaggio' },
    said: 'Hai risposto: ', isYes: ' ci sarà', isNo: ' non potrà esserci',
    sum1: function (a) { return a.attending === 'yes' ? 'Hai risposto: sì.' : 'Hai risposto: non potrai esserci.'; }
  };
  if (!en) T.thanksYes1 = 'Che bello, ti aspettiamo!'; else T.thanksYes1 = T.thanksYes;
  function first(n) { return (n || '').trim().split(/\s+/)[0]; }
  function summary(a) {
    var kids = a.kids || [];
    if (!a.partner && !kids.length) return T.sum1(a);
    var people = [[first(a.name), a.attending]];
    if (a.partner) people.push([first(a.partner), a.attending2]);
    kids.forEach(function (k) { people.push([k.n, k.attending]); });
    var parts = people.map(function (p) { return p[0] + (p[1] === 'yes' ? T.isYes : T.isNo); });
    return T.said + parts.slice(0, -1).join(', ') + T.and + parts[parts.length - 1] + '.';
  }

  var LA = window.LA || { load: function () { return {}; }, save: function () {} };
  var g = LA.load();
  var $ = function (n) { return form.elements[n]; };
  var ifYes = form.querySelector('.rsvp-if-yes'), err = form.querySelector('.rsvp-error');
  var done = document.getElementById('rsvp-done'), btn = form.querySelector('button[type="submit"]');
  var nameRow = form.querySelector('.rsvp-name-row'), ask = form.querySelector('.rsvp-ask');
  var partnerRow = form.querySelector('.rsvp-partner');
  // the household from the guest list: { n: "Gaia", f: "Gaia Menicatti", k: [{ n: "Leo", f: "Leonardo Rigon" }] }
  var hh = g.name && LA.partner ? LA.partner(g.name) : null;
  var partner = hh && hh.n ? hh : null, kids = (hh && hh.k) || [];
  var kidsBox = form.querySelector('.rsvp-kids');

  // the guest's name comes from the entry page: ask by first name and hide the name field
  if (g.name) {
    $('name').value = g.name;
    if (nameRow) nameRow.hidden = true;
    if (ask && ask.dataset.ask) ask.textContent = ask.dataset.ask.replace('{n}', first(g.name));
  }
  // a couple: one yes / no for each of them
  if (partner && partnerRow) {
    partnerRow.hidden = false;
    form.classList.add('rsvp-two');
    if (ask && ask.dataset.ask2) ask.textContent = ask.dataset.ask2.replace('{n}', first(g.name)).replace('{p}', partner.n);
    form.querySelector('.rsvp-who-1').textContent = first(g.name);
    form.querySelector('.rsvp-who-2').textContent = partner.n;
    var c1 = form.querySelector('.rsvp-choice[data-yes2]');
    c1.querySelector('.rsvp-yes span').textContent = c1.dataset.yes2;
    c1.querySelector('.rsvp-no span').textContent = c1.dataset.no2;
  }
  // each child of the family: "Ci sarà anche Leo?" with its own yes / no (asked once a parent is coming)
  if (kids.length && kidsBox) {
    kidsBox.hidden = false;
    kids.forEach(function (k, i) {
      var row = document.createElement('div'); row.className = 'rsvp-row rsvp-kid';
      var q = document.createElement('span'); q.className = 'rsvp-kid-q'; q.textContent = T.kidQ.replace('{k}', k.n);
      var ch = document.createElement('div'); ch.className = 'rsvp-choice';
      [['yes', T.yes], ['no', T.no]].forEach(function (o) {
        var l = document.createElement('label'); l.className = 'rsvp-' + o[0];
        var inp = document.createElement('input'); inp.type = 'radio'; inp.name = 'kid' + i; inp.value = o[0];
        var sp = document.createElement('span'); sp.textContent = o[1];
        l.appendChild(inp); l.appendChild(sp); ch.appendChild(l);
      });
      row.appendChild(q); row.appendChild(ch); kidsBox.appendChild(row);
    });
  }
  var dl = document.getElementById('rsvp-deadline');
  if (dl && C.deadline) {
    var d = new Date(C.deadline + 'T12:00:00');
    if (!isNaN(d)) dl.textContent = T.by + d.toLocaleDateString(en ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function pick(n) { var r = form.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : ''; }
  function sync() { ifYes.hidden = !(pick('attending') === 'yes' || (partner && pick('attending2') === 'yes')); }
  form.addEventListener('change', sync); sync();

  function showDone(a, how) {
    form.hidden = true; done.hidden = false;
    var any = a.attending === 'yes' || a.attending2 === 'yes';
    done.querySelector('.rsvp-thanks').textContent = any ? (a.partner ? T.thanksYes : T.thanksYes1) : (a.partner ? T.thanksNo2 : T.thanksNo);
    done.querySelector('.rsvp-how').textContent = how === 'email' ? T.mail : how === 'whatsapp' ? T.wa : T.sent;
    done.querySelector('.rsvp-summary').textContent = summary(a);
    // anyone coming: offer to save the date in their calendar
    var cal = done.querySelector('.rsvp-cal'); if (cal) cal.hidden = !any;
  }
  // show a saved answer only if it belongs to the guest on the page now (or was given for them by their partner)
  var nrm = LA.norm || function (s) { return (s || '').toLowerCase().trim(); };
  var r0 = g.rsvp;
  if (r0 && r0.attending && (!g.name || nrm(r0.name) === nrm(g.name) || (r0.partner && nrm(r0.partner) === nrm(partner && partner.f)) ||
      (r0.partner && nrm(r0.partner) === nrm(g.name)))) showDone(r0, r0.how);
  done.querySelector('[data-rsvp-edit]').addEventListener('click', function (e) {
    e.preventDefault(); done.hidden = true; form.hidden = false;
    var a = LA.load().rsvp || {};
    ['diet', 'notes'].forEach(function (k) { if (a[k] != null && $(k)) $(k).value = a[k]; });
    [['attending', a.attending], ['attending2', a.attending2]].concat((a.kids || []).map(function (k, i) { return ['kid' + i, k.attending]; })).forEach(function (p) {
      var r = form.querySelector('input[name="' + p[0] + '"][value="' + p[1] + '"]'); if (r) r.checked = true;
    });
    sync();
  });

  function contactEmail() {
    if (C.email) return C.email;
    var m = (document.getElementById('contatti') || document.body).textContent.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
    return m ? m[0] : '';
  }
  // one row per person: the person who answers carries kids, food and message; the partner's row says who answered
  function rows(a) {
    var any = a.attending === 'yes' || a.attending2 === 'yes', lang = en ? 'en' : 'it';
    var out = [{ name: a.name, attending: a.attending === 'yes' ? T.yes : T.no, diet: a.diet, notes: a.notes, lang: lang, by: '' }];
    if (a.partner) out.push({ name: a.partner, attending: a.attending2 === 'yes' ? T.yes : T.no, diet: '', notes: '', lang: lang, by: a.name });
    (a.kids || []).forEach(function (k) { out.push({ name: k.f, attending: k.attending === 'yes' ? T.yes : T.no, diet: '', notes: '', lang: lang, by: a.name }); });
    return out;
  }
  function send(a) {
    var mode = C.mode || 'email', R = rows(a);
    // the guest sheet (tab "RSVP", via the Apps Script web app); if it cannot be reached the guest sees an error and can retry
    if (C.sheet) {
      return fetch(C.sheet, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ rows: R }) })
        .then(function () { return 'sent'; });
    }
    if (mode === 'google' && C.google && C.google.action) {
      var f = C.google.fields || {};
      // Google Forms does not answer to other websites: each request is sent "blind" and counted as delivered
      return Promise.all(R.map(function (v) {
        var body = new URLSearchParams();
        Object.keys(v).forEach(function (k) { if (f[k] && v[k] !== '') body.append(f[k].indexOf('entry.') === 0 ? f[k] : 'entry.' + f[k], v[k]); });
        return fetch(C.google.action, { method: 'POST', mode: 'no-cors', body: body });
      })).then(function () { return 'sent'; });
    }
    if (mode === 'endpoint' && C.endpoint) {
      return Promise.all(R.map(function (v) {
        return fetch(C.endpoint, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(v) })
          .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); });
      })).then(function () { return 'sent'; });
    }
    var to = contactEmail();
    if (!to && C.whatsapp) {
      // no form and no email yet: open WhatsApp with the answer already written
      var wl = R.map(function (v) { return v.name + ': ' + v.attending; });
      if (a.diet) wl.push(T.L.diet + ': ' + a.diet);
      if (a.notes) wl.push('', a.notes);
      window.open('https://wa.me/' + String(C.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(T.subject + '\n' + wl.join('\n')), '_blank');
      return Promise.resolve('whatsapp');
    }
    if (!to) return Promise.reject(new Error('no destination'));
    var lines = R.map(function (v) { return v.name + ': ' + v.attending; });
    if (a.diet) lines.push(T.L.diet + ': ' + a.diet);
    if (a.notes) lines.push('', a.notes);
    location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(T.subject + R.map(function (v) { return v.name; }).join(T.and)) + '&body=' + encodeURIComponent(lines.join('\n'));
    return Promise.resolve('email');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault(); err.textContent = '';
    var a = { name: $('name').value.trim(), attending: pick('attending'), notes: $('notes').value.trim() };
    if (partner) { a.partner = partner.f; a.attending2 = pick('attending2'); }
    var any = a.attending === 'yes' || a.attending2 === 'yes';
    a.kids = kids.map(function (k, i) { return { n: k.n, f: k.f, attending: any ? pick('kid' + i) : 'no' }; });
    a.diet = any ? $('diet').value.trim() : '';
    if (!a.name) { if (nameRow) nameRow.hidden = false; err.textContent = T.needName; return; }
    if (!a.attending || (partner && !a.attending2) || a.kids.some(function (k) { return !k.attending; })) { err.textContent = partner || kids.length ? T.need2 : T.need; return; }
    btn.disabled = true;
    send(a).then(function (how) {
      a.how = how; var g2 = LA.load(); g2.rsvp = a; LA.save(g2); showDone(a, how);
    }).catch(function () { err.textContent = T.fail; }).then(function () { btn.disabled = false; });
  });
  }
})();
