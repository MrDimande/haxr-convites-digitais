'use strict';

const statusLine = document.querySelector('#status');
const hint = 'Toque em Copiar para obter o número sem espaços.';
statusLine.textContent = hint;

document.querySelectorAll('.copy').forEach(button => {
  const row = button.closest('li');
  const institution = row.querySelector('h2').textContent;
  const number = row.querySelector('.number');
  const label = button.querySelector('span');
  let timer;

  button.addEventListener('click', async () => {
    const digits = number.textContent.replace(/\s/g, '');
    clearTimeout(timer);
    label.textContent = 'Copiar';
    try {
      await navigator.clipboard.writeText(digits);
      label.textContent = 'Copiado';
      statusLine.textContent = 'Número de ' + institution + ' copiado.';
      timer = setTimeout(() => {
        label.textContent = 'Copiar';
        if (statusLine.textContent === 'Número de ' + institution + ' copiado.') {
          statusLine.textContent = hint;
        }
      }, 2600);
    } catch {
      statusLine.textContent = 'A cópia automática falhou. Seleccione o número de ' + institution + ' e escolha Copiar.';
      const selection = window.getSelection();
      if (selection) selection.selectAllChildren(number);
    }
  });
  button.hidden = false;
});

// Mantém a ligação individual ao voltar ao formulário. A validação ocorre no destino.
function updateReturnLink() {
  const link = document.querySelector('nav a[href^="../confirmar-presenca/"]');
  if (link) link.hash = /^#cd\.[A-Za-z0-9_-]{16,512}\.[A-Za-z0-9_-]{86}$/.test(location.hash)
    ? location.hash : '';
}
updateReturnLink();
window.addEventListener('hashchange', updateReturnLink);
