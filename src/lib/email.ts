import nodemailer from "nodemailer";

export function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.ethereal.email",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER || "orders@artisanahome.com",
      pass: process.env.SMTP_PASS || "secret",
    },
  });
}

const transporter = getTransporter();

export async function sendOtpEmail(email: string, name: string, otp: string) {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #f0ebe3; border-radius: 12px; background: #faf7f2;">
      <h2 style="color: #2d2d2d; font-family: serif;">Verify Your Email — Artisana Home</h2>
      <p>Namaste ${name || "Patron"},</p>
      <p>Use the following One-Time Password (OTP) to complete your account registration:</p>
      <div style="margin: 24px 0; text-align: center;">
        <span style="display: inline-block; font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 28px; background: #ffffff; border: 1px solid #e6dfd5; border-radius: 12px; color: #c67b5c;">
          ${otp}
        </span>
      </div>
      <p style="font-size: 13px; color: #666;">This OTP is valid for 10 minutes. If you did not request this, please ignore this email.</p>
      <p style="font-size: 12px; color: #999; margin-top: 30px;">Artisana Home — Jaipur, India</p>
    </div>
  `;

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || "Artisana Home <orders@artisanahome.com>",
    to: email,
    subject: "Your Artisana Home Verification OTP",
    html,
  });

  return info;
}

export async function sendWelcomeEmail(user: { name?: string | null; email: string }) {
  try {
    if (!user.email) return;

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #f0ebe3; border-radius: 12px; background: #faf7f2;">
        <h2 style="color: #2d2d2d; font-family: serif;">Welcome to Artisana Home</h2>
        <p>Namaste ${user.name || "Patron"},</p>
        <p>Thank you for creating an account with Artisana Home. We are delighted to share our heritage handcrafted collections with you.</p>
        <p>You can now save your favourite pieces to your wishlist, track orders, and request bespoke custom creations directly from your account.</p>
        <div style="margin: 25px 0;">
          <a href="${process.env.NEXTAUTH_URL || 'https://my-decor-website.vercel.app'}/account" style="background: #c67b5c; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 24px; font-weight: 500; font-size: 14px;">
            Visit Your Account
          </a>
        </div>
        <p style="font-size: 12px; color: #999; margin-top: 30px;">Artisana Home — Jaipur, India</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.SMTP_FROM || "Artisana Home <orders@artisanahome.com>",
      to: user.email,
      subject: "Welcome to Artisana Home",
      html,
    });
  } catch (err) {
    console.warn("Failed to send welcome email (non-fatal):", err);
  }
}

export async function sendOrderConfirmationEmail(order: any) {
  try {
    const toEmail = order.guestEmail || order.user?.email;
    if (!toEmail) return;

    const itemsHtml = order.items
      ?.map(
        (item: any) =>
          `<tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.name} (${item.selectedSize}, ${item.selectedColor})</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.quantity}</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">₹${item.price * item.quantity}</td>
          </tr>`
      )
      .join("") || "";

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #f0ebe3; border-radius: 12px; background: #faf7f2;">
        <h2 style="color: #2d2d2d; font-family: serif;">Artisana Home — Order Confirmation</h2>
        <p>Dear ${order.customerName},</p>
        <p>Thank you for supporting handcrafted heritage art! Your order <strong>#${order.orderNumber}</strong> has been placed.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px; background: #fff;">
          <thead>
            <tr style="background: #f0ebe3; text-align: left;">
              <th style="padding: 8px;">Item</th>
              <th style="padding: 8px;">Qty</th>
              <th style="padding: 8px;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
        
        <div style="margin-top: 15px; text-align: right;">
          <p>Subtotal: ₹${order.subtotal}</p>
          <p>Discount: -₹${order.discount}</p>
          <p>Shipping: ₹${order.shippingFee}</p>
          <h3 style="color: #c67b5c;">Total: ₹${order.total}</h3>
        </div>

        <p style="margin-top: 20px; font-size: 13px; color: #666;">
          Payment Method: ${order.paymentMethod}<br/>
          Status: ${order.status}
        </p>
        <p style="font-size: 12px; color: #999;">Artisana Home — Jaipur, India</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.SMTP_FROM || "Artisana Home <orders@artisanahome.com>",
      to: toEmail,
      subject: `Order Confirmation #${order.orderNumber} — Artisana Home`,
      html,
    });
  } catch (err) {
    console.warn("Failed to send order confirmation email (non-fatal):", err);
  }
}

export async function sendOrderStatusEmail(order: any, newStatus: string) {
  try {
    const toEmail = order.guestEmail || order.user?.email;
    if (!toEmail) return;

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #f0ebe3; border-radius: 12px; background: #faf7f2;">
        <h2 style="color: #2d2d2d; font-family: serif;">Order Status Update</h2>
        <p>Dear ${order.customerName},</p>
        <p>Your order <strong>#${order.orderNumber}</strong> has been updated to:</p>
        <div style="display: inline-block; padding: 8px 16px; background: #c67b5c; color: white; border-radius: 20px; font-weight: bold; margin: 10px 0;">
          ${newStatus}
        </div>
        ${
          order.trackingNumber
            ? `<p>Courier Tracking Number: <strong>${order.trackingNumber}</strong></p>`
            : ""
        }
        <p>Thank you for shopping with Artisana Home!</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.SMTP_FROM || "Artisana Home <orders@artisanahome.com>",
      to: toEmail,
      subject: `Order #${order.orderNumber} Status: ${newStatus}`,
      html,
    });
  } catch (err) {
    console.warn("Failed to send status update email (non-fatal):", err);
  }
}
