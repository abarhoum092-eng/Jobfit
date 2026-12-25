const btn = document.getElementById('go');
const box = document.getElementById('result');
const cards = document.getElementById('cards');

function clean(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/^\s*[-_]{3,}\s*$/gm, '')
    .replace(/^\s*\*\s+/gm, '• ')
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
    await navigator.clipboard.writeText(body);
    copy.textContent = 'Copied';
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
    const parts = raw.split(/^\s*#*\s*\**\s*COVER LETTER\s*\**\s*$/im);
    if (parts.length > 1) {
      const resumeText = clean(parts[0].replace(/^\s*#*\s*\**\s*TAILORED RESUME\s*\**\s*$/im, ''));
      const letterText = clean(parts[1]);
      cards.appendChild(makeCard('Your tailored resume', resumeText));
      cards.appendChild(makeCard('Your cover letter', letterText));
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
