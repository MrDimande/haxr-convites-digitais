'use strict';

const form = document.querySelector('#rsvp');
const guest = document.querySelector('#guest');
const count = document.querySelector('#count');
const minus = document.querySelector('#minus');
const plus = document.querySelector('#plus');
const submit = form.querySelector('button[type=submit]');
const statusLine = document.querySelector('#status');
const initialHint = statusLine.textContent;

function syncParty() {
  const attending = form.elements.answer.value === 'yes';
  document.querySelector('#party').hidden = !attending;
  count.disabled = !attending;
  minus.disabled = count.valueAsNumber <= Number(count.min);
  plus.disabled = count.valueAsNumber >= Number(count.max);
}

function resetButton() {
  submit.disabled = false;
  syncParty();
}

minus.addEventListener('click', () => { count.stepDown(); syncParty(); });
plus.addEventListener('click', () => { count.stepUp(); syncParty(); });
form.addEventListener('input', () => {
  guest.setCustomValidity('');
  statusLine.textContent = initialHint;
  syncParty();
});
form.addEventListener('change', syncParty);
window.addEventListener('pageshow', resetButton);

form.addEventListener('submit', event => {
  event.preventDefault();
  if (submit.disabled) return;
  const name = guest.value.trim().replace(/\s+/g, ' ');
  if (name.length < 2 || !/\p{L}/u.test(name)) {
    guest.setCustomValidity('Indique o seu nome como consta no convite.');
    guest.reportValidity();
    return;
  }
  const attending = form.elements.answer.value === 'yes';
  const people = count.valueAsNumber;
  const note = document.querySelector('#note').value.trim();
  const greeting = 'Olá, Célia e Delfino!';
  const response = attending
    ? 'Confirmo a presença de ' + people + (people === 1 ? ' pessoa' : ' pessoas') + ' no vosso casamento, a 5 de Fevereiro de 2027.'
    : 'Agradeço o convite. Infelizmente, não poderei estar presente no vosso casamento, a 5 de Fevereiro de 2027.';
  const lines = [greeting, response, 'Nome no convite: ' + name];
  if (note) lines.push('', note);

  // Só o convidado pode concluir o envio na conversa do WhatsApp.
  const url = form.action + '?text=' + encodeURIComponent(lines.join('\n'));
  submit.disabled = true;
  statusLine.textContent = 'Mensagem preparada. Toque em Enviar no WhatsApp para concluir.';
  window.setTimeout(resetButton, 1800);
  window.location.assign(url);
});

syncParty();
form.hidden = false;
document.querySelector('#fallback').hidden = true;
