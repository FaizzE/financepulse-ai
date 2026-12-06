"use server";

import { logServerError } from "@/lib/log-server-error";

import { checkUser } from "@/lib/checkUser";
import { db } from "@/lib/db";
import { generateExpenseInsights, AIInsight, ExpenseRecord } from "@/lib/ai";

export async function getAIInsights(): Promise<AIInsight[]> {
  try {
    const user = await checkUser();
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Get user's recent expenses (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const expenses = await db.record.findMany({
      where: {
        userId: user.clerkUserId,
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50, // Limit to recent 50 expenses for analysis
    });

    if (expenses.length === 0) return [];

    // Convert to format expected by AI
    const expenseData: ExpenseRecord[] = expenses.map((expense) => ({
      id: expense.id,
      amount: expense.amount,
      category: expense.category || "Other",
      description: expense.text,
      date: expense.date.toISOString().slice(0, 10),
    }));

    // Generate AI insights
    const insights = await generateExpenseInsights(
      expenseData,
      user.clerkUserId,
    );
    return insights;
  } catch (error) {
    logServerError("Error getting AI insights:", error);

    // Return fallback insights
    return [
      {
        id: "error-1",
        type: "warning",
        title: "Insights Temporarily Unavailable",
        message:
          "We're having trouble analyzing your expenses right now. Please try again in a few minutes.",
        availability: "unavailable",
        confidence: 0.5,
      },
    ];
  }
}
