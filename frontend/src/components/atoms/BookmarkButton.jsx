import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useRecoilValue } from "recoil";
import { isLoggedInState } from "../../stores/recoilState";
import { addBookmark, removeBookmark, checkBookmark } from "../../api/users";

const BookmarkButtonWrap = styled.div`
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 3px 5px;
  border: 1px solid #ffbc6d;
  border-radius: 0.2rem;
  font-size: 0.75rem;
  font-weight: 700;
  background-color: ${(props) => (props.$isMarked ? "#ffbc6d" : "#fefefe")};
  color: ${(props) => (props.$isMarked ? "#fefefe" : "#ffbc6d")};
  cursor: pointer;
`;

const BookmarkIcon = styled.img`
  margin-right: 0.2rem;
  width: auto;
  height: 0.75rem;
`;

export default function BookmarkButton({ eventId }) {
  const [marked, setMarked] = useState(false);
  const [loading, setLoading] = useState(false);
  const isLoggedIn = useRecoilValue(isLoggedInState);

  // 북마크 여부 확인
  useEffect(() => {
    const checkBookmarkStatus = async () => {
      if (!isLoggedIn || !eventId) return;
      try {
        const result = await checkBookmark(eventId);
        setMarked(result.bookmarked);
      } catch (e) {
        console.log("북마크 상태 확인 실패");
      }
    };
    checkBookmarkStatus();
  }, [eventId, isLoggedIn]);

  const imageUrl = marked
    ? "/images/ico_bookmark_marked.svg"
    : "/images/ico_bookmark.svg";

  const handleToggleMark = async () => {
    if (!isLoggedIn) {
      alert("로그인이 필요합니다.");
      return;
    }
    if (loading) return;

    setLoading(true);
    try {
      if (marked) {
        await removeBookmark(eventId);
        setMarked(false);
      } else {
        await addBookmark(eventId);
        setMarked(true);
      }
    } catch (error) {
      console.error("북마크 처리 실패:", error);
      alert("북마크 처리에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BookmarkButtonWrap $isMarked={marked} onClick={handleToggleMark}>
      <BookmarkIcon src={imageUrl} />
      {marked ? "북마크됨" : "북마크"}
    </BookmarkButtonWrap>
  );
}
