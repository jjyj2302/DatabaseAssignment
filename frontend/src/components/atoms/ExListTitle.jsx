import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

const ExListTitStyle = `
  font-weight: bold;
  font-size: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  height: 3em;
  line-height: 1.5;
`;

const ExListTitLink = styled(Link)`
  ${ExListTitStyle}
`;

const ExListTitDiv = styled.div`
  ${ExListTitStyle}
`;

export default function ExListTitle({ item, isLink = true }) {
  return (
    <div>
      {isLink ? (
        <ExListTitLink to={`/ex_detail/${item.id}`}>{item.title}</ExListTitLink>
      ) : (
        <ExListTitDiv>{item.title}</ExListTitDiv>
      )}
    </div>
  );
}
