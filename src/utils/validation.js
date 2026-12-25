const validator = require("validator");

const validateSignUpData=(req)=>{
    const {userName ,emailId,password }=req.body;

if(!userName){
    throw new Error("userName is required")
}
        if(!validator.isEmail(emailId)) {
                throw new Error("Email is not valid");
            }
    if(!validator.isStrongPassword(password)) {
                throw new Error("Enter a strong password");
            }
        

}
module.exports={validateSignUpData}