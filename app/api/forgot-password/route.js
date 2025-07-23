import dbConnect from "@/app/lib/dbConnect";
import userDataModel from "@/app/models/userData";

export async function GET(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");

  if (!email) {
    return Response.json(
      {
        success: false,
        message: "Enter email",
      },
      { status: 400 }
    );
  }

  try {
    const existingEmail = await userDataModel.findOne({ email });

    if (!existingEmail) {
      return Response.json(
        {
          success: false,
          message: "Email not found",
        },
        { status: 404 }
      );
    }

    if (existingEmail.password === "Signed up via Google") {
      return Response.json(
        {
          success: false,
          message: "Please reset your password on Google",
        },
        { status: 400 }
      );
    }

    return Response.json(
      {
        success: true,
        message: "Email found",
      },
      { status: 200 }
    );

  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "Server Error",
      },
      { status: 500 }
    );
  }
}
