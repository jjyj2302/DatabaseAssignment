import api from "./axios";

// 전체 리뷰 조회 (커뮤니티용)
export const getAllReviews = async () => {
  const response = await api.get("/reviews");
  return response.data;
};

// 특정 이벤트의 리뷰 조회
export const getReviewsByEvent = async (eventId) => {
  const response = await api.get(`/events/${eventId}/reviews`);
  return response.data;
};

// 내 리뷰 조회
export const getMyReviews = async () => {
  const response = await api.get("/users/me/reviews");
  return response.data;
};

// 리뷰 작성
export const createReview = async (eventId, reviewData) => {
  const response = await api.post(`/events/${eventId}/reviews`, reviewData);
  return response.data;
};

// 리뷰 수정
export const updateReview = async (reviewId, reviewData) => {
  const response = await api.put(`/reviews/${reviewId}`, reviewData);
  return response.data;
};

// 리뷰 삭제
export const deleteReview = async (reviewId) => {
  await api.delete(`/reviews/${reviewId}`);
};
