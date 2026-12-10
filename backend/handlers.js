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

    const mailOptions = {
        from: `"${safeName}" <${process.env.SMTP_USER}>`,
        replyTo: email,
        to: process.env.RECIPIENT_EMAIL,
        subject: `New Contact Form Submission: ${safeSubject}`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #3a86ff, #4361ee); padding: 20px; color: #ffffff;">
                    <h2 style="margin: 0; font-size: 20px; font-weight: 600;">New Message from Portfolio Contact Form</h2>
                </div>
                <div style="padding: 24px; background: #ffffff;">
                    <p style="margin: 0 0 10px;"><strong>Name:</strong> ${safeName}</p>
                    <p style="margin: 0 0 10px;"><strong>Email:</strong> <a href="mailto:${safeEmail}" style="color: #3a86ff;">${safeEmail}</a></p>
                    <p style="margin: 0 0 15px;"><strong>Subject:</strong> ${safeSubject}</p>
                    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 15px 0;">
                    <p style="margin: 0 0 8px; font-weight: 600; color: #475569;">Message:</p>
                    <div style="background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; font-size: 14px; color: #334155;">
                        ${safeMessage}
                    </div>
                </div>
                <div style="padding: 12px 24px; background: #f1f5f9; font-size: 12px; color: #64748b; text-align: center;">
                    Sent via Chaitanya Joshi Portfolio Contact Form
                </div>
            </div>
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
