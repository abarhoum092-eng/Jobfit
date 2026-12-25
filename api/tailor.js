export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { resume, job } = req.body || {};
  if (!resume || !job) {
    return res.status(400).json({ error: 'Missing resume or job description.' });
  }
  const prompt =
    'You are an expert resume writer. Rewrite the resume below so it fits the job description. ' +
    'Keep every fact true. Do not invent experience. Use keywords from the job post naturally. ' +
    'Then write a short, professional cover letter for this job. ' +
    'Output two sections titled TAILORED RESUME and COVER LETTER.\n\n' +
    'RESUME:\n' + resume.slice(0, 8000) + '\n\nJOB DESCRIPTION:\n' + job.slice(0, 6000);
  try {
    const r = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + process.env.GEMINI_API_KEY,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      }
    );
    const data = await r.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return res.status(500).json({ error: 'The AI did not return a result. Try again.' });
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
}
