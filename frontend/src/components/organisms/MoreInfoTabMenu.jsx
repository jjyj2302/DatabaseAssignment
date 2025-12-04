import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { getReviewsByEvent, createReview } from "../../api/reviews";

// 카테고리 목록
const InfoCategory = ["공연・전시정보", "공연・전시장 안내", "관람후기"];

// 스타일드 컴포넌트 정의
const MoreInfoTabHeader = styled.ul`
  margin-top: 3rem;
  width: 100%;
  display: flex;
`;

const MoreInfoTabListItem = styled.li`
  cursor: pointer;
  text-align: center;
  padding: 10px 0;
  width: calc(100% / 3);
  border-bottom: ${(props) =>
    props.isActive ? "2px solid #333" : "1px solid #ccc"};
  color: ${(props) => (props.isActive ? "#333" : "#ccc")};
  font-weight: ${(props) => (props.isActive ? "700" : "400")};
`;

const MoreInfoTabContent = styled.div`
  padding: 2rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
`;

const ReviewSection = styled.div`
  width: 100%;
  max-width: 800px;

  .review_form {
    padding: 1.5rem;
    margin-bottom: 2rem;
    border: 1px solid #eee;
    border-radius: 0.5rem;
    background-color: #fafafa;

    h4 {
      margin-bottom: 1rem;
      font-weight: 600;
    }

    .rating_select {
      margin-bottom: 1rem;

      label {
        display: block;
        margin-bottom: 0.5rem;
        font-size: 0.875rem;
        color: #666;
      }

      .stars {
        display: flex;
        gap: 0.25rem;

        button {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #ddd;
          transition: color 0.2s;

          &.active {
            color: #f5a623;
          }
        }
      }
    }

    textarea {
      width: 100%;
      min-height: 100px;
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 0.5rem;
      font-size: 0.875rem;
      resize: vertical;
      margin-bottom: 1rem;

      &:focus {
        outline: none;
        border-color: #333;
      }
    }

    .submit_btn {
      padding: 0.5rem 1.5rem;
      background-color: #333;
      color: #fff;
      border: none;
      border-radius: 0.5rem;
      cursor: pointer;
      font-size: 0.875rem;

      &:hover {
        background-color: #555;
      }

      &:disabled {
        background-color: #ccc;
        cursor: not-allowed;
      }
    }
  }

  .review_list {
    h4 {
      margin-bottom: 1rem;
      font-weight: 600;
    }

    .review_item {
      padding: 1rem;
      border-bottom: 1px solid #eee;

      &:last-child {
        border-bottom: none;
      }

      .review_header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.5rem;

        .user_name {
          font-weight: 600;
        }

        .review_date {
          font-size: 0.75rem;
          color: #999;
        }
      }

      .review_rating {
        color: #f5a623;
        font-size: 0.875rem;
        margin-bottom: 0.5rem;
      }

      .review_content {
        font-size: 0.875rem;
        color: #333;
        line-height: 1.5;
      }
    }

    .no_reviews {
      text-align: center;
      color: #999;
      padding: 2rem;
    }
  }
`;

export default function MoreInfoTabMenu({ data }) {
  // 활성화된 탭을 관리하는 상태
  const [activeTab, setActiveTab] = useState(InfoCategory[0]);
  const [reviews, setReviews] = useState([]);
  const [reviewContent, setReviewContent] = useState("");
  const [rating, setRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // 리뷰 데이터 로드
  useEffect(() => {
    if (data?.id) {
      loadReviews();
    }
  }, [data?.id]);

  const loadReviews = async () => {
    try {
      const reviewsData = await getReviewsByEvent(data.id);
      setReviews(reviewsData);
    } catch (error) {
      console.error("리뷰 로드 실패:", error);
    }
  };

  // 탭 클릭 이벤트 핸들러
  const handleTabClick = (category) => {
    setActiveTab(category);
  };

  // 리뷰 제출
  const handleSubmitReview = async () => {
    if (!rating || !reviewContent.trim()) {
      alert("평점과 리뷰 내용을 입력해주세요.");
      return;
    }

    setSubmitting(true);
    try {
      await createReview(data.id, {
        rating,
        content: reviewContent.trim(),
      });
      alert("리뷰가 등록되었습니다!");
      setRating(0);
      setReviewContent("");
      loadReviews(); // 리뷰 목록 새로고침
    } catch (error) {
      console.error("리뷰 등록 실패:", error);
      alert("리뷰 등록에 실패했습니다. 로그인이 필요합니다.");
    } finally {
      setSubmitting(false);
    }
  };

  // 선택된 탭에 따라 컨텐츠를 렌더링하는 함수
  const renderContent = () => {
    switch (activeTab) {
      case "공연・전시정보":
        return <>공연상세정보</>;
      case "공연・전시장 안내":
        return <>전시장 안내 지도</>;
      case "관람후기":
        return (
          <ReviewSection>
            {/* 리뷰 작성 폼 */}
            <div className="review_form">
              <h4>리뷰 작성</h4>
              <div className="rating_select">
                <label>평점을 선택해주세요</label>
                <div className="stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={rating >= star ? "active" : ""}
                      onClick={() => setRating(star)}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                placeholder="공연/전시에 대한 후기를 작성해주세요."
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
              />
              <button
                className="submit_btn"
                onClick={handleSubmitReview}
                disabled={submitting}
              >
                {submitting ? "등록 중..." : "리뷰 등록"}
              </button>
            </div>

            {/* 리뷰 목록 */}
            <div className="review_list">
              <h4>관람 후기 ({reviews.length})</h4>
              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <div key={review.reviewId} className="review_item">
                    <div className="review_header">
                      <span className="user_name">{review.userName || "익명"}</span>
                      <span className="review_date">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : ""}
                      </span>
                    </div>
                    <div className="review_rating">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </div>
                    <div className="review_content">{review.content}</div>
                  </div>
                ))
              ) : (
                <div className="no_reviews">
                  아직 작성된 리뷰가 없습니다. 첫 번째 리뷰를 작성해보세요!
                </div>
              )}
            </div>
          </ReviewSection>
        );
      default:
        return null;
    }
  };

  // 렌더링
  return (
    <>
      <MoreInfoTabHeader>
        {InfoCategory.map((category) => (
          <MoreInfoTabListItem
            key={category}
            onClick={() => handleTabClick(category)}
            isActive={activeTab === category}
          >
            {category}
          </MoreInfoTabListItem>
        ))}
      </MoreInfoTabHeader>
      <MoreInfoTabContent>{renderContent()}</MoreInfoTabContent>
    </>
  );
}
