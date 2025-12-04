import api from "./axios";

// 현재 로그인한 사용자 정보 조회
export const getMyInfo = async () => {
  const response = await api.get("/users/me");
  return response.data;
};

// 사용자 선호도 조회
export const getMyPreference = async () => {
  const response = await api.get("/users/me/preference");
  return response.data;
};

// 사용자 선호도 설정
export const setMyPreference = async (preferenceData) => {
  const response = await api.put("/users/me/preference", preferenceData);
  return response.data;
};

// 북마크 목록 조회
export const getMyBookmarks = async () => {
  const response = await api.get("/bookmarks");
  return response.data;
};

// 북마크 추가
export const addBookmark = async (eventId) => {
  const response = await api.post(`/bookmarks/${eventId}`);
  return response.data;
};

// 북마크 삭제
export const removeBookmark = async (eventId) => {
  const response = await api.delete(`/bookmarks/${eventId}`);
  return response.data;
};

// 북마크 여부 확인
export const checkBookmark = async (eventId) => {
  const response = await api.get(`/bookmarks/${eventId}/check`);
  return response.data;
};
