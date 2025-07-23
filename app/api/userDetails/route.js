import dbConnect from "@/app/lib/dbConnect";
import userDataModel from "@/app/models/userData";

export async function GET(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  const existingUserByEmail = await userDataModel.findOne({email})
  if (existingUserByEmail == null) {
      return Response.json(
          {
              success: false,
              message: "Incorrect email",
            },
            { status: 401 }
        );
    }
    const userName = existingUserByEmail.name
    const userEmail = existingUserByEmail.email
  if(existingUserByEmail){
    return Response.json({success:true,message:"Correct Email",userName,userEmail},{status:200})
  }
}
