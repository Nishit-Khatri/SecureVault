import dbConnect from "@/app/lib/dbConnect";
import userDataModel from "@/app/models/userData";
import mongoose from "mongoose";


export async function DELETE(req) {
  await dbConnect();

  try {
    const { _id, email } = await req.json();

    if (!_id || !email) {
      return Response.json(
        { success: false, message: "Missing _id or email" },
        { status: 400 }
      );
    }

    const objectId = new mongoose.Types.ObjectId(_id);

    const result = await userDataModel.updateOne(
      { email },
      { $pull: { savedPasswords: { _id: objectId } } }
    );

    if (result.modifiedCount === 0) {
      return Response.json(
        { success: false, message: "Not found or already deleted" },
        { status: 404 }
      );
    }

    return Response.json(
      { success: true, message: "Deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE error:", error);
    return Response.json(
      { success: false, message: "Server Error" },
      { status: 500 }
    );
  }
}
