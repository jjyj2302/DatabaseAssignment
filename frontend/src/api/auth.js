import api from "./axios";

// 로그인
export const login = async (username, password) => {
  const response = await api.post("/auth/login", { username, password });
  const { token, ...user } = response.data;

  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));

  return response.data;
};

// 회원가입
export const register = async (userData) => {
  const response = await api.post("/auth/register", userData);
  const { token, ...user } = response.data;

  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));

  return response.data;
};

// 로그아웃
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// 현재 유저 정보 가져오기
export const getCurrentUser = () => {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
};

// 로그인 여부 확인
export const isLoggedIn = () => {
  return !!localStorage.getItem("token");
};
