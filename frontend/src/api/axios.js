import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - JWT 토큰 자동 추가
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - 인증 에러 처리
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 에러는 각 컴포넌트에서 개별 처리하도록 함
    // 강제 리다이렉트 제거 - 토큰이 만료되었을 때만 처리
    return Promise.reject(error);
  }
);

export default api;
