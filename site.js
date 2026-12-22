const systemDark = matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;
const mode = document.querySelector('.mode');
const isDark = () => (root.dataset.mode || (systemDark.matches ? 'dark' : 'light')) === 'dark';
const label = () => { mode.textContent = isDark() ? 'Light mode' : 'Dark mode'; };
mode.addEventListener('click', () => {
  root.dataset.mode = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('mode', root.dataset.mode); } catch { /* private browsing: the choice lasts for this page only */ }
  label();
});
systemDark.addEventListener('change', label);
label();

const lift = document.querySelector('#lift');
if (lift) {
  const letter = document.querySelector('.letter');
  const note = document.querySelector('.sticky');
  lift.addEventListener('click', () => {
    const blank = letter.classList.toggle('is-blank');
    letter.querySelectorAll('.pen').forEach((pen) => {
      pen.firstElementChild.setAttribute('aria-hidden', blank);
      pen.lastElementChild.hidden = !blank;
    });
    lift.textContent = blank ? 'Put them back' : 'Take the person out';
    note.textContent = blank ? 'Nobody in it. Now you can ask AI.' : 'Five private details. Don’t paste this!';
  });
}

document.querySelectorAll('.try fieldset').forEach((q) => {
  const reply = q.querySelector('.reply');
  q.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    q.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', o === b));
    reply.textContent = (q.dataset.answer.split(' ').includes(b.value) ? 'Yes. ' : 'Look again. ') + q.dataset.why;
  }));
});

// Progress stays on this device only: nothing is sent anywhere.
const store = {
  read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing: nothing is kept */ } },
};
const lesson = document.body.dataset.lesson;
const done = store.read('done') || [];
if (lesson) {
  store.write('last', lesson);
  document.querySelector('#next').addEventListener('click', () => {
    if (!done.includes(lesson)) store.write('done', [...done, lesson]);
  });
}
document.querySelectorAll('.parts [data-lesson]').forEach((row) => {
  if (!done.includes(row.dataset.lesson)) return;
  row.classList.add('is-done');
  row.querySelector('span').textContent = 'done';
});
const carryOn = document.querySelector('#carry-on');
const last = carryOn && document.querySelector(`.parts [data-lesson="${CSS.escape(store.read('last') || '')}"] a`);
if (last) {
  carryOn.firstElementChild.href = last.href;
  carryOn.hidden = false;
}

const printButton = document.querySelector('#print');
if (printButton) printButton.addEventListener('click', () => window.print());
// Print on white paper even when the page is dark.
let screenMode;
window.addEventListener('beforeprint', () => { screenMode = root.dataset.mode; root.dataset.mode = 'light'; });
window.addEventListener('afterprint', () => { if (screenMode) root.dataset.mode = screenMode; else delete root.dataset.mode; });
