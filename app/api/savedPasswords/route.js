import userDataModel from "@/app/models/userData";
import dbConnect from "@/app/lib/dbConnect";
import CryptoJS from "crypto-js";

export async function GET(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  const secretKey = process.env.SECRET_KEY;

  if (!email) {
    return Response.json(
      { success: false, message: "Missing email or secret key" },
      { status: 400 }
    );
  }

  try {
    const user = await userDataModel.findOne(
      { email },
      { savedPasswords: 1, _id: 0 }
    );

    if (!user) {
      return Response.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const decryptedPasswords = user.savedPasswords.map((e) => ({
      _id: e._id,
      title: e.title,
      username: e.username,
      password: CryptoJS.AES.decrypt(e.password, secretKey).toString(
        CryptoJS.enc.Utf8
      ),
      website: e.website,
      category: e.category,
    }));

    return Response.json({
      success: true,
      passwords: decryptedPasswords,
    });
  } catch (error) {
    console.error("Error fetching passwords:", error);
    return Response.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
