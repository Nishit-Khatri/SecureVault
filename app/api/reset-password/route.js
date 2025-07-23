import dbConnect from "@/app/lib/dbConnect";
import userDataModel from "@/app/models/userData";
import CryptoJS from "crypto-js";

export async function POST(req) {
  await dbConnect();
  const { email, password } = await req.json();
  try {
    if (!email || !password) {
      return Response.json(
        {
          success: false,
          message: "All fields are required",
        },
        { status: 400 }
      );
    }
    const existingEmail = await userDataModel.findOne({ email });
    const secretKey = process.env.SECRET_KEY;
    const decryptedPassword = CryptoJS.AES.decrypt(
      existingEmail.password,
      secretKey
    ).toString(CryptoJS.enc.Utf8);

    if (password === decryptedPassword) {
      return Response.json(
        {
          success: false,
          message: "Your old password and reset password can not be same",
        },
        { status: 400 }
      );
    }

    const encryptedPassword = CryptoJS.AES.encrypt(
      password,
      secretKey
    ).toString();
    await userDataModel.updateOne(
      { email },
      { $set: { password: encryptedPassword } }
    );

    return Response.json(
      {
        success: true,
        message: "Password reset successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Server error",
      },
      { status: 500 }
    );
  }
}
