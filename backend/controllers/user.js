const User = require("../models/User");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

function safeEqual(a, b) {
    const hashA = crypto.createHash("sha256").update(String(a)).digest();
    const hashB = crypto.createHash("sha256").update(String(b)).digest();
    return crypto.timingSafeEqual(hashA, hashB);
}

exports.createUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ username, email, password: hashedPassword });
        await user.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
}

exports.loginUser = async (req, res) => {
    try {
        const { username, name, email, password } = req.body || {};
        const submittedUsername = String(username || name || email || '').trim();
        const submittedPassword = String(password || '');

        const envUsername = String(process.env.LOGIN_USERNAME || '').trim();
        const envPassword = String(process.env.LOGIN_PASSWORD || '').trim();

        if (!envUsername || !envPassword) {
            return res.status(500).json({ error: 'Login credentials are not configured on server.' });
        }

        const isUsernameValid = safeEqual(submittedUsername, envUsername);
        const isPasswordValid = safeEqual(submittedPassword, envPassword);

        if (!isUsernameValid || !isPasswordValid) {
            return res.status(401).json({ error: 'Invalid user name or password.' });
        }

        const token = jwt.sign(
            { id: 'env-admin', username: envUsername, role: 'Admin' },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res
            .cookie("access_token", token, {
                httpOnly: true,
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production',
            })
            .status(200)
            .json({
                message: "Logged in successfully",
                token,
                user: { username: envUsername, role: 'Admin' }
            });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
}

exports.logoutUser = async (req, res) => {
    return res
    .clearCookie("access_token")
    .status(200)
    .json({ message: "Successfully logged out" });
}

exports.checkAuth = async (req, res) => {
    try {
        // The authorization middleware will handle the token verification
        // If we reach here, the user is authenticated
        res.status(200).json({ 
            message: "Authenticated", 
            user: req.user 
        });
    } catch (error) {
        res.status(401).json({ error: "Not authenticated" });
    }
}

