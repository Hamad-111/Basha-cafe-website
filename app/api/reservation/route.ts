import { NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { z } from "zod"

export const runtime = "nodejs"

const reservationSchema = z.object({
  name: z.string().trim().min(1, "Full name is required").max(120),
  phone: z.string().trim().min(5, "Phone / WhatsApp number is required").max(40),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal("")),
  date: z.string().trim().min(1, "Date is required").max(30),
  time: z.string().trim().min(1, "Time is required").max(30),
  guests: z.string().trim().min(1, "Number of guests is required").max(30),
  requests: z.string().trim().max(2000).optional().default(""),
})

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim()
}

function formatWhatsAppLink(phone: string): string {
  const digits = phone.replace(/\D/g, "")
  if (digits.startsWith("0") && digits.length === 11) {
    return `https://wa.me/92${digits.slice(1)}`
  }
  if (digits.startsWith("92")) {
    return `https://wa.me/${digits}`
  }
  return `https://wa.me/${digits}`
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = reservationSchema.safeParse(body)

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid reservation details"
      return NextResponse.json({ error: firstError }, { status: 400 })
    }

    const { name, phone, email, date, time, guests, requests } = parsed.data

    const gmailUser = process.env.GMAIL_USER || "khanhaziq508@gmail.com"
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD
    const recipientEmail = process.env.RESERVATION_TO_EMAIL || gmailUser

    if (!gmailAppPassword) {
      console.error("Reservation email failed: GMAIL_APP_PASSWORD is not configured.")
      return NextResponse.json(
        {
          error:
            "Online email notifications are being configured. Please call or WhatsApp +92 324 4684895 to confirm your table.",
        },
        { status: 500 }
      )
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailAppPassword.replace(/\s+/g, ""),
      },
    })

    const safeName = sanitizeHeader(name)
    const safeDate = sanitizeHeader(date)
    const safeTime = sanitizeHeader(time)
    const safeGuests = sanitizeHeader(guests)
    const whatsappUrl = formatWhatsAppLink(phone)

    const textBody = [
      "New Table Reservation - The Basha Cafe",
      "----------------------------------------",
      `Guest Name: ${name}`,
      `Phone / WhatsApp: ${phone}`,
      `Email: ${email || "Not provided"}`,
      `Date: ${date}`,
      `Time: ${time}`,
      `Guests: ${guests}`,
      `Special Requests / Occasion: ${requests || "None"}`,
      "",
      `Quick WhatsApp Reply: ${whatsappUrl}`,
    ].join("\n")

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #141210; color: #f5f1e8; border: 1px solid #c5a059; border-radius: 12px; overflow: hidden;">
        <div style="background-color: #1d1a16; padding: 24px; border-bottom: 1px solid #c5a059; text-align: center;">
          <h1 style="margin: 0; color: #c5a059; font-size: 24px; letter-spacing: 1px;">The Basha Cafe</h1>
          <p style="margin: 6px 0 0; color: #d6cfc2; font-size: 14px;">New Online Table Reservation</p>
        </div>
        <div style="padding: 24px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
            <tr>
              <td style="padding: 10px 0; color: #a89f91; width: 40%; border-bottom: 1px solid #2b2620;">Guest Name</td>
              <td style="padding: 10px 0; color: #ffffff; font-weight: bold; border-bottom: 1px solid #2b2620;">${escapeHtml(name)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #a89f91; border-bottom: 1px solid #2b2620;">Phone / WhatsApp</td>
              <td style="padding: 10px 0; color: #c5a059; font-weight: bold; border-bottom: 1px solid #2b2620;">${escapeHtml(phone)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #a89f91; border-bottom: 1px solid #2b2620;">Email</td>
              <td style="padding: 10px 0; color: #ffffff; border-bottom: 1px solid #2b2620;">${escapeHtml(email || "Not provided")}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #a89f91; border-bottom: 1px solid #2b2620;">Date</td>
              <td style="padding: 10px 0; color: #ffffff; font-weight: bold; border-bottom: 1px solid #2b2620;">${escapeHtml(date)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #a89f91; border-bottom: 1px solid #2b2620;">Time</td>
              <td style="padding: 10px 0; color: #ffffff; font-weight: bold; border-bottom: 1px solid #2b2620;">${escapeHtml(time)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #a89f91; border-bottom: 1px solid #2b2620;">Guests</td>
              <td style="padding: 10px 0; color: #ffffff; font-weight: bold; border-bottom: 1px solid #2b2620;">${escapeHtml(guests)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #a89f91; vertical-align: top;">Special Requests</td>
              <td style="padding: 10px 0; color: #ffffff; white-space: pre-wrap;">${escapeHtml(requests || "None")}</td>
            </tr>
          </table>
          <div style="margin-top: 24px; text-align: center;">
            <a href="${escapeHtml(whatsappUrl)}" style="display: inline-block; background-color: #c5a059; color: #141210; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px;">
              Message Guest on WhatsApp
            </a>
          </div>
        </div>
      </div>
    `

    await transporter.sendMail({
      from: `"The Basha Cafe Reservations" <${gmailUser}>`,
      to: recipientEmail,
      replyTo: email ? sanitizeHeader(email) : undefined,
      subject: `New Reservation: ${safeName} (${safeGuests} Guests) - ${safeDate} at ${safeTime}`,
      text: textBody,
      html: htmlBody,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to send reservation email:", error)
    return NextResponse.json(
      {
        error:
          "Unable to submit reservation right now. Please call or WhatsApp +92 324 4684895.",
      },
      { status: 500 }
    )
  }
}
