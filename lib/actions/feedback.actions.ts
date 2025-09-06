"use server";

interface CreateFeedbackParams {
  interviewId: string;
  userId: string;
  transcript: any[];
  feedbackId?: string;
}

export async function createFeedback({
  interviewId,
  userId,
  transcript,
  feedbackId,
}: CreateFeedbackParams) {
  try {
    const newFeedbackId = feedbackId || `feedback_${Date.now()}`;

    console.log("Feedback created:", {
      interviewId,
      userId,
      transcript,
      feedbackId: newFeedbackId,
    });

    return {
      success: true,
      feedbackId: newFeedbackId,
    };
  } catch (error) {
    console.error("Error creating feedback:", error);
    return {
      success: false,
      feedbackId: undefined,
    };
  }
}
