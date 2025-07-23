import dbConnect from "@/app/lib/dbConnect";
import userDataModel from "@/app/models/userData";

export async function POST(req) {
  await dbConnect();
  const { name, email } = await req.json();

  try {
    // 1. Check required fields
    if (!name || !email) {
      return Response.json(
        {
          success: false,
          message: "All fields are required",
        },
        { status: 400 }
      );
    }

    // 2. Check if user already exists
    const existingUser = await userDataModel.findOne({ email });
    if (existingUser) {
      return Response.json(
        {
          success: true,
          message: "User already exists, signed in",
        },
        { status: 200 }
      );
    }

    // 3. Create new user
    const userData = new userDataModel({
      name,
      email,
      password: "Signed up via Google", // optional field
      savedPasswords: [],
    });

    await userData.save();

    return Response.json(
      {
        success: true,
        message: "Registered successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error:", error);
    return Response.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
