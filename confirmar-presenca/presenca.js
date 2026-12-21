'use strict';

const byId = id => document.getElementById(id);
const form = byId('rsvp');
const review = byId('review');
const gifts = document.querySelector('nav a[href="../lista-presentes/"]');
const verifyKey = 'BH7pX1IBGcQi7rETTbJWjVBXQZAuQqv9PG7F4CYh3e8n7VkOV3mphB9HM9AmnExpKTkz80VraGF_Zf3TWdUS11g';
const originalHint = byId('instructions').textContent;
const recipient = byId('contact').href.split('?')[0];
let active = null;
let revision = 0;

function bytes(value) {
  const raw = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}

// O fragmento identifica apenas o convite aberto. A página só contém a chave pública.
async function verify(fragment) {
  const match = /^#cd\.([A-Za-z0-9_-]{16,512})\.([A-Za-z0-9_-]{85}[AQgw])$/.exec(fragment);
  if (!match) throw Error('Ligação inválida');
  const data = bytes(match[1]);
  // Uma reserva reemitida só aceita a chave da versão actual.
  const payload = JSON.parse(new TextDecoder().decode(data));
  const publicKey = payload[0] === '8F009A48' ? 'BC_x4uFMO4fjsqKuw2yWv6Vje5Jp8AE9MdOxEGDcVkkz-tXRHxN7veDlntCpLhhd9uStZIgs8uO9H3nyvC1Do6k' :
    payload[0] === 'B9EB0B1F' ? 'BJ50glIoWQKrFKk2RXFRFwBoicUsXN0sFEJoDC8sUiZ2YqSY9cxiDx2cYBcsIlwUynG57Gm3381uyjDH5uO33PA' :
    payload[0] === '97D715D8' ? 'BI-JAzaqNL2al0SiwYLNLi9REG1dMyRIdoFZV4bjugpjPOWti5zRzaoCinhOO6i1JumaJGkfRLuXPXALvC5bH1Q' :
    payload[0] === '7DA01B58' ? 'BMELn_dOSNyIWnK_Lbh3tjLiCi9h6p82rlmT_dvTPJ5GCvETX0BMwpZH-C3YMegzwur-1TIyClpeO34RlcDvMuE' :
    ["B4476BB0", "D9753BD3", "80FDF6F8", "F1AF3D53", "70E9A102"].includes(payload[0]) ? 'BISSvZgetKrdoJ_Zp7A775yXOp2HNqCoIqJTs4RMRwTytu2IA1mrHAVzUobSU3-HHzqWbhJ3Y8HsKMpQFB0ovkw' :
    ["6D81B813", "B538C726", "8655B5D7", "42EE840E", "B3AFD76F", "6439C9C7", "E8F9665C", "22B0A652", "871328E6"].includes(payload[0]) ? 'BHLicgzeU3LOBCzGB6Hk0Z0k8SgCTifDuOV0eOkj39r4nmUhZ8gOSe1J41Vm944V2BiiU2ITYOHNM84K1jxjEgg' :
    ["B11B54CD", "8BEBB083"].includes(payload[0]) ? 'BF6soITdS036qsuTii9b-Y1YsQ8sLrHebrhYcpkV2MEPW3ANYLi3ocZC7JnUijbCz8Z1nkWn1X7U5Kh2C0wnYRs' :
    payload[0] === '4AE564E8' ? 'BPaFYg0x7l2VpB2wlYCFGAryV448Wm3m2QcbOoyjLP3LQxIKDb_lh0b1QLVPUKg3AMEe1huMq7wzS2-bVXRRzEw' : verifyKey;
  const key = await crypto.subtle.importKey('raw', bytes(publicKey),
    { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const valid = await crypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' }, key, bytes(match[2]), data);
  if (!valid) throw Error('Assinatura inválida');
  const [ref, name, seats] = payload;
  if (!/^[A-F0-9]{8}$/.test(ref) || typeof name !== 'string' || !name.trim() ||
      ![1, 2, 3].includes(seats)) throw Error('Reserva inválida');
  const members = seats === 1 ? [name] : name.split(/, | e /);
  const role = seats === 2 && members.length === 2 ? members[1] : '';
  const label = new Map([['esposa','Nome da esposa'],['esposo','Nome do esposo'],
    ['acompanhante','Nome do acompanhante']]).get(role);
  return { ref, name, seats, members, label, fragment };
}

function choice(type, group, value, caption, checked = false) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = type;
  input.name = group;
  input.value = value;
  input.checked = checked;
  label.append(input, document.createTextNode(caption));
  return label;
}

function showInvitation(invite) {
  const { name, seats, members, label, fragment } = invite;
  const single = seats === 1;
  const three = seats === 3;
  byId('who').textContent = name;
  byId('intro').textContent = single
    ? 'Reservámos um lugar para si. Podemos contar consigo?'
    : 'Reservámos ' + (three ? 'três' : 'dois') + ' lugares. Podemos contar convosco?';
  const answers = byId('answers');
  answers.replaceChildren(choice('radio', 'answer', 'all', single ? 'Estarei presente' :
    three ? 'Estaremos as três presentes' : 'Estaremos ambos presentes', true));
  if (!single) answers.append(choice('radio', 'answer', 'part',
    three ? 'Só algumas de nós poderão ir' : 'Apenas uma pessoa estará presente'));
  answers.append(choice('radio', 'answer', 'no', single ? 'Não poderei comparecer' :
    'Não poderemos comparecer'));
  const known = members.length === seats;
  byId('unnamed').hidden = known;
  byId('people').replaceChildren();
  if (known && !single) {
    members.forEach((person, i) => {
      const caption = label && i === 1 ? person[0].toUpperCase() + person.slice(1) : person;
      byId('people').append(choice(three ? 'checkbox' : 'radio', 'member', i, caption));
    });
  }
  byId('relation').textContent = label || '';
  gifts.hash = fragment;
  active = invite;
  update();
  byId('access').hidden = true;
  byId('personal').hidden = false;
}

function selected() {
  return Array.from(byId('people').querySelectorAll('input:checked'), el => Number(el.value));
}

function update() {
  if (!active) return;
  const { seats, label, members } = active;
  const partial = form.elements.answer.value === 'part';
  const absent = form.elements.answer.value === 'no';
  const companion = label && !absent && (!partial || selected().includes(1));
  byId('extra').hidden = !partial;
  byId('partner').hidden = !companion;
  byId('companion').disabled = !companion;
  byId('attendee').disabled = !partial || members.length === seats;
  byId('attendee').required = !byId('attendee').disabled;
  byId('attendee').setCustomValidity('');
  byId('warning').textContent = '';
  byId('submit').textContent = absent ? 'Enviar resposta' : 'Confirmar presença';
  const singular = seats === 1 || (partial && (seats === 2 || selected().length === 1));
  byId('thanks').textContent = absent
    ? (singular ? 'Vamos sentir a sua falta. Agradecemos o seu carinho.' :
      'Vamos sentir a vossa falta. Agradecemos o vosso carinho.')
    : (singular ? 'Que alegria poder celebrar consigo!' : 'Que alegria poder celebrar convosco!');
}

function clearReview() {
  review.close();
  byId('message').textContent = '';
  byId('send').removeAttribute('href');
}

async function loadInvitation() {
  const current = ++revision;
  const fragment = location.hash;
  active = null;
  clearReview();
  form.reset();
  gifts.hash = '';
  byId('personal').hidden = true;
  byId('access').hidden = false;
  byId('who').textContent = '';
  byId('people').replaceChildren();
  byId('instructions').textContent = fragment ? 'A verificar o seu convite…' : originalHint;
  if (!fragment) return;
  try {
    const invite = await verify(fragment);
    if (current === revision && location.hash === fragment) showInvitation(invite);
  } catch {
    if (current === revision) byId('instructions').textContent =
      'Não foi possível verificar esta ligação. Abra novamente o convite que recebeu ou peça-nos uma nova ligação.';
  }
}

function joinNames(names) {
  return names.length < 2 ? names[0] : names.slice(0, -1).join(', ') + ' e ' + names[names.length - 1];
}

form.addEventListener('input', update);
form.addEventListener('change', update);
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!active || location.hash !== active.fragment) return;
  const { ref, name, seats, members, label } = active;
  const state = form.elements.answer.value;
  if (!['all', 'part', 'no'].includes(state)) return;
  let signature = name;
  let attending = state === 'all' ? seats : 0;
  const partner = !byId('companion').disabled && byId('companion').value.trim();
  if (state === 'part') {
    if (seats === 1) return;
    if (members.length !== seats) {
      const input = byId('attendee');
      if (!/\p{L}/u.test(input.value)) {
        input.setCustomValidity('Indique o nome de quem estará presente.');
        input.reportValidity();
        return;
      }
      attending = 1;
      signature = input.value.trim();
    } else {
      const ids = selected();
      if (!ids.length || ids.length >= seats || ids.some(i => !Number.isInteger(i) || i < 0 || i >= seats)) {
        byId('warning').textContent = ids.length ? 'Para confirmar todas as pessoas, escolha a primeira opção.' :
          'Indique quem poderá estar presente.';
        byId('people').querySelector('input').focus();
        return;
      }
      attending = ids.length;
      signature = joinNames(ids.map(i => i === 1 && label ?
        partner || members[i][0].toUpperCase() + members[i].slice(1) + ' de ' + members[0] : members[i]));
    }
  } else if (state === 'all' && partner && label) {
    signature = joinNames([members[0], partner]);
  }

  const date = '5 de Fevereiro de 2027';
  let body;
  if (!attending) {
    body = seats === 1
      ? 'Agradeço de coração o convite. Infelizmente, não poderei estar presente no dia ' + date + '. Desejo-vos uma vida cheia de amor!'
      : 'Agradecemos de coração o convite. Infelizmente, não poderemos estar presentes no dia ' + date + '. Desejamos-vos uma vida cheia de amor!';
  } else if (attending === 1) {
    body = 'É com muita alegria que confirmo a minha presença no vosso casamento, a ' + date + '. ' +
      (seats === 1 ? 'Mal posso esperar para vos dar um abraço!' : 'Do nosso convite, apenas eu poderei estar presente.');
  } else {
    body = 'É com muita alegria que confirmamos a nossa presença no vosso casamento, a ' + date +
      '. Seremos ' + attending + ' pessoas a celebrar convosco!';
  }

  const summary = 'Convite de ' + name + ' · ' + attending + ' de ' + seats +
    (seats === 1 ? ' lugar' : ' lugares') + ' · CD-' + ref;
  const text = ['Queridos Célia e Delfino,', body, byId('note').value.trim(),
    'Com carinho,\n' + signature, summary].filter(Boolean).join('\n\n');
  byId('message').textContent = text;
  byId('send').href = recipient + '?text=' + encodeURIComponent(text);
  review.showModal();
});

byId('edit').addEventListener('click', clearReview);
window.addEventListener('hashchange', loadInvitation);
window.addEventListener('pageshow', event => {
  if (event.persisted && active?.fragment !== location.hash) loadInvitation();
});
loadInvitation();



