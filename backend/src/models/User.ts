import mongoose, { Document, Schema } from "mongoose";

// User Interface
export interface IUser extends Document {
  name: string;
  email: string;

  // Optional for Google users
  password?: string;

  // Google Authentication
  googleId?: string;
  avatar?: string;
  role: "user" | "admin";
}

// User Schema
const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Password required only for non-Google users
    password: {
      type: String,
      required: function (this: IUser) {
        return !this.googleId;
      },
      minlength: 6,
    },

    // NEW: Google Account ID
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      
    },
    avatar: {
    type: String,
    default: "",
    },

    // Preserve Role-Based Authentication
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  {
    timestamps: true,
  }
);

// User Model
const User = mongoose.model<IUser>("User", userSchema);

export default User;