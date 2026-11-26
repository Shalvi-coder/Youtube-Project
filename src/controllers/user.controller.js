import asynchandler from "../utils/asynchandler.js";
import ApiError from "../utils/ApiError.js";
import {User} from "../models/user.models.js";
import {uploadonCloudinary} from "../utils/cloudinary.js";
import ApiResponse from "../utils/ApiResponse.js";

const userRegister = asynchandler(async (req,res)=> {
    // get user information from frontend
    // information validation
    // check if user already exists
    // check for image , avatar
    // upload image to cloudinary , check if uploaded
    // create user object and save to database
    // remove password and refreshtoken from response
    // check user creation 
    // return res

    const { email, fullname, username, password } = req.body;
    console.log(email);

    if([fullname, username, email, password].some((field)=> field?.trim() === "" )){
        throw new ApiError(400, "All fields are required");
    }

    const existeduser = await User.findOne({
        $or: [
            {email },
            {username }
        ]
    })

    if(existeduser){
        throw new ApiError(409, "User with email or username already exists");
    }

    const avatarPath = req.files?.avatar[0]?.path;
    // const coverImagePath = req.files?.coverimage[0]?.path;
    // console.log(req.files);

    let coverImagePath;
    if(req.files && Array.isArray(req.files.coverimage) && req.files.coverimage.length > 0){
        coverImagePath = req.files.coverimage[0].path;
    
    }

    if(!avatarPath){
        throw new ApiError(400, "Avatar image is required");
    }

    const avatarUploadResponse = await uploadonCloudinary(avatarPath);
    const coverImageUploadResponse = await uploadonCloudinary(coverImagePath);

    if(!avatarUploadResponse){
        throw new ApiError(500, "Failed to upload avatar image");
    }

    const user = await User.create({
        email,
        fullname,
        username: username.toLowerCase(),
        password,
        avatar: avatarUploadResponse.url,
        coverimage: coverImageUploadResponse?.url || ""
    })

    const createdUser = await User.findById(user._id).select("-password -refreshtoken");

    if(!createdUser){
        throw new ApiError(500, "Failed to create user");
    }

    return res.status(201).json(new ApiResponse(200, createdUser, "User created successfully"));
})
export {userRegister};