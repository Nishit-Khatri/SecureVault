import mongoose,{Schema} from "mongoose";

const userDataSchema = new Schema({
    name:String,
    email:String,
    password:String,
    savedPasswords:[{
        title:String,
        username:String,
        password:String,
        website:String,
        category:String
    }]
}) 

const userDataModel = mongoose.models.UserData || mongoose.model("UserData",userDataSchema)

export default userDataModel