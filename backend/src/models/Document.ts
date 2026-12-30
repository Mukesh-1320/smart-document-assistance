import mongoose, {
  Document as MongooseDocument,
  Schema,
} from "mongoose";

export interface IDocument extends MongooseDocument {
  title: string;
  fileName: string;
  fileType: string;
  filePath: string;

  storageProvider?: "local" | "b2";
  storageKey?: string;

  userId: mongoose.Types.ObjectId;

  extractedText?: string;

  chunks?: {
    text: string;
    embedding: number[];
  }[];

  status: string;
  summary?: string;
  keyPoints?: string;
}

const documentSchema = new Schema<IDocument>(
  {
    title: {
      type: String,
      required: true,
    },

    fileName: {
      type: String,
      required: true,
    },

    fileType: {
      type: String,
      required: true,
    },

    filePath: {
      type: String,
      required: true,
    },

    storageProvider: {
      type: String,
      enum: ["local", "b2"],
      default: "local",
    },

    storageKey: {
      type: String,
      default: undefined,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    extractedText: {
      type: String,
    },

    chunks: [
      {
        text: {
          type: String,
          required: true,
        },

        embedding: {
          type: [Number],
          default: [],
        },
      },
    ],

    summary: {
      type: String,
      default: "",
    },

    keyPoints: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      default: "uploaded",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IDocument>(
  "Document",
  documentSchema
);