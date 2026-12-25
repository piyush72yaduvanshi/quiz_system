import nodemailer from "nodemailer";
import Mailgen from "mailgen";

const createTransporter = () => {
    const config = {
        host: process.env.SMTP_HOST || "localhost",
        port: Number(process.env.SMTP_PORT) || 1025,
        secure: process.env.SMTP_SECURE === "true",
    };

    if (process.env.SMTP_EMAIL && process.env.SMTP_PASSWORD) {
        config.auth = {
            user: process.env.SMTP_EMAIL,
            pass: process.env.SMTP_PASSWORD,
        };
    }

    return nodemailer.createTransport(config);
};

const getMailGenerator = () =>
    new Mailgen({
        theme: "default",
        product: {
            name: "QuizMaster",
            link: process.env.CLIENT_URL || "http://localhost:5173",
            copyright: `Copyright © ${new Date().getFullYear()} QuizMaster. All rights reserved.`,
        },
    });

const getFromAddress = () =>
    `"QuizMaster" <${process.env.SMTP_EMAIL || "noreply@quizsystem.edu"}>`;

export const sendOTPEmail = async (email, name, otp) => {
    try {
        const transporter = createTransporter();

        const emailContent = {
            body: {
                name: name,
                intro: "Welcome to Quiz System! Please verify your email address to complete your registration.",
                action: {
                    instructions:
                        "Use the following OTP code to verify your email address:",
                    button: {
                        color: "#007bff",
                        text: `OTP: ${otp}`,
                        link: `${process.env.CLIENT_URL}/verify-email`,
                    },
                },
                table: {
                    data: [
                        {
                            item: "Verification Code",
                            value: otp,
                        },
                        {
                            item: "Valid For",
                            value: "10 minutes",
                        },
                    ],
                    columns: {
                        customWidth: {
                            item: "20%",
                            value: "80%",
                        },
                    },
                },
                outro: [
                    "This OTP is valid for 10 minutes only.",
                    "If you didn't create an account with us, please ignore this email.",
                    "Need help? Reply to this email or contact our support team.",
                ],
            },
        };

        const mailGenerator = getMailGenerator();
        const emailBody = mailGenerator.generate(emailContent);
        const emailText = mailGenerator.generatePlaintext(emailContent);

        // Send email
        const mailOptions = {
            from: getFromAddress(),
            to: email,
            subject: "Verify Your Email - QuizMaster",
            text: emailText,
            html: emailBody,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("OTP email sent successfully:", info.messageId);
        return info;
    } catch (error) {
        console.error("Error sending OTP email:", error);
        throw new Error(`Failed to send OTP email: ${error.message}`);
    }
};

export const sendWelcomeEmail = async (email, name) => {
    try {
        const transporter = createTransporter();

        const emailContent = {
            body: {
                name: name,
                intro: "Welcome to Quiz System! Your email has been successfully verified.",
                action: {
                    instructions:
                        "You can now access all features of Quiz System:",
                    button: {
                        color: "#28a745",
                        text: "Go to Dashboard",
                        link: `${process.env.CLIENT_URL}/dashboard`,
                    },
                },
                table: {
                    data: [
                        {
                            feature: "Create Quizzes",
                            description: "Build and customize your own quizzes",
                        },
                        {
                            feature: "Take Quizzes",
                            description:
                                "Participate in various quiz challenges",
                        },
                        {
                            feature: "Track Progress",
                            description: "Monitor your performance and scores",
                        },
                    ],
                },
                outro: "Thanks for joining us! If you have any questions, feel free to reach out.",
            },
        };

        const mailGenerator = getMailGenerator();
        const emailBody = mailGenerator.generate(emailContent);
        const emailText = mailGenerator.generatePlaintext(emailContent);

        const mailOptions = {
            from: getFromAddress(),
            to: email,
            subject: "Welcome to QuizMaster!",
            text: emailText,
            html: emailBody,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("Welcome email sent successfully:", info.messageId);
        return info;
    } catch (error) {
        console.error("Error sending welcome email:", error);
        throw new Error(`Failed to send welcome email: ${error.message}`);
    }
};

export const sendPasswordResetEmail = async (email, name, resetToken) => {
    try {
        const transporter = createTransporter();
        const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

        const emailContent = {
            body: {
                name: name,
                intro: "You requested a password reset for your Quiz System account.",
                action: {
                    instructions:
                        "Click the button below to reset your password:",
                    button: {
                        color: "#dc3545",
                        text: "Reset Password",
                        link: resetUrl,
                    },
                },
                outro: [
                    "This link will expire in 10 minutes for security reasons.",
                    "If you didn't request this password reset, please ignore this email.",
                ],
            },
        };

        const mailGenerator = getMailGenerator();
        const emailBody = mailGenerator.generate(emailContent);
        const emailText = mailGenerator.generatePlaintext(emailContent);

        const mailOptions = {
            from: getFromAddress(),
            to: email,
            subject: "Password Reset - QuizMaster",
            text: emailText,
            html: emailBody,
        };

        const info = await transporter.sendMail(mailOptions);
        console.log("Password reset email sent successfully:", info.messageId);
        return info;
    } catch (error) {
        console.error("Error sending password reset email:", error);
        throw new Error(
            `Failed to send password reset email: ${error.message}`,
        );
    }
};
