
const User = require("../models/user");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const { validateSignUpData } = require("../utils/validation");
const sendEmail = require("../utils/sendEmail");


exports.Signup = async (req, res) => {
    try {
        validateSignUpData(req);

        const { userName, emailId, role, password } = req.body;

        const existingUser = await User.findOne({ emailId });

        if (existingUser) {
            throw new Error("Email already registered");
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = new User({
            userName,
            emailId,
            role,
            password: passwordHash
        });

        const verificationToken = user.getVerificationToken();

        await user.save();

        const frontendURL = process.env.FRONTEND_URL.replace(/\/$/, "");
        const verificationUrl =
            `${frontendURL}/verifyemail/${verificationToken}`;

        await sendEmail({
            to: emailId,
            subject: "Verify Your Email",
            html: `
                <div>
                    <h2>Email Verification</h2>
                    <p>Click below to verify your email.</p>
                    <a href="${verificationUrl}">
                        Verify Email
                    </a>
                    <p>If the button doesn't work, copy this link:</p>
                    <p>${verificationUrl}</p>
                </div>
            `
        });

        res.status(201).send(
            "User registered successfully. Please verify your email."
        );

    } catch (err) {
        res.status(400).send("Error: " + err.message);
    }
};



exports.Login = async (req, res) => {
    try {
        const { emailId, password } = req.body;

        const user = await User.findOne({ emailId });

        if (!user) {
            throw new Error("Invalid credentials");
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            throw new Error("Invalid credentials");
        }

        // Send verification email if account is not verified
        if (!user.isVerified) {
            const verificationToken = user.getVerificationToken();

            await user.save();

            const frontendURL = process.env.FRONTEND_URL.replace(/\/$/, "");
            const verificationUrl = `${frontendURL}/verifyemail/${verificationToken}`;

            await sendEmail({
                to: emailId,
                subject: "Verify Your Email",
                html: `
                    <div>
                        <h2>Email Verification</h2>
                        <p>Please click below to verify your email.</p>
                        <a href="${verificationUrl}">Verify Email</a>
                        <p>${verificationUrl}</p>
                    </div>
                `
            });

            return res.status(200).json({
                message: "Verification link sent. Please check your email."
            });
        }

        const token = jwt.sign(
            { _id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            message: "Login successful",
            role: user.role,
             userName: user.userName
        })
    ;
 
    } catch (err) {
        res.status(400).send("Error: " + err.message);
    }
};



exports.Logout = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
        });

        res.send("Logout successful");

    } catch (err) {
        res.status(400).send("Error: " + err.message);
    }
};


exports.VerifyEmail = async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            throw new Error("Verification token is required");
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            verificationToken: hashedToken,
            verificationTokenExpire: { $gt: Date.now() }
        });

        if (!user) {
            throw new Error("Invalid or expired verification token");
        }

        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpire = undefined;

        await user.save();

        res.send("Email verified successfully");

    } catch (err) {
        res.status(400).send("Error: " + err.message);
    }
};


exports.ForgotPassword = async (req, res) => {
    try {
        const { emailId } = req.body;

        if (!emailId || !validator.isEmail(emailId)) {
            throw new Error("Please enter a valid email address");
        }

        const user = await User.findOne({ emailId });

        if (!user) {
            throw new Error("User not found");
        }

        const resetToken = user.getResetPasswordToken();

        await user.save();

        const frontendURL = process.env.FRONTEND_URL.replace(/\/$/, "");
        const resetUrl = `${frontendURL}/resetpassword/${resetToken}`;

        await sendEmail({
            to: emailId,
            subject: "Reset Your Password",
            html: `
                <div>
                    <h2>Reset Your Password</h2>

                    <p>Click the button below to reset your password.</p>

                    <a
                        href="${resetUrl}"
                        target="_blank"
                        style="
                            display: inline-block;
                            padding: 12px 24px;
                            background-color: #2563eb;
                            color: white;
                            text-decoration: none;
                            border-radius: 6px;
                        "
                    >
                        Reset Password
                    </a>

                    <p>This link expires in 15 minutes.</p>

                    <p>If the button doesn't work, copy this link:</p>
                    <p>${resetUrl}</p>
                </div>
            `
        });

        res.send("Password reset link sent to your email");

    } catch (err) {
        res.status(400).send("Error: " + err.message);
    }
};


exports.ResetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            throw new Error("Token and new password are required");
        }

        if (!validator.isStrongPassword(newPassword)) {
            throw new Error("Please enter a strong password");
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            throw new Error("Invalid or expired reset token");
        }

        const passwordHash = await bcrypt.hash(newPassword, 10);

        user.password = passwordHash;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        res.send("Password reset successfully");

    } catch (err) {
        res.status(400).send("Error: " + err.message);
    }
};
