/**
 * Secure MailerSend (and SendGrid fallback) Email Server for J-ACTS Website
 * Reads credentials from `.env` (NEVER commit `.env` to GitHub).
 *
 * Run with: npm.cmd run email-server
 */
import http from "node:http";
import https from "node:https";
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function loadEnv() {
  const envPath = path.join(rootDir, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const PORT = Number(process.env.EMAIL_SERVER_PORT || 3001);

const MAILERSEND_API_KEY = process.env.MAILERSEND_API_KEY || "";
const MAILERSEND_FROM_EMAIL = process.env.MAILERSEND_FROM_EMAIL || "";
const MAILERSEND_TO_EMAIL = process.env.MAILERSEND_TO_EMAIL || MAILERSEND_FROM_EMAIL;

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || "";
const SENDGRID_FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || "";
const SENDGRID_TO_EMAIL = process.env.SENDGRID_TO_EMAIL || SENDGRID_FROM_EMAIL;

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res, status, payload) {
  setCors(res);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 100_000) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function postViaCurl(url, headers, jsonBody) {
  return new Promise((resolve, reject) => {
    const args = ["-sS", "-w", "\n%{http_code}", "-X", "POST", url];
    for (const [k, v] of Object.entries(headers)) {
      args.push("-H", `${k}: ${v}`);
    }
    args.push("--data-binary", "@-");

    const child = execFile("curl.exe", args, { timeout: 20000 }, (err, stdout, stderr) => {
      if (err) return reject(new Error(stderr || err.message));
      const idx = stdout.lastIndexOf("\n");
      const text = idx >= 0 ? stdout.slice(0, idx) : stdout;
      const status = Number(idx >= 0 ? stdout.slice(idx + 1).trim() : 0);
      resolve({ ok: status >= 200 && status < 300, status, text });
    });

    child.stdin.write(jsonBody);
    child.stdin.end();
  });
}

function postJson(urlStr, headers, bodyObj) {
  const jsonBody = JSON.stringify(bodyObj);
  return new Promise((resolve, reject) => {
    const url = new URL(urlStr);
    const req = https.request(
      {
        hostname: url.hostname,
        port: 443,
        path: url.pathname + url.search,
        method: "POST",
        family: 4,
        timeout: 10000,
        headers: {
          ...headers,
          "Content-Length": Buffer.byteLength(jsonBody),
        },
      },
      (res) => {
        let text = "";
        res.on("data", (chunk) => (text += chunk));
        res.on("end", () =>
          resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, text })
        );
      }
    );
    req.on("timeout", () => req.destroy(new Error("ETIMEDOUT")));
    req.on("error", async (err) => {
      if (process.platform === "win32") {
        try {
          return resolve(await postViaCurl(urlStr, headers, jsonBody));
        } catch (curlErr) {
          return reject(curlErr);
        }
      }
      reject(err);
    });
    req.write(jsonBody);
    req.end();
  });
}

async function sendViaMailerSend({ subject, text, html, replyTo }) {
  const body = {
    from: { email: MAILERSEND_FROM_EMAIL, name: "J-ACTS Website" },
    to: [{ email: MAILERSEND_TO_EMAIL, name: "J-ACTS Management" }],
    subject,
    text,
    html,
  };

  if (replyTo) {
    body.reply_to = { email: replyTo };
  }

  const response = await postJson(
    "https://api.mailersend.com/v1/email",
    {
      Authorization: `Bearer ${MAILERSEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body
  );

  if (!response.ok) {
    throw new Error(`MailerSend API error (${response.status}): ${response.text}`);
  }
}

async function sendViaSendGrid({ subject, text, html, replyTo }) {
  const body = {
    personalizations: [{ to: [{ email: SENDGRID_TO_EMAIL }] }],
    from: { email: SENDGRID_FROM_EMAIL, name: "J-ACTS Website" },
    subject,
    content: [
      { type: "text/plain", value: text },
      { type: "text/html", value: html },
    ],
  };

  if (replyTo) {
    body.reply_to = { email: replyTo };
  }

  const response = await postJson(
    "https://api.sendgrid.com/v3/mail/send",
    {
      Authorization: `Bearer ${SENDGRID_API_KEY}`,
      "Content-Type": "application/json",
    },
    body
  );

  if (!response.ok) {
    throw new Error(`SendGrid API error (${response.status}): ${response.text}`);
  }
}

async function dispatchEmail(emailData) {
  if (MAILERSEND_API_KEY && MAILERSEND_FROM_EMAIL && MAILERSEND_TO_EMAIL) {
    return sendViaMailerSend(emailData);
  }
  if (SENDGRID_API_KEY && SENDGRID_FROM_EMAIL && SENDGRID_TO_EMAIL) {
    return sendViaSendGrid(emailData);
  }
  throw new Error(
    "Email provider not configured yet. Add MAILERSEND_API_KEY, MAILERSEND_FROM_EMAIL, and MAILERSEND_TO_EMAIL to your .env file."
  );
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    setCors(res);
    res.writeHead(204);
    return res.end();
  }

  if (req.url === "/api/send-email" && req.method === "POST") {
    try {
      const payload = await readJsonBody(req);
      const { formType = "booking", name = "", email = "", inquiryType = "", message = "", item = "" } = payload;

      if (!email || !email.includes("@")) {
        return sendJson(res, 400, { ok: false, error: "Please provide a valid email address." });
      }

      let subject = "New J-ACTS Website Message";
      let text = "";
      let html = "";

      if (formType === "newsletter") {
        subject = "New J-ACTS Inner Circle Subscriber";
        text = `New newsletter signup:\nEmail: ${email}`;
        html = `<h2>New J-ACTS Inner Circle Subscriber</h2><p><strong>Email:</strong> ${email}</p>`;
      } else if (formType === "reservation") {
        subject = `New J-ACTS Reservation: ${item || "Drop / Show"}`;
        text = `New reservation:\nItem / Show: ${item}\nEmail: ${email}\nDetails: ${message}`;
        html = `<h2>New J-ACTS Reservation</h2><p><strong>Item / Show:</strong> ${item}</p><p><strong>Email:</strong> ${email}</p><p><strong>Details:</strong> ${message}</p>`;
      } else {
        subject = `J-ACTS Booking / Inquiry: ${inquiryType || "General"} (${name || email})`;
        text = `Name: ${name}\nEmail: ${email}\nInquiry Type: ${inquiryType}\n\nMessage:\n${message}`;
        html = `<h2>New J-ACTS Inquiry</h2><p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Type:</strong> ${inquiryType}</p><p><strong>Message:</strong><br/>${String(message).replace(/\n/g, "<br/>")}</p>`;
      }

      await dispatchEmail({ subject, text, html, replyTo: email });
      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message || "Failed to send email." });
    }
  }

  return sendJson(res, 404, { ok: false, error: "Not found" });
});

server.listen(PORT, "127.0.0.1", () => {
  const provider = MAILERSEND_API_KEY ? "MailerSend" : SENDGRID_API_KEY ? "SendGrid" : "Not configured yet";
  console.log(`J-ACTS Email Server (${provider}) running at http://127.0.0.1:${PORT}/api/send-email`);
});
