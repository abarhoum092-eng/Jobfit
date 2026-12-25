export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { resume, job } = req.body || {};
  if (!resume || !job) {
    return res.status(400).json({ error: 'Missing resume or job description.' });
  }
  const prompt =
    'You are an expert resume writer. Rewrite the resume below so it fits the job description.\n\n' +
    'STRICT RULES:\n' +
    '1. Never change a fact. Keep every number, language level, job title, school and skill exactly as written in the original resume.\n' +
    '2. Never invent experience, skills, dates, employers or results that are not in the original resume.\n' +
    '3. You may reword and reorder sentences, and use keywords from the job post only where they truthfully match the original.\n' +
    '4. Where a detail is missing, such as phone, email, city, dates or school name, write it in square brackets like [Phone Number].\n' +
    '5. Do not use markdown symbols such as asterisks or hash marks. Use plain text, capital letters for section titles, and the bullet character for lists.\n' +
    '6. Never use the word fluent unless the original resume says it. Describe language levels exactly as written, for example basic English and Arabic.\n\n' +
    'Then write a short, professional cover letter for this job, using only facts from the resume. ' +
    'Start the letter with the lines [Your Name], [Your Phone Number], [Your Email Address] and [Date].\n\n' +
    'Output exactly two sections. The first title is TAILORED RESUME and the second title is COVER LETTER.\n\n' +
    'RESUME:\n' + resume.slice(0, 8000) + '\n\nJOB DESCRIPTION:\n' + job.slice(0, 6000);
  try {
    const r = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + process.env.GEMINI_API_KEY,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3 }
        })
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
