import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

import { useRecoilValue } from "recoil";
import { fetchPostsState, fetchListState, userState } from "../../stores/recoilState";
import { styled } from "styled-components";
import SectionHeader from "../molecules/SectionHeader";
import { SectionContent, DetailContent } from "../atoms/SectionContent";

import RecommendedButton from "../atoms/RecommendButton";
import PostButton from "../atoms/PostButton";
import { updateReview, deleteReview } from "../../api/reviews";

const DetailHeader = styled.div`
  > strong {
    //전시제목
    font-size: 0.875rem;
    font-weight: 500;

    a {
      color: #888;
    }
  }
  > h4 {
    //게시글 제목
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0.125rem 0 0.75rem 0;
  }
  .post-info {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .post-info-item {
      //작성자, 날짜 || 조회수, 좋아요수 각 영역
      display: flex;
    }
    span {
      //작성자, 날짜, 조회수, 좋아요수
      margin-right: 0.5rem;
      font-size: 0.875rem;
      color: #999;
      display: flex;
      align-items: center;

      > img {
        //아이콘
        height: 0.75rem;
        margin-right: 0.125rem;
        //좋아요 아이콘 하단 높이 맞추기
        &.like_btn {
          margin-bottom: 5px;
        }
      }
    }
  }
`;
const DetailSection = styled.div`
  margin: 0.5rem 0;
  padding: 2rem 1rem 1rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-top: 1px solid #555;
  border-bottom: 1px solid #555;

  > .content {
    //본문영역(나중에 html형식을 파싱하면, 개별 태그 지정 필요할듯)
    //이미지는 width: 100%; 나머지 태그 별도 조정
    width: 100%;
    margin-bottom: 15vh;
    line-height: 1.3;
    h1 {
      font-size: 1.5rem;
    }
    h2 {
      font-size: 1.35rem;
    }
  }
`;
const DetailFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  @media (max-width: 768px) {
    justify-content: space-between;
  }
`;
const ListButton = styled(PostButton)`
  border: 1px solid #555;
  color: #555;
`;
const EditButton = styled(PostButton)`
  border: none;
  color: #fefefe;
  background-color: #555;
  margin-left: 0.5rem;
`;
const DeleteButton = styled(PostButton)`
  border: 1px solid #dc3545;
  color: #dc3545;
  background-color: transparent;
  margin-left: 0.5rem;

  &:hover {
    background-color: #dc3545;
    color: white;
  }
`;
const ButtonGroup = styled.div`
  display: flex;
  gap: 0.5rem;
`;
const EditForm = styled.div`
  margin: 1rem 0;
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 0.5rem;

  textarea {
    width: 100%;
    min-height: 150px;
    padding: 0.75rem;
    border: 1px solid #ddd;
    border-radius: 0.5rem;
    font-size: 1rem;
    resize: vertical;
    margin-bottom: 1rem;
  }

  .rating-select {
    margin-bottom: 1rem;

    label {
      font-weight: 600;
      margin-right: 0.5rem;
    }

    select {
      padding: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 0.25rem;
    }
  }
`;

export default function ReviewDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState();
  const [exId, setExId] = useState();
  const postsData = useRecoilValue(fetchPostsState);
  const listData = useRecoilValue(fetchListState);
  const currentUser = useRecoilValue(userState);
  const [isRecommended, setIsRecommended] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [editRating, setEditRating] = useState(5);

  useEffect(() => {
    const foundPostData = postsData.find((item) => item.id === parseInt(id));
    if (!foundPostData) return;
    setIsRecommended(foundPostData.recommended);
    setData(foundPostData);
    setEditContent(foundPostData.comment || "");
    setEditRating(foundPostData.rating || 5);

    // foundListData가 정의되어 있는지 확인 후에 속성에 접근
    const foundListData = listData.find(
      (item) => item.title === foundPostData.ex_title
    );

    if (foundListData) {
      setExId(foundListData.id);
    } else {
      // eventId로 직접 설정
      setExId(foundPostData.eventId);
    }
  }, [id, postsData, listData]);

  // 현재 사용자가 작성자인지 확인
  const isAuthor = currentUser && data && currentUser.userId === data.userId;

  // 수정 처리
  const handleEdit = async () => {
    if (!editContent.trim()) {
      alert("내용을 입력해주세요.");
      return;
    }
    try {
      await updateReview(data.id, { content: editContent, rating: editRating });
      alert("리뷰가 수정되었습니다.");
      setIsEditing(false);
      // 데이터 갱신
      setData({ ...data, comment: editContent, content: editContent, rating: editRating });
    } catch (error) {
      console.error("리뷰 수정 실패:", error);
      alert("리뷰 수정에 실패했습니다.");
    }
  };

  // 삭제 처리
  const handleDelete = async () => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;
    try {
      await deleteReview(data.id);
      alert("리뷰가 삭제되었습니다.");
      navigate("/community");
    } catch (error) {
      console.error("리뷰 삭제 실패:", error);
      alert("리뷰 삭제에 실패했습니다.");
    }
  };

  if (!data) return null;
  return (
    <>
      <SectionHeader community />
      <DetailContent>
        <DetailHeader>
          <strong>
            <Link to={`/ex_detail/${exId}`}>{data.ex_title}</Link>
          </strong>
          <h4>{data.title}</h4>
          <div className="post-info">
            <div className="post-info-item">
              <span>{data.author}</span>
              <span>
                <img src="/images/ico_time.svg" />
                {data.posted_at}
              </span>
            </div>
            <div className="post-info-item">
              <span>
                <img src="/images/ico_views.svg" />
                {data.views}
              </span>
              <span>
                <img src="/images/ico_likes.svg" className="like_btn" />
                {data.likes}
              </span>
            </div>
          </div>
        </DetailHeader>
        <DetailSection>
          {isEditing ? (
            <EditForm>
              <div className="rating-select">
                <label>평점:</label>
                <select value={editRating} onChange={(e) => setEditRating(Number(e.target.value))}>
                  {[1, 2, 3, 4, 5].map((r) => (
                    <option key={r} value={r}>{r}점</option>
                  ))}
                </select>
              </div>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="리뷰 내용을 입력해주세요"
              />
              <ButtonGroup>
                <EditButton onClick={handleEdit}>저장</EditButton>
                <ListButton onClick={() => setIsEditing(false)}>취소</ListButton>
              </ButtonGroup>
            </EditForm>
          ) : (
            <>
              <div className="content">
                <p style={{ marginBottom: "1rem" }}>
                  <strong>평점: </strong>
                  {"★".repeat(data.rating || 0)}{"☆".repeat(5 - (data.rating || 0))}
                </p>
                <div dangerouslySetInnerHTML={{ __html: data.content }} />
              </div>
              <RecommendedButton
                recommended={isRecommended}
              />
            </>
          )}
        </DetailSection>
        <DetailFooter>
          <Link to="/community">
            <ListButton>목록</ListButton>
          </Link>
          {isAuthor && !isEditing && (
            <ButtonGroup>
              <EditButton onClick={() => setIsEditing(true)}>수정</EditButton>
              <DeleteButton onClick={handleDelete}>삭제</DeleteButton>
            </ButtonGroup>
          )}
        </DetailFooter>
      </DetailContent>
    </>
  );
}
