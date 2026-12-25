
const jwt = require('jsonwebtoken');
const User = require("../models/user");

const userAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;

        if (!token) {
            throw new Error("Token is not valid");
        }

        const decodeobj = await jwt.verify(token, process.env.JWT_SECRET);
        const { _id } = decodeobj;

        const user = await User.findById(_id);

        if (!user) {
            throw new Error("User not found");
        }

        req.user = user;
        next();

    } catch (err) {
        res.status(401).send("Error: " + err.message);
    }
};

const isAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).send("Access denied. Admin only");
    }

    next();
};

module.exports = { userAuth, isAdmin };
