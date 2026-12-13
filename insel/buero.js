'use strict';
const email = 'geis.joris@gmail.com';
const projects = [
  {
    role: 'Full-Stack-Praktikum',
    heading: 'Eine Woche darf fehlen.',
    summary:
      'Wer ein Gruppentreffen verpasst, soll nicht gleich den Fortschritt mehrerer Wochen verlieren.',
    body: 'Bei Groupera habe ich eine Wochenserie für Selbsthilfegruppen entwickelt. Ein Treffen pro Woche genügt. Nach vier Wochen gibt es einen Joker für eine Pause. Ich habe auch die Erinnerungen per E-Mail eingebaut.',
    stack: 'Next.js, TypeScript, Node.js, MongoDB',
    offer: 2,
  },
  {
    role: 'Werkstudent · Full Stack',
    heading: 'Ins Sprechzimmer per Video',
    summary:
      'Bei arztkonsultation arbeite ich an einer Plattform für Videosprechstunden in Praxen und Krankenhäusern.',
    body: 'Im Team entwickle ich Funktionen für die Benutzeroberfläche und das Backend. Die Gespräche selbst sind Ende-zu-Ende verschlüsselt. Gerade in der Telemedizin ist mir wichtig, dass Menschen auch ohne technische Vorkenntnisse zurechtkommen.',
    stack: 'Webentwicklung, Telemedizin',
    offer: 1,
  },
  {
    role: 'Werkstudent · Full Stack',
    heading: 'Von den Daten bis zur Seite',
    summary:
      'Bei der Bremer Nova Digital Group habe ich Websites und Webanwendungen für Agenturkunden gebaut, unter anderem für Cordes & Graefe.',
    body: 'Ich habe am Frontend und am Backend gearbeitet. So konnte ich beim Aufbau einer Seite direkt berücksichtigen, welche Daten jede Komponente braucht und wie sie diese bekommt.',
    stack: 'React, Next.js, Tailwind CSS',
    offer: 0,
  },
  {
    role: 'Frontend-Entwicklung',
    heading: 'Eine Seite, viele Größen',
    summary:
      'Schon während der Schulzeit habe ich bei buildnext in Oldenburg Kundenwebsites mitentwickelt.',
    body: 'Aus Kundenanforderungen wurden responsive Seiten und interaktive Komponenten. Ein besonderer Teil der Arbeit war, auf dem Handy und auf großen Bildschirmen dieselben Funktionen gut bedienbar zu machen.',
    stack: 'React, Next.js, Tailwind CSS',
    offer: 0,
  },
];
const offers = [
  [
    'Website',
    'house',
    'Eine neue Seite oder ein Relaunch',
    'Ich setze dein Design als responsive Website um. Du bekommst den Quellcode, eine veröffentlichte Seite und eine kurze Anleitung für Änderungen.',
  ],
  [
    'Web-App',
    'terminal',
    'Eine erste Version zum Testen',
    'Wir wählen den wichtigsten Ablauf für deine Nutzer aus. Ich entwickle die Oberfläche, die Schnittstelle und die Datenbank und stelle euch eine Testversion bereit.',
  ],
  [
    'Feature oder API',
    'gem',
    'Unterstützung für dein Team',
    'Ich ergänze eure Anwendung um eine Funktion oder binde einen externen Dienst an. Ich übergebe den Code als Pull Request mit Testschritten und Hinweisen für euer Team.',
  ],
];
const routes = ['projekte', 'leistungen', 'profil', 'anfrage', 'hilfe', ...places.map((p) => p.id)];
const article = $('#article');
let activePlace = null,
  previousMap = null,
  focusReturn = null,
  historyStack = [],
  current = '',
  draft = { type: 'Noch offen', idea: '', timing: '' };
const button = (id, txt, icon = '', cls = 'primary') =>
  '<button class="' + cls + '" data-to="' + id + '">' + (icon ? art(icon) : '') + txt + '</button>';
const heading = (t) => '<h2 id="heading">' + t + '</h2>';
const request = () => button('anfrage', 'Projekt anfragen', 'mail');
const list = () =>
  places
    .map(
      (p, i) =>
        '<button data-to="' +
        p.id +
        '" class="row"><span class="badge">' +
        art(p.icon) +
        '</span><span><b>' +
        p.name +
        '</b><small>' +
        p.label +
        '</small></span>' +
        (visited.has(p.id) ? art('tick') : art('right')) +
        '</button>',
    )
    .join('');
const pages = {
  projekte: () => [
    'Projekte',
    heading('Vier Orte, vier Projekte') +
      '<p>Hier findest du Projekte aus meiner Arbeit für Agenturen und im Gesundheitswesen.</p><div class="rows">' +
      list() +
      '</div><div class="actions">' +
      button('leistungen', 'Meine Leistungen', 'case', 'secondary') +
      '</div>',
  ],
  profil: () => [
    'Inselbüro',
    '<div class="bio"><img src="bilder/joris.jpg" alt="Joris Geis"><div><small>Oldenburg · Deutschland</small>' +
      heading('Moin, ich bin Joris.') +
      '</div></div><p>Ich bin freier Webentwickler und baue Websites und Web-Apps. In Oldenburg bin ich zu Hause. Ich studiere Wirtschaftsinformatik an der Hochschule Emden/Leer und arbeite bei arztkonsultation an Videosprechstunden.</p><p>Ich arbeite remote auf Deutsch und Englisch, meistens mit React, Next.js, TypeScript, Node.js und MongoDB.</p><p><a target="_blank" rel="noopener" href="https://www.linkedin.com/in/jorisgeis/">LinkedIn ↗</a> &nbsp; <a target="_blank" rel="noopener" href="https://github.com/jorisgeis">GitHub ↗</a></p><div class="actions">' +
      request() +
      button('projekte', 'Projekte', '', 'secondary') +
      '</div>',
  ],
  leistungen: () => [
    'Leistungen',
    heading('Was brauchst du?') +
      '<p>Wähle einen Einstieg. Aufwand und Preis klären wir, sobald ich dein Vorhaben kenne.</p>' +
      offers
        .map(
          ([name, icon, label, body], i) =>
            '<section class="service"><h3>' +
            art(icon) +
            name +
            '</h3><b>' +
            label +
            '</b><p>' +
            body +
            '</p><button class="textLink" data-offer="' +
            i +
            '">' +
            name +
            ' anfragen →</button></section>',
        )
        .join(''),
  ],
  hilfe: () => [
    'Kartenhilfe',
    heading('Willkommen im Inselbüro') +
      '<p>Die Insel ist erfunden, die Projekte sind echt. Klicke auf ein Gebäude oder Schild, um meine Arbeit kennenzulernen.</p><h3>' +
      art('map') +
      'Orientierung</h3><p>In der Übersicht kannst du die Karte nach links und rechts ziehen. Sobald du hineinzoomst, kannst du sie in alle Richtungen verschieben.</p><p>Mit dem Mausrad zoomst du genau dort, wo dein Mauszeiger steht. Du kannst auch zwei Finger oder die Tasten + und − nutzen. Auf der kleinen Karte springst du direkt zu einem Ort.</p><p>Tippe auf einen Weg, um meine Figur dorthin zu schicken. Die Häkchen zeigen, welche Projekte du schon besucht hast.</p><h3>' +
      art('terminal') +
      'Tastatur</h3><dl><dt>Pfeile</dt><dd>Karte verschieben</dd><dt>1 bis 4</dt><dd>Projekt öffnen</dd><dt>+ und −</dt><dd>Zoom ändern</dd><dt>0</dt><dd>Zur Startansicht</dd><dt>Esc</dt><dd>Fenster schließen</dd></dl>' +
      button('projekte', 'Zur Projektliste', 'map'),
  ],
  anfrage: () => [
    'Postamt',
    heading('Was hast du vor?') +
      '<p>Ein paar Sätze genügen. Du erreichst mich auch direkt unter <a href="mailto:' +
      email +
      '">' +
      email +
      '</a>.</p><form id="request"><label>Dein Projekt<select name="kind">' +
      [...offers.map((a) => a[0]), 'Noch offen'].map((s) => '<option>' + s + '</option>').join('') +
      '</select></label><label>Deine Idee<textarea name="idea" required maxlength="1200" placeholder="Ich möchte …"></textarea></label><label>Zeitraum und Budget <small>(optional)</small><input name="timing" maxlength="160" placeholder="z. B. im Herbst"></label><div class="actions"><button class="primary">' +
      art('mail') +
      'E-Mail öffnen</button><button type="button" class="secondary" id="copy">Text kopieren</button></div><p role="status" id="feedback">Du prüfst und verschickst den Entwurf in deinem E-Mail-Programm.</p></form>',
  ],
};
function projectPage(p) {
  const i = places.indexOf(p),
    data = projects[i],
    next = places[(i + 1) % places.length];
  const [px, py] = p.xy;
  const banner =
    '<div class="banner" style="--bx:' +
    Math.max(0, Math.min(100, ((px - 238) / 1196) * 100)) +
    '%;--by:' +
    Math.min(100, ((py - 5) / 790) * 100) +
    '%"><span>' +
    art(p.icon) +
    p.name +
    '</span></div>';
  return [
    'Projekt 0' + (i + 1) + ' / 0' + places.length,
    banner +
      '<div class="meta">' +
      data.role +
      ' · ' +
      p.year +
      '</div>' +
      heading(data.heading) +
      '<p class="lead">' +
      data.summary +
      '</p><p>' +
      data.body +
      '</p>' +
      (i === 0 ? streakMarkup : '') +
      '<div class="tags">' +
      data.stack
        .split(', ')
        .map((s) => '<span>' + s + '</span>')
        .join('') +
      '</div><div class="actions"><button class="primary" data-offer="' +
      data.offer +
      '">' +
      art('mail') +
      'Ähnliches anfragen</button>' +
      button('projekte', 'Alle Projekte', '', 'secondary') +
      '</div>' +
      button(next.id, 'Weiter zu ' + next.name + ' →', '', 'next'),
  ];
}
function navigate(id, mode = 'push') {
  if (!routes.includes(id)) return;
  const entering = !sheet.open;
  if (entering) {
    focusReturn = document.activeElement;
    historyStack = [];
  } else if (mode === 'push' && id !== current) historyStack.push(current);
  current = id;
  const p = places.find((v) => v.id === id);
  activePlace = p;
  places.forEach((q) => q.pin.classList.toggle('current', p === q));
  if (p) {
    if (!previousMap) previousMap = { x, y, scale, w, h, initialView };
    visited.add(p.id);
    p.pin.classList.add('visited');
    walkTo(p.stop);
    if (audio) chime(392 * Math.pow(2, places.indexOf(p) / 6));
  }
  const [title, content] = p ? projectPage(p) : pages[id]();
  $('#section').textContent = title;
  $('#back').hidden = !historyStack.length;
  article.innerHTML = content;
  if (!sheet.open) sheet.showModal();
  if (p) focusPlace(p, true);
  if (id === 'anfrage') wireRequest();
  if (id === 'groupera') wireStreak();
  if (location.hash !== '#' + id) {
    if (entering) history.pushState({ insel: true }, '', '#' + id);
    else history.replaceState(history.state, '', '#' + id);
  }
  $('#heading').tabIndex = -1;
  $('#heading').focus({ preventScroll: true });
  article.scrollTop = 0;
}
function dismiss() {
  if (!sheet.open) return;
  if (history.state?.insel && location.hash) {
    history.back();
    return;
  }
  sheet.close();
  if (previousMap) {
    const prev = previousMap;
    initialView = prev.initialView;
    if (initialView || w !== prev.w || h !== prev.h) startView(true);
    else moveTo(prev.x, prev.y, prev.scale);
  }
  current = '';
  previousMap = null;
  activePlace = null;
  if (routes.includes(location.hash.slice(1)))
    history.replaceState(null, '', location.href.split('#')[0]);
  if (focusReturn instanceof HTMLButtonElement) focusReturn.focus({ preventScroll: true });
}
sheet.oncancel = (e) => {
  e.preventDefault();
  dismiss();
};
$('#close').onclick = dismiss;
$('#back').onclick = () => navigate(historyStack.pop() || 'projekte', 'back');
sheet.onclick = (e) => {
  if (e.target === sheet) {
    const r = sheet.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dismiss();
  }
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.to) navigate(b.dataset.to);
  if (b.dataset.offer != null) {
    draft.type = offers[+b.dataset.offer][0];
    navigate('anfrage');
  }
});
function wireRequest() {
  const form = $('#request'),
    feedback = $('#feedback'),
    { kind, idea, timing } = form.elements;
  kind.value = draft.type;
  idea.value = draft.idea;
  timing.value = draft.timing;
  form.oninput = () => {
    draft = { type: kind.value, idea: idea.value, timing: timing.value };
    idea.setCustomValidity('');
  };
  function collect() {
    idea.setCustomValidity(idea.value.trim() ? '' : 'Bitte beschreibe dein Projekt kurz.');
    if (!form.reportValidity()) return;
    return [
      'Projektanfrage · ' + kind.value,
      idea.value.trim(),
      timing.value.trim() ? 'Zeitraum und Budget: ' + timing.value.trim() : '',
    ].filter(Boolean);
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    const lines = collect();
    if (!lines) return;
    const subject = lines.shift();
    location.href =
      'mailto:' +
      email +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(lines.join('\n\n'));
    feedback.textContent =
      'Kein E-Mail-Programm geöffnet? Kopiere den Text und sende ihn an ' + email + '.';
  };
  $('#copy').onclick = async () => {
    const lines = collect();
    if (!lines) return;
    const text = lines.join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = 'Kopiert. Schick den Text an ' + email + '.';
    } catch {
      const box = document.createElement('textarea');
      box.value = text;
      box.readOnly = true;
      box.setAttribute('aria-label', 'Anfrage zum Kopieren');
      feedback.textContent = 'Zum Kopieren markieren';
      feedback.append(box);
      box.select();
    }
  };
}
const streakMarkup =
  '<section class="demo"><h3>' +
  art('heart') +
  'Probiere den Joker aus</h3><p>Du hast drei Treffen geschafft. Nimm noch einmal teil und setze danach eine Woche aus.</p><div id="weeks"></div><output></output><div class="actions"><button id="attend">Teilnehmen</button><button id="skip">Aussetzen</button><button id="restart">Neustart</button></div></section>';
function wireStreak() {
  let n = 3,
    jokers = 0,
    seq = ['✓', '✓', '✓'];
  function paint(msg = '') {
    $('#weeks').innerHTML = Array.from(
      { length: 5 },
      (_, i) => '<span>' + (seq.slice(-5)[i] || '·') + '</span>',
    ).join('');
    $('.demo output').textContent =
      msg + n + (n === 1 ? ' Woche' : ' Wochen') + ' · ' + jokers + ' Joker';
  }
  $('#attend').onclick = () => {
    seq.push('✓');
    n++;
    if (n % 4 === 0) jokers++;
    paint(n % 4 === 0 ? 'Joker verdient! ' : '');
  };
  $('#skip').onclick = () => {
    if (jokers) {
      seq.push('★');
      jokers--;
      paint('Joker eingesetzt. ');
    } else {
      seq.push('×');
      n = 0;
      paint('Neue Serie. ');
    }
  };
  $('#restart').onclick = () => {
    n = 3;
    jokers = 0;
    seq = ['✓', '✓', '✓'];
    paint();
  };
  paint();
}
window.onhashchange = () => {
  const id = location.hash.slice(1);
  if (routes.includes(id)) {
    if (id !== current) navigate(id);
  } else dismiss();
};
if (location.hash) window.onhashchange();
