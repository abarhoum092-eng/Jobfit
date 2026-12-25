const btn = document.getElementById('go');
const box = document.getElementById('result');
const cards = document.getElementById('cards');

function clean(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/^\s*[-_]{3,}\s*$/gm, '')
    .replace(/^\s*\*\s+/gm, '\u2022 ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function makeCard(title, body) {
  const card = document.createElement('div');
  card.className = 'card';
  const head = document.createElement('div');
  head.className = 'card-head';
  const h = document.createElement('h2');
  h.textContent = title;
  const copy = document.createElement('button');
  copy.className = 'copy';
  copy.textContent = 'Copy';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(body);
      copy.textContent = 'Copied';
    } catch (e) {
      copy.textContent = 'Press and hold to copy';
    }
    setTimeout(() => (copy.textContent = 'Copy'), 1500);
  });
  head.appendChild(h);
  head.appendChild(copy);
  const pre = document.createElement('div');
  pre.className = 'card-body';
  pre.textContent = body;
  card.appendChild(head);
  card.appendChild(pre);
  return card;
}

btn.addEventListener('click', async () => {
  const resume = document.getElementById('resume').value.trim();
  const job = document.getElementById('job').value.trim();
  if (!resume || !job) {
    alert('Please paste both your resume and the job description.');
    return;
  }
  btn.disabled = true;
  btn.textContent = 'Working...';
  cards.innerHTML = '';
  try {
    const res = await fetch('/api/tailor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume, job })
    });
    const data = await res.json();
    const raw = data.text || data.error || 'Something went wrong.';
    const idx = raw.search(/COVER LETTER/i);
    if (idx > 0) {
      let resumePart = raw.slice(0, idx);
      let letterPart = raw.slice(idx).replace(/^[\s#*:\-]*COVER LETTER[\s#*:\-]*/i, '');
      resumePart = resumePart.replace(/^[\s#*:\-]*TAILORED RESUME[\s#*:\-]*/i, '');
      cards.appendChild(makeCard('Your tailored resume', clean(resumePart)));
      cards.appendChild(makeCard('Your cover letter', clean(letterPart)));
    } else {
      cards.appendChild(makeCard('Your result', clean(raw)));
    }
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth' });
  } catch (e) {
    cards.appendChild(makeCard('Error', 'Network error. Please try again.'));
    box.hidden = false;
  }
  btn.disabled = false;
  btn.textContent = 'Create my resume';
});
