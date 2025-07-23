import dbConnect from "@/app/lib/dbConnect";
import userDataModel from "@/app/models/userData";
import CryptoJS from "crypto-js";

export async function GET(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  const password = searchParams.get("pass");
  const secretKey = process.env.SECRET_KEY;

  if (!email || !password) {
    return Response.json(
      {
        success: false,
        message: "All fields are required",
      },
      { status: 400 }
    );
  }

  const user = await userDataModel.findOne({ email });
  if (user == null) {
    return Response.json(
      {
        success: false,
        message: "Incorrect email",
      },
      { status: 401 }
    );
  }
  const decryptPassword = CryptoJS.AES.decrypt(
    user.password,
    secretKey
  ).toString(CryptoJS.enc.Utf8);
  const userPassword = password == decryptPassword;
  if (user && userPassword) {
    return Response.json(
      {
        success: true,
        message: "Login Successful",
      },
      { status: 200 }
    );
  } else {
    return Response.json(
      {
        success: false,
        message: "Invalid credentials",
      },
      { status: 401 }
    );
  }
}
