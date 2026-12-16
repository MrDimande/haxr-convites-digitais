'use strict';

const form = document.querySelector('#rsvp');
const guest = document.querySelector('#guest');
const count = document.querySelector('#count');
const minus = document.querySelector('#minus');
const plus = document.querySelector('#plus');
const submit = form.querySelector('button[type=submit]');
const statusLine = document.querySelector('#status');
const thanks = document.querySelector('#thanks');
const initialHint = statusLine.textContent;

function syncParty() {
  const attending = form.elements.answer.value === 'yes';
  submit.textContent = attending ? 'Confirmar presença' : 'Enviar resposta';
  thanks.textContent = attending
    ? 'Que alegria poder celebrar consigo!'
    : 'Vamos sentir a sua falta. Agradecemos o seu carinho.';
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
  const date = '5 de Fevereiro de 2027';
  let response;
  if (!attending) {
    response = 'Agradeço de coração o vosso convite. Infelizmente, não poderei estar presente no dia ' + date + '. Desejo-vos um casamento feliz e uma vida cheia de amor.';
  } else if (people === 1) {
    response = 'É com muita alegria que confirmo a minha presença no vosso casamento, no dia ' + date + '. Mal posso esperar para vos dar um abraço!';
  } else {
    response = 'É com muita alegria que confirmamos a nossa presença no vosso casamento, no dia ' + date + '. Seremos ' + people + ' pessoas a celebrar convosco!';
  }
  const lines = ['Queridos Célia e Delfino,', '', response];
  if (note) lines.push('', note);
  lines.push('', 'Com carinho,', name);

  // Só o convidado pode concluir o envio na conversa do WhatsApp.
  const url = form.action + '?text=' + encodeURIComponent(lines.join('\n'));
  submit.disabled = true;
  statusLine.textContent = 'A sua mensagem está pronta. Pode revê-la no WhatsApp antes de tocar em «Enviar».';
  window.setTimeout(resetButton, 1800);
  window.location.assign(url);
});

syncParty();
form.hidden = false;
document.querySelector('#fallback').hidden = true;
