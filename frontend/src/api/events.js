import api from "./axios";

// 이벤트 목록 조회
export const getEvents = async (page = 0, size = 10) => {
  const response = await api.get(`/events?page=${page}&size=${size}`);
  return response.data;
};

// 이벤트 상세 조회
export const getEventById = async (eventId) => {
  const response = await api.get(`/events/${eventId}`);
  return response.data;
};

// 카테고리별 이벤트 조회
export const getEventsByCategory = async (categoryId, page = 0, size = 10) => {
  const response = await api.get(`/events/category/${categoryId}?page=${page}&size=${size}`);
  return response.data;
};

// 지역별 이벤트 조회
export const getEventsByRegion = async (region, page = 0, size = 10) => {
  const response = await api.get(`/events/region/${region}?page=${page}&size=${size}`);
  return response.data;
};

// 현재 진행중인 이벤트 조회
export const getCurrentEvents = async (page = 0, size = 10) => {
  const response = await api.get(`/events/current?page=${page}&size=${size}`);
  return response.data;
};

// 다가오는 이벤트 조회
export const getUpcomingEvents = async (page = 0, size = 10) => {
  const response = await api.get(`/events/upcoming?page=${page}&size=${size}`);
  return response.data;
};

// 추천 이벤트 조회 (평점 기반)
export const getTopRecommendations = async (limit = 10) => {
  const response = await api.get(`/recommendations/top?limit=${limit}`);
  return response.data;
};

// 사용자 선호도 기반 추천
export const getPreferenceRecommendations = async () => {
  const response = await api.get("/recommendations/preference");
  return response.data;
};

// 개인화 추천
export const getPersonalizedRecommendations = async (limit = 10) => {
  const response = await api.get(`/recommendations/personalized?limit=${limit}`);
  return response.data;
};

// 카테고리 목록 조회
export const getCategories = async () => {
  const response = await api.get("/categories");
  return response.data;
};
