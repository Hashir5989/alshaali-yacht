export async function notifyEnquiry(enquiry) {
  const webhookUrl = process.env.ENQUIRY_NOTIFICATION_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: "New Al Shaali Marine enquiry",
          to: process.env.ENQUIRY_NOTIFICATION_TO || "",
          enquiry,
        }),
      });
    } catch {
      // Notification delivery must not fail the enquiry submission.
    }
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ENQUIRY_NOTIFICATION_FROM;
  const to = process.env.ENQUIRY_NOTIFICATION_TO;
  if (apiKey && from && to) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject: "New Al Shaali Marine enquiry",
          text: [
            `Name: ${enquiry.firstName || ""} ${enquiry.lastName || ""}`.trim(),
            `Email: ${enquiry.email}`,
            `Phone: ${enquiry.phone || ""}`,
            `Location: ${enquiry.location || ""}`,
            `Country: ${enquiry.country || ""}`,
            `Message: ${enquiry.message}`,
          ].join("\n"),
        }),
      });
    } catch {
      // Notification delivery must not fail the enquiry submission.
    }
  }
}
