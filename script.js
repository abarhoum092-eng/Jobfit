const btn = document.getElementById('go');
const out = document.getElementById('output');
const box = document.getElementById('result');

btn.addEventListener('click', async () => {
  const resume = document.getElementById('resume').value.trim();
  const job = document.getElementById('job').value.trim();
  if (!resume || !job) {
    alert('Please paste both your resume and the job description.');
    return;
  }
  btn.disabled = true;
  btn.textContent = 'Working...';
  try {
    const res = await fetch('/api/tailor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume, job })
    });
    const data = await res.json();
    out.textContent = data.text || data.error || 'Something went wrong.';
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth' });
  } catch (e) {
    out.textContent = 'Network error. Please try again.';
    box.hidden = false;
  }
  btn.disabled = false;
  btn.textContent = 'Create my resume';
});
