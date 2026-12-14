export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  // Quietly accept bot submissions without sending email.
  if (body.website) return res.status(200).json({ ok: true });

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const company = String(body.company || '').trim();
  const type = String(body.type || '').trim();
  const message = String(body.message || '').trim();

  if (!name || name.length > 100) return res.status(400).json({ error: 'Please enter a valid name.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (!type || type.length > 80) return res.status(400).json({ error: 'Please select an enquiry type.' });
  if (company.length > 120 || message.length > 2000) return res.status(400).json({ error: 'One of the fields is too long.' });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || 'hraman48@gmail.com';
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) {
    return res.status(503).json({ error: 'The enquiry service is not configured yet. Please email Harshit directly.' });
  }

  const text = [
    'New portfolio enquiry',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Brand / company: ${company || 'Not provided'}`,
    `Enquiry type: ${type}`,
    '',
    'Message:',
    message || 'No additional message provided.'
  ].join('\n');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Portfolio enquiry: ${type}`,
        text
      })
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('Resend email error:', response.status, detail);
      return res.status(502).json({ error: 'We could not deliver your enquiry right now. Please try again later or email directly.' });
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Contact endpoint error:', error);
    return res.status(500).json({ error: 'An unexpected error occurred. Please try again later.' });
  }
}
