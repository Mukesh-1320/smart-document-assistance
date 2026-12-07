import mongoose, {
  Schema,
  Document,
} from "mongoose";

export interface IConversation
  extends Document {
  userId: mongoose.Types.ObjectId;
  documentId: mongoose.Types.ObjectId;
  question: string;
  answer: string;
}

const conversationSchema =
  new Schema(
    {
      userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      documentId: {
        type: Schema.Types.ObjectId,
        ref: "Document",
        required: true,
      },

      question: {
        type: String,
        required: true,
      },

      answer: {
        type: String,
        required: true,
      },
    },
    {
      timestamps: true,
    }
  );

export default mongoose.model<IConversation>(
  "Conversation",
  conversationSchema
);