//get login user 
import User from "../model/auth.model.js";

export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password"); 
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}


export const updateUser = async (req, res) => {
    try {
        const { first_name, last_name, email } = req.body;  
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { first_name, last_name, email },
            { new: true }
        ).select("-password"); 
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
export const getUsers= async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.status(200).json(users);
    } 
        catch (error) {
        res.status(500).json({ message: error.message });
    }   }