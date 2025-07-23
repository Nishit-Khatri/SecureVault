import dbConnect from "@/app/lib/dbConnect";
import userDataModel from "@/app/models/userData";
import CryptoJS from "crypto-js";
import mongoose from "mongoose"; 

export async function PUT(req) {
  await dbConnect();

  try {
    const { _id, title, username, password, website, category } = await req.json();

    if (!_id || !title || !username || !password || !website || !category) {
      return Response.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    const secretKey = process.env.SECRET_KEY;
    if (!secretKey) {
      return Response.json({ success: false, message: "Missing secret key" }, { status: 500 });
    }

    const encryptedPassword = CryptoJS.AES.encrypt(password, secretKey).toString();
    const objectId = new mongoose.Types.ObjectId(_id); 

    const result = await userDataModel.updateOne(
      { "savedPasswords._id": objectId },
      {
        $set: {
          "savedPasswords.$.title": title,
          "savedPasswords.$.username": username,
          "savedPasswords.$.password": encryptedPassword,
          "savedPasswords.$.website": website,
          "savedPasswords.$.category": category,
        },
      }
    );

    if (result.modifiedCount === 0) {
      return Response.json(
        { success: false, message: "No matching password found or no changes made" },
        { status: 404 }
      );
    }

    return Response.json({ success: true, message: "Password updated successfully" }, { status: 200 });
  } catch (error) {
    console.error("Update error:", error);
    return Response.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
