import React, { useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

const ExListPosterWrap = styled(Link)`
  display: block;
  width: 100%;
  height: 100%;
  background-color: #f5f5f5;

  img {
    width: 100%;
    height: 100%;
    object-fit: fill;
    object-position: center top;
  }
`;

export default function ExListPoster({ item }) {
  const [imgError, setImgError] = useState(false);
  const imageSrc = item.src;

  const handleImageError = () => {
    setImgError(true);
  };

  return (
    <ExListPosterWrap to={`/ex_detail/${item.id}`}>
      {imageSrc && !imgError ? (
        <img src={imageSrc} alt={item.title || "포스터"} onError={handleImageError} />
      ) : (
        <img src="/images/poster_undefined.png" alt="이미지준비중" />
      )}
    </ExListPosterWrap>
  );
}
