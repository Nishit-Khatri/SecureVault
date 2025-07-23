import dbConnect from "@/app/lib/dbConnect";
import userDataModel from "@/app/models/userData";
import CryptoJS from "crypto-js";

export async function POST(req) {
  await dbConnect();
  const { name, email, password } = await req.json();
  const secretKey = process.env.SECRET_KEY;
  try {
    const existingUser = await userDataModel.findOne({ email });
    if (existingUser) {
      return Response.json(
        {
          success: false,
          message: "Email already exist",
        },
        { status: 401 }
      );
    }
    if (!name || !email || !password) {
      return Response.json(
        {
          success: false,
          message: "All fields are required",
        },
        { status: 400 }
      );
    } else {
      const encryptedPassword = CryptoJS.AES.encrypt(password, secretKey).toString();
      const userData = new userDataModel({
        name: name,
        email: email,
        password: encryptedPassword,
      });
      await userData.save();
      return Response.json(
        {
          success: true,
          message: "Registered",
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.log("Error", error);
    return Response.json(
      {
        success: false,
        message: error,
      },
      { status: 500 }
    );
  }
}
