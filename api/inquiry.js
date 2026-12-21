const allowedForms = new Set(['private-tour', 'rental-availability']);
const allowedFields = ['name', 'email', 'phone', 'listing', 'tour-date', 'stay-type', 'start-date', 'end-date', 'message'];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('Method not allowed');
  }
  const body = typeof req.body === 'string' ? Object.fromEntries(new URLSearchParams(req.body)) : req.body || {};
  const value = key => typeof body[key] === 'string' ? body[key].trim().slice(0, 4000) : '';
  if (value('bot-field')) return res.redirect(303, '/thank-you');
  if (!allowedForms.has(value('form-name')) || !value('name') || !value('phone') ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) {
    return res.status(400).send('Please complete the required contact fields and try again.');
  }
  const { RESEND_API_KEY, INQUIRY_FROM_EMAIL, INQUIRY_TO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !INQUIRY_FROM_EMAIL || !INQUIRY_TO_EMAIL) {
    return res.status(503).send('Online inquiries are temporarily unavailable. Please call (561) 867-9795.');
  }
  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: INQUIRY_FROM_EMAIL, to: [INQUIRY_TO_EMAIL],
        reply_to: value('email'),
        subject: 'Website inquiry - ' + value('form-name'),
        text: allowedFields.map(key => key + ': ' + value(key)).join('\n')
      })
    });
    if (!result.ok) throw new Error('Delivery rejected');
    return res.redirect(303, '/thank-you');
  } catch {
    return res.status(502).send('Your inquiry could not be delivered. Please try again or call (561) 867-9795.');
  }
}
