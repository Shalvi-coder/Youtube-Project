import express from "express";

const app = express();




// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));




// routes import
import userRouter from "./routes/user.routes.js";

// routes declaration
app.use("/api/v1/users", userRouter);

export {app}