require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json());

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

transporter.verify((err, success) => {
    if (err) {
        console.log("SMTP Error:", err);
    } else {
        console.log("SMTP Connected Successfully");
    }
});

app.post("/submit-complaint", async (req, res) => {
    const data = req.body;

    if (!data.name || !data.phone || !data.complaint) {
        return res.status(400).json({
            success: false,
            message: "Missing required fields"
        });
    }

    const mailOptions = {
        from: `"University Complaint Portal" <${process.env.EMAIL_USER}>`,
        to: process.env.ADMIN_EMAIL,
        subject: `New Complaint from ${data.name}`,
        html: `
            <h3>New Complaint Registered</h3>
            <p><strong>Name:</strong> ${data.name}</p>
            <p><strong>Age:</strong> ${data.age || "N/A"}</p>
            <p><strong>Phone:</strong> ${data.phone}</p>
            <p><strong>Batch:</strong> ${data.batch || "N/A"}</p>
            <p><strong>Roll No:</strong> ${data.rollno || "N/A"}</p>
            <p><strong>Branch:</strong> ${data.branch || "N/A"}</p>
            <p><strong>Date:</strong> ${data.date || "N/A"}</p>
            <hr>
            <p><strong>Complaint:</strong><br>${data.complaint}</p>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        res.json({ success: true, message: "Email sent successfully" });
    } catch (error) {
        console.error("Email error:", error);
        res.status(500).json({
            success: false,
            message: "Email failed",
            error
        });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
