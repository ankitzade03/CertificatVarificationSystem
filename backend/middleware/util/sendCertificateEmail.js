import nodemailer from "nodemailer";

export const sendCertificateEmail = async ({
  to,
  studentName,
  certificateId
}) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  const mailOptions = {
    from: `"Certificate Authority" <${process.env.EMAIL_USER}>`,
    to,
    subject: "🎓 Your Certificate Has Been Generated",
    html: `
      <p>Dear <b>${studentName}</b>,</p>

      <p>Congratulations! 🎉 Your certificate has been successfully generated.</p>

      <p><b>Certificate ID:</b> ${certificateId}</p>

      <p>Please login to the portal to download your certificate securely:</p>

      <p>
        <a href="${process.env.FRONTEND_URL}/login">
          Login to Download Certificate
        </a>
      </p>

      <p><b>Important:</b> Do not share your Certificate ID.</p>

      <br/>
      <p>Regards,<br/>Certificate Team</p>
    `
  };

  await transporter.sendMail(mailOptions);
};
