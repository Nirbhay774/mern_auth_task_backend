//auth routes 
import express from "express";
import { getMe, getUsers, updateUser } from "../controllers/userController.js";
import { authMiddleware } from "../utils/authMiddleware.js";

const router = express.Router();

// route
router.get("/me",[authMiddleware], getMe); 
router.get("/users" , [authMiddleware], getUsers);

router.patch("/users/:id", [authMiddleware], updateUser);

export default router;