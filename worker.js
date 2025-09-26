addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  // Only allow POST requests
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  // Define your Resend API key and the recipient email address
  const RESEND_API_KEY = "your_resend_api_key_here"; // IMPORTANT: Replace with your actual key
  const TO_EMAIL_ADDRESS = "relations@thecrudecompass.com"; // Your company's email

  try {
    const formData = await request.json();
    const { name, email, reportTitle } = formData;

    const emailBody = `
      Hi Team,
      
      ${name} has submitted the form to view a report.
      
      Details:
      - Name: ${name}
      - Email: ${email}
      - Report Name: ${reportTitle}
    `;

    // Make a POST request to the Resend API
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'The Crude Compass <noreply@thecrudecompass.com>', // Replace with your verified sender email
        to: TO_EMAIL_ADDRESS,
        subject: `New Report View: ${reportTitle}`,
        text: emailBody
      })
    });

    // Check if the email was sent successfully
    if (resendResponse.ok) {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } else {
      const errorData = await resendResponse.json();
      console.error('Resend API Error:', errorData);
      return new Response(JSON.stringify({ success: false, error: 'Failed to send email' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error) {
    console.error('Request processing error:', error);
    return new Response(JSON.stringify({ success: false, error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}