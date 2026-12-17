require('dotenv').config();
const nodemailer = require('nodemailer');

function sendEmail(req, res) {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subjectValue = body.subject;
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!name || !email || !message) {
        return res.status(400).json({
            success: false,
            message: 'Please provide all required fields: name, email, and message.'
        });
    }

    if (subjectValue !== undefined && subjectValue !== null && typeof subjectValue !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Please provide the subject as text.'
        });
    }

    const subject = typeof subjectValue === 'string' && subjectValue.trim()
        ? subjectValue.trim()
        : 'Portfolio Inquiry';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address.'
        });
    }

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.RECIPIENT_EMAIL) {
        console.error('SMTP configuration missing in environment variables.');
        return res.status(500).json({
            success: false,
            message: 'Email service is currently misconfigured. Please contact directly via LinkedIn or email.'
        });
    }

    const escapeHtml = (value) => String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT, 10) || 587,
        secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });


    const messageHtml = safeMessage.replace(/\r?\n/g, "<br>");

    const mailOptions = {
        from: `"Chaitanya Joshi Portfolio" <${process.env.SMTP_USER}>`,
        replyTo: safeEmail,
        to: process.env.RECIPIENT_EMAIL,

        subject: `New Contact Form Message: ${safeSubject}`,

        html: `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>

    <body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">

        <div style="display:none;font-size:1px;color:#f1f5f9;max-height:0;overflow:hidden;">
            You have received a new message through your portfolio website.
        </div>

        <table width="100%" cellpadding="0" cellspacing="0" border="0"
            style="background:#f1f5f9;padding:35px 12px;">

            <tr>
                <td align="center">

                    <table width="600" cellpadding="0" cellspacing="0" border="0"
                        style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;">

                        <!-- HEADER -->
                        <tr>
                            <td style="padding:35px 30px;background:#2455e8;background-image:linear-gradient(135deg,#2563eb,#4338ca,#7c3aed);color:#ffffff;">

                                <div style="font-size:32px;margin-bottom:15px;">
                                    &#9993;
                                </div>

                                <h1 style="margin:0;font-size:25px;line-height:1.4;font-weight:700;color:#ffffff;">
                                    New Contact Message!
                                </h1>

                                <p style="margin:10px 0 0;font-size:14px;line-height:1.6;color:#e0e7ff;">
                                    Someone just contacted you through your portfolio.
                                </p>

                            </td>
                        </tr>

                        <!-- BODY -->
                        <tr>
                            <td style="padding:30px;">

                                <h2 style="margin:0 0 8px;color:#0f172a;font-size:22px;">
                                    Hello Admin!
                                </h2>

                                <p style="margin:0 0 25px;color:#64748b;font-size:14px;line-height:1.7;">
                                    You have received a new message. Here are the submission details.
                                </p>

                                <!-- NAME -->
                                <table width="100%" cellpadding="0" cellspacing="0"
                                    style="margin-bottom:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
                                    <tr>
                                        <td style="padding:15px;">
                                            <p style="margin:0 0 5px;color:#64748b;font-size:12px;font-weight:bold;">
                                                SENDER NAME
                                            </p>
                                            <p style="margin:0;color:#0f172a;font-size:15px;font-weight:600;">
                                                ${safeName}
                                            </p>
                                        </td>
                                    </tr>
                                </table>

                                <!-- EMAIL -->
                                <table width="100%" cellpadding="0" cellspacing="0"
                                    style="margin-bottom:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
                                    <tr>
                                        <td style="padding:15px;">
                                            <p style="margin:0 0 5px;color:#64748b;font-size:12px;font-weight:bold;">
                                                EMAIL ADDRESS
                                            </p>
                                            <a href="mailto:${safeEmail}"
                                                style="color:#2563eb;font-size:15px;text-decoration:none;font-weight:600;">
                                                ${safeEmail}
                                            </a>
                                        </td>
                                    </tr>
                                </table>

                                <!-- SUBJECT -->
                                <table width="100%" cellpadding="0" cellspacing="0"
                                    style="margin-bottom:22px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
                                    <tr>
                                        <td style="padding:15px;">
                                            <p style="margin:0 0 5px;color:#64748b;font-size:12px;font-weight:bold;">
                                                SUBJECT
                                            </p>
                                            <p style="margin:0;color:#0f172a;font-size:15px;font-weight:600;">
                                                ${safeSubject}
                                            </p>
                                        </td>
                                    </tr>
                                </table>

                                <!-- MESSAGE -->
                                <h3 style="margin:0 0 12px;color:#0f172a;font-size:16px;">
                                    Message Details
                                </h3>

                                <div style="padding:20px;background:#eff6ff;border-left:4px solid #3b82f6;border-radius:8px;color:#334155;font-size:14px;line-height:1.8;word-break:break-word;">
                                    ${messageHtml}
                                </div>

                                <!-- REPLY BUTTON -->
                                <table cellpadding="0" cellspacing="0" border="0"
                                    style="margin-top:28px;">
                                    <tr>
                                        <td align="center"
                                            style="background:#2563eb;border-radius:8px;">
                                            <a href="mailto:${safeEmail}"
                                                style="display:inline-block;padding:14px 25px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;">
                                                Reply to Sender &rarr;
                                            </a>
                                        </td>
                                    </tr>
                                </table>

                            </td>
                        </tr>

                        <!-- FOOTER -->
                        <tr>
                            <td style="padding:25px 30px;background:#0f172a;text-align:center;">

                                <h3 style="margin:0 0 7px;color:#ffffff;font-size:18px;">
                                    Chaitanya Joshi
                                </h3>

                                <p style="margin:0;color:#94a3b8;font-size:12px;line-height:1.7;">
                                    Full Stack Developer | Data Enthusiast
                                </p>

                                <div style="height:1px;background:#334155;margin:20px 0;"></div>

                                <p style="margin:0;color:#94a3b8;font-size:11px;line-height:1.7;">
                                    Sent via Chaitanya Joshi Portfolio Contact Form.
                                    <br>
                                    This is an automated notification email.
                                </p>

                            </td>
                        </tr>

                    </table>

                    <p style="margin:18px 0 0;color:#94a3b8;font-size:11px;text-align:center;">
                        &copy; 2026 Chaitanya Joshi. All rights reserved.
                    </p>

                </td>
            </tr>
        </table>

    </body>
    </html>
    `
    };


    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error('Error sending email:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to send message. Please try again later.'
            });
        }
        console.log('Message sent successfully. Message ID: %s', info.messageId);
        res.status(200).json({ success: true, message: 'Message sent successfully!' });
    });
}

function healthCheck(req, res) {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
}

module.exports = { sendEmail, healthCheck };
