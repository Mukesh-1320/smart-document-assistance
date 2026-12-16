import mongoose, { Document, Schema } from "mongoose";

export interface IFeedback extends Document {
  userId: mongoose.Types.ObjectId;

  rating: number;

  category: "bug" | "feature" | "general";

  message: string;

  status: "open" | "reviewed" | "resolved";
}

const feedbackSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    category: {
      type: String,
      enum: ["bug", "feature", "general"],
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["open", "reviewed", "resolved"],
      default: "open",
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model<IFeedback>("Feedback", feedbackSchema);
