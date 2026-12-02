/**
 * Website reviews → POS public reviews API (Mongo).
 * Firebase reviews collection is no longer used.
 */
import { fetchPosReviews, submitPosReview } from "../pos/pos-api";

export const getProductReviews = async (productId) => {
  try {
    if (!productId) {
      return { success: true, data: [] };
    }
    const data = await fetchPosReviews(String(productId));
    const reviews = data.reviews || data.data || [];
    const list = Array.isArray(reviews) ? reviews : [];

    list.sort((a, b) => {
      const dateA = new Date(a.createdAt || a.updatedAt || 0).getTime();
      const dateB = new Date(b.createdAt || b.updatedAt || 0).getTime();
      return dateB - dateA;
    });

    return { success: true, data: list };
  } catch (error) {
    console.error("Error fetching POS reviews:", error);
    return { success: false, error: error.message, data: [] };
  }
};

export const submitReview = async (reviewData) => {
  try {
    const productId = String(reviewData.productId || "").trim();
    const customerName = String(reviewData.customerName || "").trim();
    const customerEmail = String(reviewData.customerEmail || "").trim();
    const reviewText = String(reviewData.reviewText || "").trim();
    const rating = parseInt(reviewData.rating, 10) || 5;

    if (!productId) {
      return { success: false, error: "Missing product" };
    }
    if (!customerName || !customerEmail || !reviewText) {
      return { success: false, error: "Name, email, and review are required" };
    }

    const data = await submitPosReview({
      productId,
      customerName,
      customerEmail,
      rating: Math.min(5, Math.max(1, rating)),
      reviewTitle: String(reviewData.reviewTitle || "").trim(),
      reviewText,
    });

    const review = data.review || data.data || data;
    return {
      success: true,
      data: review,
    };
  } catch (error) {
    console.error("Error submitting POS review:", error);
    return { success: false, error: error.message };
  }
};
