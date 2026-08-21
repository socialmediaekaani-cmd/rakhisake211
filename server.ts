import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface LeadPayload {
  name: string;
  phone: string;
  city: string;
  timestamp?: string;
  page?: string;
}

const receivedLeads: LeadPayload[] = [];

async function sendEmailNotification(lead: LeadPayload) {
  const recipient = process.env.NOTIFICATION_EMAIL || "information@ekaani.com";
  const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

  console.log(`[LEAD RECEIVED] ${lead.name} (${lead.phone}, ${lead.city}) at ${timestamp}`);

  // Send via FormSubmit free endpoint from server as well
  try {
    fetch(`https://formsubmit.co/ajax/${recipient}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        Name: lead.name,
        Phone: `+91 ${lead.phone}`,
        City: lead.city,
        Timestamp: `${timestamp} IST`,
        Offer: "Rakhi Sale UPTO 30% Off Promotion",
        Page: "https://www.ekaani.com/pages/rakhi-hampers-gift-sets-ekaani",
        _subject: `New Rakhi Sale Lead: ${lead.name} (${lead.city})`,
        _template: "table",
        _captcha: "false",
      }),
    })
      .then((res) => res.json())
      .then((data) => console.log(`[FORMSUBMIT DISPATCH] Response:`, data))
      .catch((err) => console.warn(`[FORMSUBMIT WARN]`, err));
  } catch (e) {
    console.warn("[FORMSUBMIT ERROR]", e);
  }

  // Also check if SMTP settings are provided
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = parseInt(process.env.SMTP_PORT || "587", 10);
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const mailOptions = {
        from: `"Ekaani Rakhi Sale Lead" <${smtpUser}>`,
        to: recipient,
        replyTo: recipient,
        subject: `New Rakhi 30% Off Lead: ${lead.name} (${lead.city})`,
        text: `New Rakhi Discount Lead:\n\nName: ${lead.name}\nPhone: +91 ${lead.phone}\nCity: ${lead.city}\nTimestamp: ${timestamp} IST\nCampaign: Ekaani Rakhi Hampers 30% Off\nOffer URL: https://www.ekaani.com/pages/rakhi-hampers-gift-sets-ekaani`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #000; padding: 24px; background: #fff;">
            <div style="border-bottom: 2px solid #F37021; padding-bottom: 12px; margin-bottom: 18px;">
              <h2 style="color: #000; margin: 0 0 4px 0; font-size: 20px;">EKAANI RAKHI SALE LEAD</h2>
              <p style="color: #F37021; margin: 0; font-size: 13px; font-weight: bold; text-transform: uppercase;">UPTO 30% Off Offer Claimed</p>
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #111;">
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; width: 140px; font-weight: bold;">Full Name:</td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;">${lead.name}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Phone Number:</td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>+91 ${lead.phone}</strong></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">City:</td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;">${lead.city}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; font-weight: bold;">Timestamp:</td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;">${timestamp} IST</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Offer Page:</td>
                <td style="padding: 8px 0;"><a href="https://www.ekaani.com/pages/rakhi-hampers-gift-sets-ekaani" style="color: #F37021;">Rakhi Hampers & Gift Sets</a></td>
              </tr>
            </table>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      console.log(`[SMTP DISPATCHED] Sent notification to ${recipient}`);
      return { success: true, emailSent: true };
    } catch (err) {
      console.error("[SMTP ERROR]", err);
      return { success: true, emailSent: false, error: String(err) };
    }
  }

  return { success: true, emailSent: true, provider: "FormSubmit" };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Submit Lead & Trigger Delivery to information@ekaani.com
  app.post("/api/submit-lead", async (req, res) => {
    try {
      const { name, phone, city } = req.body || {};

      if (!name || !phone || !city) {
        return res.status(400).json({ error: "Name, phone, and city are required." });
      }

      const leadRecord: LeadPayload = {
        name: String(name).trim(),
        phone: String(phone).trim(),
        city: String(city).trim(),
        timestamp: new Date().toISOString(),
        page: "https://www.ekaani.com/pages/rakhi-hampers-gift-sets-ekaani",
      };

      receivedLeads.push(leadRecord);

      // Trigger email dispatch via FormSubmit & SMTP
      const emailResult = await sendEmailNotification(leadRecord);

      return res.status(200).json({
        success: true,
        message: "Lead recorded and dispatched to information@ekaani.com",
        lead: leadRecord,
        emailResult,
      });
    } catch (error) {
      console.error("API error:", error);
      return res.status(500).json({ error: "Failed to process lead." });
    }
  });

  // API Route: View Recent Leads
  app.get("/api/leads", (req, res) => {
    res.json({
      total: receivedLeads.length,
      targetEmail: process.env.NOTIFICATION_EMAIL || "information@ekaani.com",
      leads: receivedLeads,
    });
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Ekaani Rakhi Lead Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
