import { atom, selector } from "recoil";
import { getEvents, getCurrentEvents, getUpcomingEvents, getTopRecommendations } from "../api/events";
import { getCurrentUser, isLoggedIn } from "../api/auth";
import { getAllReviews } from "../api/reviews";
import { getMyInfo } from "../api/users";
import mockData from "../MOCK_DATA.json";

// 유저 로그인 상태
export const userState = atom({
  key: "userState",
  default: getCurrentUser(),
});

export const isLoggedInState = atom({
  key: "isLoggedInState",
  default: isLoggedIn(),
});

// 이벤트 목록 Atom
export const listState = atom({
  key: "listState",
  default: [],
});

// 이벤트 목록 Selector (백엔드 API 연동)
export const fetchListState = selector({
  key: "fetchListState",
  get: async () => {
    try {
      const data = await getEvents(0, 100);
      // 백엔드 응답을 프론트엔드 형식에 맞게 변환
      return data.map((event) => mapEventToFrontend(event));
    } catch (error) {
      console.error("이벤트 데이터 조회 실패:", error);
      return mockData.list;
    }
  },
});

// 이벤트 데이터를 프론트엔드 형식으로 변환하는 헬퍼 함수
function mapEventToFrontend(event) {
  return {
    id: event.eventId,
    title: event.title,
    location: event.venueName,
    start: formatDate(event.startDate),
    end: formatDate(event.endDate),
    category: event.categoryName,
    src: event.posterUrl || "/images/poster1.png",
    bookmarked: event.reviewCount || 0,
    description: event.description,
    price: event.price,
    region: event.venueRegion,
    averageRating: event.averageRating,
    // 상세 정보
    runtime: event.runtime,
    view_age: event.ageLimit,
    cast: event.castInfo,
    crew: event.crewInfo,
    priceInfo: event.priceInfo,
    time: event.showTime,
  };
}

// 현재 진행중인 이벤트
export const currentEventsState = selector({
  key: "currentEventsState",
  get: async () => {
    try {
      const data = await getCurrentEvents(0, 20);
      return data.map((event) => ({
        id: event.eventId,
        title: event.title,
        location: event.venueName,
        start: formatDate(event.startDate),
        end: formatDate(event.endDate),
        category: event.categoryName,
        src: event.posterUrl || "/images/poster1.png",
        bookmarked: event.reviewCount || 0,
      }));
    } catch (error) {
      console.error("현재 이벤트 조회 실패:", error);
      return mockData.list;
    }
  },
});

// 다가오는 이벤트
export const upcomingEventsState = selector({
  key: "upcomingEventsState",
  get: async () => {
    try {
      const data = await getUpcomingEvents(0, 20);
      return data.map((event) => ({
        id: event.eventId,
        title: event.title,
        location: event.venueName,
        start: formatDate(event.startDate),
        end: formatDate(event.endDate),
        category: event.categoryName,
        src: event.posterUrl || "/images/poster1.png",
        bookmarked: event.reviewCount || 0,
      }));
    } catch (error) {
      console.error("다가오는 이벤트 조회 실패:", error);
      return mockData.list;
    }
  },
});

// 추천 이벤트
export const topRecommendationsState = selector({
  key: "topRecommendationsState",
  get: async () => {
    try {
      const data = await getTopRecommendations(10);
      return data.map((event) => ({
        id: event.eventId,
        title: event.title,
        location: event.venueName,
        start: formatDate(event.startDate),
        end: formatDate(event.endDate),
        category: event.categoryName,
        src: event.posterUrl || "/images/poster1.png",
        bookmarked: event.reviewCount || 0,
      }));
    } catch (error) {
      console.error("추천 이벤트 조회 실패:", error);
      return mockData.list;
    }
  },
});

// Posts에 대한 Atom (커뮤니티 리뷰)
export const postsState = atom({
  key: "postsState",
  default: [],
});

// 리뷰(Posts) Selector - 백엔드 API 연동
export const fetchPostsState = selector({
  key: "fetchPostsState",
  get: async () => {
    try {
      const reviews = await getAllReviews();
      return reviews.map((review) => ({
        id: review.reviewId,
        userId: review.userId,
        userName: review.userName,
        author: review.userName, // BoardList 호환용
        eventId: review.eventId,
        eventTitle: review.eventTitle,
        ex_title: review.eventTitle, // BoardList 호환용
        title: review.eventTitle ? `${review.eventTitle} 관람 후기` : "관람 후기", // 게시글 제목
        rating: review.rating,
        comment: review.comment,
        content: review.comment, // BoardList 호환용
        createdAt: formatDateTime(review.createdAt),
        posted_at: formatDateTime(review.createdAt), // BoardList 호환용
        views: 0, // 백엔드에서 조회수 미지원
        likes: review.rating || 0, // 좋아요 대신 평점 표시
      }));
    } catch (error) {
      console.error("리뷰 조회 실패:", error);
      return [];
    }
  },
});

// 유저정보에 대한 Atom
export const userInfoState = atom({
  key: "userInfoState",
  default: null,
});

// 유저정보 Selector - 백엔드 API 연동
export const fetchUserInfoState = selector({
  key: "fetchUserInfoState",
  get: async ({ get }) => {
    const loggedIn = get(isLoggedInState);
    if (!loggedIn) {
      return {
        user_name: "",
        email: "",
        gender: "",
        birth: "",
      };
    }
    try {
      const user = await getMyInfo();
      return {
        user_name: user.name || "",
        email: user.email || "",
        gender: user.gender === "male" ? "남성" : user.gender === "female" ? "여성" : "",
        birth: user.age ? `${user.age}세` : "",
      };
    } catch (error) {
      console.error("사용자 정보 조회 실패:", error);
      return {
        user_name: "",
        email: "",
        gender: "",
        birth: "",
      };
    }
  },
});

// 날짜 포맷 헬퍼 함수
function formatDate(dateArray) {
  if (!dateArray) return "";
  if (Array.isArray(dateArray)) {
    const [year, month, day] = dateArray;
    return `${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")}`;
  }
  return dateArray;
}

// 날짜/시간 포맷 헬퍼 함수
function formatDateTime(dateTimeArray) {
  if (!dateTimeArray) return "";
  if (Array.isArray(dateTimeArray)) {
    const [year, month, day, hour = 0, minute = 0] = dateTimeArray;
    return `${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")} ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  }
  return dateTimeArray;
}
