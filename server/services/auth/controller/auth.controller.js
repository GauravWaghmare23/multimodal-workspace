import User from "../model/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getAuth } from "firebase-admin/auth";
import { generateAccessToken } from "../utils/token.js";
import app from "../config/firebase.js";

const loginController = asyncHandler(async (req, res) => {
  const { token } = req.body;

  if (!token) {
    throw new ApiError(400, "Token is required");
  }

  const decoded = await getAuth(app).verifyIdToken(token);

  let user = await User.findOne({ firebaseUid: decoded.uid });

  if (!user) {
    user = await User.create({
      firebaseUid: decoded.uid,
      email: decoded.email,
      name: decoded.name,
      avatarUrl: decoded.picture,
    });
  }

  const accessToken = generateAccessToken(user._id.toString());

  res.cookie("session", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user,
    },
  });
});

export { loginController };
