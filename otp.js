const express = require("express");
const nodemailer = require("nodemailer");
const otpGenerator = require("otp-generator");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(express.json());
app.use(cors());

// 🔗 koneksi MySQL (XAMPP)
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "otp_login"
});

// cek koneksi
db.connect((err) => {
    if (err) {
        console.log("DB Error:", err);
    } else {
        console.log("MySQL Connected ✅");
    }
});

// 📧 email transporter
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "muhammadrizalmuliawan01@gmail.com",
        pass: "yjdl dkfx ikzt qjyf"
    }
});

// 🚀 API kirim OTP
app.post("/kirim-otp", (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email wajib diisi ❌" });
    }

    // 🔒 cek email di database
    db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {

        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (results.length === 0) {
            return res.status(400).json({
                message: "Email tidak terdaftar ❌"
            });
        }

        // 🔑 generate OTP
        const otp = otpGenerator.generate(6, {
            upperCase: false,
            specialChars: false
        });

        const mailOptions = {
            from: "muhammadrizalmuliawan01@gmail.com",
            to: email,
            subject: "Kode OTP",
            text: `Kode OTP kamu: ${otp} `
        };

        // 📤 kirim email
        transporter.sendMail(mailOptions, (err, info) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({
                message: "OTP terkirim ✅",
                otp // ⚠️ hanya untuk testing
            });
        });

    });
});

// ▶️ jalankan server
app.listen(5000, () => {
    console.log("Server jalan di http://localhost:5000");
});