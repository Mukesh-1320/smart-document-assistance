import { Request, Response } from "express";
import Feedback from "../models/Feedback";

//Submit feedback
export const submitFeedback = async (req: Request, res: Response) => {
  try {
    const { rating, category, message } = req.body;

    if (!rating || !category || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const feedback = await Feedback.create({
      userId: (req as any).user.id,
      rating,
      category,
      message,
    });

    return res.status(201).json({
      success: true,
      feedback,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit feedback",
    });
  }
};

//Get all feedbacks
export const getAllFeedback = async (req: Request, res: Response) => {
  try {
    const feedback = await Feedback.find()
      .populate("userId", "name email")
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      feedback,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch feedback",
    });
  }
};

//Update feedback status
export const updateFeedbackStatus =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const { status } =
        req.body;

      const feedback =
        await Feedback.findByIdAndUpdate(
          req.params.id,
          { status },
          { new: true }
        );

      if (!feedback) {
        return res.status(404).json({
          success: false,
          message:
            "Feedback not found",
        });
      }

      return res.status(200).json({
        success: true,
        feedback,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        success: false,
        message:
          "Failed to update status",
      });
    }
  };
