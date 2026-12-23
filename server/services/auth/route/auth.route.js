import express from "express";
import { loginController } from "../controller/auth.controller.js";

const loginRouter = express.Router()

loginRouter.post("/login", loginController);

export default loginRouter;