// Checks if user is logged in using the token stored in cookies.

const { validateToken } = require("../services/authentication");

// Generic middleware that checks for every req,res
function checkForAuthenticationCookie(cookieName) {
    return (req, res, next) => {
        const tokenCookieValue = req.cookies[cookieName];
        if (!tokenCookieValue) {
            return next();
        }

        try {
            const userPayload = validateToken(tokenCookieValue);
            req.user = userPayload;
        } catch (error) {}
        return next();
    };
}

// Route guard middleware to ensure user is logged in
function requireAuth(req, res, next) {
    if (!req.user) {
        return res.redirect("/user/signin");
    }
    return next();
}

module.exports = {
    checkForAuthenticationCookie,
    requireAuth,
};
