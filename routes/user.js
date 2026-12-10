// Handles user authentication, including sign up, sign in, and logout operations.

const { Router } = require("express");
const User = require('../models/user');
const router = Router();

// Route to display the Sign In page
router.get('/signin', (req, res) => {
    return res.render("signin", { user: req.user });
});

// Route to display the Sign Up page
router.get('/signup', (req, res) => {
    return res.render("signup", { user: req.user });
});

// Route to handle user login
router.post('/signin', async (req, res) => {
    const { email, password } = req.body;
    try {
        const token = await User.matchPasswordAndGenerateToken(email, password);
        return res.cookie("token", token).redirect("/");
    } catch (error) {
        return res.render("signin", {
            error: "Incorrect Email or Password",
            user: req.user,
        });
    }
});

// Route to log out the user
router.get('/logout', (req, res) => {
    res.clearCookie('token').redirect("/");
});

// Route to handle user registration
router.post('/signup', async (req, res) => {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
        return res.render("signup", {
            error: "All fields are required.",
            user: req.user,
        });
    }

    try {
        await User.create({
            fullName,
            email,
            password,
        });
        const token = await User.matchPasswordAndGenerateToken(email, password);
        return res.cookie("token", token).redirect("/");
    } catch (error) {
        if (error.code === 11000) {
            return res.render("signup", {
                error: "An account with this email already exists.",
                user: req.user,
            });
        }
        return res.render("signup", {
            error: error.message || "Something went wrong. Please try again.",
            user: req.user,
        });
    }
});

module.exports = router;
