import dbConnect from "@/app/lib/dbConnect";
import userDataModel from "@/app/models/userData";
import CryptoJS from "crypto-js";

export async function POST(req) {
  await dbConnect();

  try {
    const { email, title, username, password, website, category } = await req.json();
    const secretKey = process.env.SECRET_KEY;

    if (!secretKey) {
      return Response.json({
        success: false,
        message: "Missing SECRET_KEY",
      }, { status: 500 });
    }

    if (email && title && username && password && website && category) {
      const encryptedPassword = CryptoJS.AES.encrypt(password, secretKey).toString();

      // Push password into savedPasswords
      await userDataModel.updateOne(
        { email },
        {
          $push: {
            savedPasswords: {
              title,
              username,
              password: encryptedPassword,
              website,
              category,
            },
          },
        }
      );

      // Fetch the updated document to get the latest password (last inserted)
      const updatedUser = await userDataModel.findOne(
        { email },
        { savedPasswords: 1 }
      );

      const newPassword = updatedUser.savedPasswords[updatedUser.savedPasswords.length - 1];

      return Response.json({
        success: true,
        password: {
          _id: newPassword._id,
          title: newPassword.title,
          username: newPassword.username,
          password: password, // Return unencrypted version (or encrypted if preferred)
          website: newPassword.website,
          category: newPassword.category,
        },
      }, { status: 200 });
    } else {
      return Response.json({
        success: false,
        message: "Missing required fields",
      }, { status: 400 });
    }
  } catch (error) {
    console.error(error);
    return Response.json({
      success: false,
      message: "Server error",
    }, { status: 500 });
  }
}
