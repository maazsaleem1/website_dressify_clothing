import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "../../firebase/config";

export const getProductReviews = async (productId) => {
  try {
    const reviewsCollection = collection(db, "reviews");
    const q = query(
      reviewsCollection,
      where("productId", "==", productId),
      where("status", "==", "approved")
    );

    const snapshot = await getDocs(q);
    let reviews = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    reviews.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
      return dateB - dateA;
    });

    return { success: true, data: reviews };
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return { success: false, error: error.message, data: [] };
  }
};

export const submitReview = async (reviewData) => {
  try {
    const reviewsCollection = collection(db, "reviews");
    const newReview = {
      productId: reviewData.productId,
      productName: reviewData.productName || "",
      customerName: reviewData.customerName,
      customerEmail: reviewData.customerEmail,
      rating: parseInt(reviewData.rating, 10) || 5,
      reviewTitle: reviewData.reviewTitle || "",
      reviewText: reviewData.reviewText,
      status: "pending",
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await addDoc(reviewsCollection, newReview);
    return {
      success: true,
      data: { id: docRef.id, ...newReview },
    };
  } catch (error) {
    console.error("Error submitting review:", error);
    return { success: false, error: error.message };
  }
};
