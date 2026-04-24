    //auth contoller
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../model/auth.model.js";
//register controller 
export const registerUser = async (req, res) => {
  try {
    const { first_name,last_name, email, password } = req.body;

    if(!first_name || !last_name || !email || !password) {
        return res.status(400).json({ message: "Please provide all required fields" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // // Create new user
      const user = await User.create({
          first_name,
          last_name,
          email,
          password: hashedPassword
      });

    // Generate JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d"
    });

    res.status(201).json({
      _id: user._id,
      name: user.first_name + " " + user.   last_name,
      email: user.email,
      profileImage: user.profileImage,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//login controller 
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if(!email || !password) {
        return res.status(400).json({ message: "Please provide email and password" });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d"
    });

    res.json({
      _id: user._id,
      name: user.first_name + " " + user.last_name,
      email: user.email,
      profileImage: user.profileImage,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user profile
export const getUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      _id: user._id,
      name: user.first_name + " " + user.last_name,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      profileImage: user.profileImage
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update user profile
export const updateUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const { first_name, last_name, email } = req.body;

    if (!first_name || !last_name || !email) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    // Check if email is already taken by another user
    const existingUser = await User.findOne({ email, _id: { $ne: userId } });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { first_name, last_name, email },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      _id: user._id,
      name: user.first_name + " " + user.last_name,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      profileImage: user.profileImage,
      message: "Profile updated successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Forgot Password - Generate reset token
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Please provide email address" });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Generate reset token
    const resetToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "15m"
    });

    // Set reset token and expiry
    user.resetToken = resetToken;
    user.resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save();
    const resetLink = `http://localhost:5173/reset-password?token=${resetToken}`;
    
    res.status(200).json({
      message: "Reset token sent successfully",
      resetLink: resetLink, 
      token: resetToken 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reset Password - Validate token and update password
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    if (!token || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    // Find user and check if token is valid
    const user = await User.findById(decoded.id);
    if (!user || user.resetToken !== token) {
      return res.status(400).json({ message: "Invalid reset token" });
    }

    if (user.resetTokenExpiry < new Date()) {
      return res.status(400).json({ message: "Token has expired" });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password and clear reset token
    user.password = hashedPassword;
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();

    res.status(200).json({
      message: "Password reset successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Change Password - For authenticated users
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "New passwords do not match" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    if (oldPassword === newPassword) {
      return res.status(400).json({ message: "New password must be different from old password" });
    }

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Verify old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect" });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({
      message: "Password changed successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Upload Profile Image - For authenticated users
export const uploadProfileImage = async (req, res) => {
  try {
    const userId = req.user.id;
    const { profileImage } = req.body;
    
    if (!profileImage) {
      return res.status(400).json({ message: "Please provide a profile image" });
    }

    if (!/^data:image\/(png|jpe?g|webp|gif);base64,/.test(profileImage)) {
      return res.status(400).json({ message: "Only png, jpg, jpeg, webp, or gif images are allowed" });
    }

    if (Buffer.byteLength(profileImage, "utf8") > 5 * 1024 * 1024) {
      return res.status(400).json({ message: "Image size must be less than 5MB" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { profileImage },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile image updated successfully",
      profileImage: user.profileImage,
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
