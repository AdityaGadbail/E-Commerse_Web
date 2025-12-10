import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: false }, // Optional for Google Auth users
    googleId: { type: String, default: null },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },

    // Account Verification
    isAccountVerified: { type: Boolean, default: false },
    verifyOtp: { type: String, default: '' },
    verifyOtpExpireAt: { type: Number, default: 0 },

    // Password Reset
    resetOtp: { type: String, default: '' },
    resetOtpExpireAt: { type: Number, default: 0 },

    cartData: { type: Object, default: {} }
}, { timestamps: true });

const userModel = mongoose.models.user || mongoose.model('user', userSchema);

export default userModel;
