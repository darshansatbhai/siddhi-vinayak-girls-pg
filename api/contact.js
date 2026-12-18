const nodemailer = require("nodemailer");

const clean = (value, max) => String(value ?? "").trim().slice(0, max);

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  try {
    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body || "{}");
      } catch (_) {
        body = {};
      }
    }
    body = body && typeof body === "object" ? body : {};

    // Honeypot field: bots fill it, humans do not.
    if (clean(body.website, 100)) {
      return res.status(200).json({ ok: true });
    }

    const name = clean(body.name, 80);
    const phone = clean(body.phone, 20);
    const message = clean(body.message, 2000);
    const digits = phone.replace(/\D/g, "");

    if (name.length < 2) {
      return res.status(400).json({ ok: false, error: "Please enter your name." });
    }
    if (digits.length < 10 || digits.length > 13) {
      return res.status(400).json({ ok: false, error: "Please enter a valid phone number." });
    }
    if (message.length < 5) {
      return res.status(400).json({ ok: false, error: "Please write a short message." });
    }

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE, MAIL_TO, MAIL_FROM } = process.env;

    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
      console.error("SMTP environment variables are missing.");
      return res.status(500).json({
        ok: false,
        error: "Message service is not set up yet. Please call or WhatsApp us at 95302 45604.",
      });
    }

    const port = Number(SMTP_PORT);
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: SMTP_SECURE ? SMTP_SECURE === "true" : port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });

    const to = MAIL_TO || SMTP_USER;
    const from = MAIL_FROM || SMTP_USER;
    const subject = `New website enquiry from ${name}`;

    const text = [
      "New enquiry from Siddhi Vinayak Girl's PG website",
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      "",
      "Message:",
      message,
    ].join("\n");

    const html = `
      <div style="font-family:Arial,sans-serif;color:#2c2220;line-height:1.6">
        <h2 style="color:#7b1e2b;margin:0 0 12px">New website enquiry</h2>
        <p style="margin:0 0 6px"><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p style="margin:0 0 6px"><strong>Phone:</strong> ${escapeHtml(phone)}</p>
        <p style="margin:12px 0 4px"><strong>Message:</strong></p>
        <p style="margin:0;white-space:pre-wrap">${escapeHtml(message)}</p>
      </div>
    `;

    await transporter.sendMail({ from, to, subject, text, html });

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return res.status(500).json({
      ok: false,
      error: "Could not send your message right now. Please call or WhatsApp us at 95302 45604.",
    });
  }
};
