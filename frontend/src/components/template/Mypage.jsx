import React, { useState, useEffect } from "react";
import { useRecoilValue } from "recoil";
import { PageContent } from "../atoms/SectionContent";
import { fetchUserInfoState } from "../../stores/recoilState";
import styled from "styled-components";
import SectionHeader from "../molecules/SectionHeader";
import { getCategories, getPersonalizedRecommendations } from "../../api/events";
import { getMyPreference, setMyPreference, getMyReviews, getMyBookmarks } from "../../api";
import { updateReview, deleteReview } from "../../api/reviews";
import { Link } from "react-router-dom";

const MypageWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  h3 {
    font-weight: 700;
    font-size: 1.25rem;
    margin-bottom: 1.5rem;
  }

  .info_and_review {
    /* border: 1px solid blue; */
    display: flex;
    gap: 1.5rem;

    > .user_info,
    .review {
      padding: 1.5rem;
      width: 50%;
      border: 1px solid #eee;
      box-shadow: 4px 2px 6px 0px rgba(0, 0, 0, 0.12);
      border-radius: 1rem;
    }

    .user_info {
      ul {
        margin-bottom: 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 0.875rem;

        li {
          width: 100%;
          font-size: 0.875rem;
          strong {
            font-weight: 600;
            display: inline-block;
            width: 100px;
          }
        }
      }
      .button_container {
        display: flex;
        gap: 0.675rem;

        button {
          cursor: pointer;
          padding: 0.3rem 0.5rem;
          border: 1px solid #ddd;
          border-radius: 0.3rem;
        }
        .withdrawal-btn {
          border: 1px solid #999;
          background-color: #999;
          color: #fefefe;
        }
      }
    }
  }

  .bookmarked_list,
  .preference_section,
  .recommendation_section {
    padding: 1.5rem;
    width: 100%;
    min-height: 200px;
    border: 1px solid #eee;
    box-shadow: 4px 2px 6px 0px rgba(0, 0, 0, 0.12);
    border-radius: 1rem;
  }

  .preference_section {
    .category_list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1rem;

      label {
        display: flex;
        align-items: center;
        gap: 0.3rem;
        padding: 0.5rem 1rem;
        border: 1px solid #ddd;
        border-radius: 2rem;
        cursor: pointer;
        transition: all 0.2s;

        &.selected {
          background-color: #333;
          color: #fff;
          border-color: #333;
        }
      }
    }

    .region_select {
      margin-bottom: 1rem;

      select {
        padding: 0.5rem 1rem;
        border: 1px solid #ddd;
        border-radius: 0.5rem;
        font-size: 1rem;
      }
    }

    .save_btn {
      padding: 0.5rem 1.5rem;
      background-color: #333;
      color: #fff;
      border: none;
      border-radius: 0.5rem;
      cursor: pointer;
      font-size: 1rem;

      &:hover {
        background-color: #555;
      }
    }
  }

  .recommendation_section,
  .bookmarked_list {
    .recommendation_list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 1rem;

      .recommendation_item {
        text-decoration: none;
        color: inherit;

        img {
          width: 100%;
          height: 160px;
          object-fit: contain;
          border-radius: 0.5rem;
          background-color: #f5f5f5;
        }

        .title {
          margin-top: 0.5rem;
          font-size: 1rem;
          font-weight: 600;
          line-height: 1.3;
          word-break: keep-all;
        }
      }
    }

    .no_data {
      color: #999;
      text-align: center;
      padding: 2rem;
    }
  }

  .review_list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    .review_item {
      padding: 0.75rem;
      border: 1px solid #eee;
      border-radius: 0.5rem;

      .review_title {
        font-weight: 600;
        margin-bottom: 0.25rem;
      }

      .review_rating {
        color: #f5a623;
        font-size: 0.875rem;
      }

      .review_content {
        font-size: 0.875rem;
        color: #666;
        margin-top: 0.25rem;
      }

      .review_actions {
        display: flex;
        gap: 0.5rem;
        margin-top: 0.5rem;

        button {
          padding: 0.25rem 0.5rem;
          font-size: 0.75rem;
          border-radius: 0.25rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .edit_btn {
          background-color: #555;
          color: white;
          border: none;

          &:hover {
            background-color: #333;
          }
        }

        .delete_btn {
          background-color: transparent;
          color: #dc3545;
          border: 1px solid #dc3545;

          &:hover {
            background-color: #dc3545;
            color: white;
          }
        }
      }
    }
  }

  @media (max-width: 768px) {
    gap: 1.5rem;

    .info_and_review {
      display: flex;
      flex-wrap: wrap;
      gap: 1.5rem;

      .user_info,
      .review {
        width: 100%;
      }
    }
  }
`;

const REGIONS = [
  "서울", "경기", "인천", "부산", "대구", "광주", "대전", "울산", "세종",
  "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주"
];

function Mypage() {
  const userInfo = useRecoilValue(fetchUserInfoState);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const userInfoList = [
    { title: "회원명", value: userInfo.user_name },
    { title: "이메일주소", value: userInfo.email },
    { title: "성별", value: userInfo.gender },
    { title: "생년월일", value: userInfo.birth },
  ];

  // 카테고리, 선호도, 추천 데이터 로드
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 카테고리 목록 로드
        const categoriesData = await getCategories();
        setCategories(categoriesData);

        // 내 선호도 로드
        try {
          const preferenceData = await getMyPreference();
          if (preferenceData) {
            // 백엔드에서는 단일 카테고리 이름으로 저장되므로, 해당 ID를 찾아서 배열로 변환
            if (preferenceData.preferredCategory && categoriesData) {
              const category = categoriesData.find(c => c.name === preferenceData.preferredCategory);
              if (category) {
                setSelectedCategories([category.categoryId]);
              }
            }
            setSelectedRegion(preferenceData.preferredRegion || "");
          }
        } catch (e) {
          console.log("선호도 데이터 없음");
        }

        // 개인화 추천 로드
        try {
          const recommendationsData = await getPersonalizedRecommendations(6);
          setRecommendations(recommendationsData);
        } catch (e) {
          console.log("추천 데이터 없음");
        }

        // 내 리뷰 로드
        try {
          const reviewsData = await getMyReviews();
          setMyReviews(reviewsData);
        } catch (e) {
          console.log("리뷰 데이터 없음");
        }

        // 북마크 로드
        try {
          const bookmarksData = await getMyBookmarks();
          setBookmarks(bookmarksData);
        } catch (e) {
          console.log("북마크 데이터 없음");
        }
      } catch (error) {
        console.error("데이터 로드 실패:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 카테고리 선택 토글
  const toggleCategory = (categoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  // 리뷰 삭제
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;
    try {
      await deleteReview(reviewId);
      setMyReviews(myReviews.filter(r => r.reviewId !== reviewId));
      alert("리뷰가 삭제되었습니다.");
    } catch (error) {
      console.error("리뷰 삭제 실패:", error);
      alert("리뷰 삭제에 실패했습니다.");
    }
  };

  // 선호도 저장
  const handleSavePreference = async () => {
    try {
      // 선택된 카테고리 ID에서 첫 번째 카테고리 이름 가져오기
      let categoryName = null;
      if (selectedCategories.length > 0) {
        const selectedCategory = categories.find(c => c.categoryId === selectedCategories[0]);
        categoryName = selectedCategory ? selectedCategory.name : null;
      }

      await setMyPreference({
        preferredCategory: categoryName,
        preferredRegion: selectedRegion,
      });
      alert("선호도가 저장되었습니다!");

      // 추천 데이터 새로고침
      const recommendationsData = await getPersonalizedRecommendations(6);
      setRecommendations(recommendationsData);
    } catch (error) {
      console.error("선호도 저장 실패:", error);
      alert("선호도 저장에 실패했습니다.");
    }
  };

  return (
    <>
      <SectionHeader mypage />
      <PageContent>
        <MypageWrap>
          <div className="info_and_review">
            <div className="user_info">
              <h3>회원정보</h3>
              <ul>
                {userInfoList.map((info, index) => (
                  <li key={index}>
                    <strong>{info.title}</strong>
                    <span>{info.value}</span>
                  </li>
                ))}
              </ul>
              <div className="button_container">
                <button className="edit-profile-btn">회원정보 수정</button>
                <button className="withdrawal-btn">회원탈퇴</button>
              </div>
            </div>
            <div className="review">
              <h3>내가 작성한 후기</h3>
              {myReviews.length > 0 ? (
                <div className="review_list">
                  {myReviews.slice(0, 3).map((review) => (
                    <div key={review.reviewId} className="review_item">
                      <Link to={`/ex_detail/${review.eventId}`} className="review_title">
                        {review.eventTitle}
                      </Link>
                      <div className="review_rating">
                        {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                      </div>
                      <div className="review_content">{review.content || review.comment}</div>
                      <div className="review_actions">
                        <button
                          className="delete_btn"
                          onClick={() => handleDeleteReview(review.reviewId)}
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: "#999" }}>작성한 후기가 없습니다.</div>
              )}
            </div>
          </div>

          {/* 선호도 설정 섹션 */}
          <div className="preference_section">
            <h3 style={{ marginBottom: "0.5rem" }}>어떤 공연을 즐기시나요?</h3>
            <p style={{ marginBottom: "2rem", color: "#666", fontSize: "1rem" }}>
              관심 있는 장르를 선택해주시면 딱 맞는 공연을 추천해드릴게요! (복수 선택 가능)
            </p>

            <div className="category_list">
              {categories.map((category) => (
                <label
                  key={category.categoryId}
                  className={selectedCategories.includes(category.categoryId) ? "selected" : ""}
                  style={{
                    padding: "0.8rem 1.5rem",
                    fontSize: "1rem",
                    fontWeight: "500",
                    borderRadius: "2rem",
                    border: selectedCategories.includes(category.categoryId)
                      ? "2px solid #333"
                      : "1px solid #ddd",
                    backgroundColor: selectedCategories.includes(category.categoryId)
                      ? "#333"
                      : "#fff",
                    color: selectedCategories.includes(category.categoryId) ? "#fff" : "#333",
                    cursor: "pointer",
                    transition: "all 0.2s ease-in-out",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: selectedCategories.includes(category.categoryId)
                      ? "0 4px 6px rgba(0,0,0,0.1)"
                      : "none",
                  }}
                >
                  <input
                    type="checkbox"
                    style={{ display: "none" }}
                    checked={selectedCategories.includes(category.categoryId)}
                    onChange={() => toggleCategory(category.categoryId)}
                  />
                  {category.name}
                </label>
              ))}
            </div>

            <h3 style={{ marginTop: "2.5rem", marginBottom: "0.5rem" }}>주로 어디서 관람하시나요?</h3>
            <p style={{ marginBottom: "1.5rem", color: "#666", fontSize: "1rem" }}>
              가장 자주 가시는 지역을 알려주세요.
            </p>

            <div className="region_select">
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                style={{
                  width: "100%",
                  maxWidth: "300px",
                  padding: "0.8rem 1rem",
                  fontSize: "1rem",
                  border: "1px solid #ddd",
                  borderRadius: "0.5rem",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <option value="">지역을 선택해주세요</option>
                {REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginTop: "3rem", textAlign: "center" }}>
              <button
                className="save_btn"
                onClick={handleSavePreference}
                style={{
                  padding: "1rem 3rem",
                  fontSize: "1.1rem",
                  fontWeight: "bold",
                  backgroundColor: "#333",
                  color: "#fff",
                  border: "none",
                  borderRadius: "2rem",
                  cursor: "pointer",
                  transition: "background-color 0.2s",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                }}
                onMouseOver={(e) => (e.target.style.backgroundColor = "#555")}
                onMouseOut={(e) => (e.target.style.backgroundColor = "#333")}
              >
                취향 저장하고 추천받기
              </button>
            </div>
          </div>

          {/* 맞춤 추천 섹션 */}
          <div className="recommendation_section">
            <h3>맞춤 추천</h3>
            {recommendations.length > 0 ? (
              <div className="recommendation_list">
                {recommendations.map((event) => (
                  <Link
                    key={event.eventId}
                    to={`/ex_detail/${event.eventId}`}
                    className="recommendation_item"
                  >
                    <img
                      src={event.posterUrl || "/images/poster_undefined.png"}
                      alt={event.title}
                      onError={(e) => {
                        e.target.src = "/images/poster_undefined.png";
                      }}
                    />
                    <div className="title">{event.title}</div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="no_data">
                선호도를 설정하면 맞춤 추천을 받을 수 있습니다.
              </div>
            )}
          </div>

          <div className="bookmarked_list">
            <h3>관심목록</h3>
            {bookmarks.length > 0 ? (
              <div className="recommendation_list">
                {bookmarks.map((event) => (
                  <Link
                    key={event.eventId}
                    to={`/ex_detail/${event.eventId}`}
                    className="recommendation_item"
                  >
                    <img
                      src={event.posterUrl || "/images/poster_undefined.png"}
                      alt={event.title}
                      onError={(e) => {
                        e.target.src = "/images/poster_undefined.png";
                      }}
                    />
                    <div className="title">{event.title}</div>
                  </Link>
                ))}
              </div>
            ) : (
              <div style={{ color: "#999" }}>북마크한 공연/전시가 없습니다.</div>
            )}
          </div>
        </MypageWrap>
      </PageContent>
    </>
  );
}

export default Mypage;
