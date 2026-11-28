import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.ethereal.email",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER || "orders@artisanahome.com",
    pass: process.env.SMTP_PASS || "secret",
  },
});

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
