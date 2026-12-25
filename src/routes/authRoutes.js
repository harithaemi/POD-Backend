const express = require("express");
const authRouter = express.Router();

const {Signup,Login,Logout ,VerifyEmail,ForgotPassword,ResetPassword} =require("../controller/authController");

authRouter.post("/signup",Signup);
authRouter.post("/login", Login);
authRouter.post("/logout",Logout);
authRouter.post("/verifyemail",VerifyEmail);
authRouter.post("/forgotpassword",ForgotPassword);
authRouter.post("/resetpassword",ResetPassword);

module.exports = authRouter;
