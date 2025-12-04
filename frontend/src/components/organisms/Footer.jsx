import React from "react";
import styled from "styled-components";
import LogoButton from "../atoms/LogoButton";

const FooterWrap = styled.div`
  padding: 0 100px;
  width: 100%;
  height: 120px;
  display: flex;
  align-items: center;
  background: #333;

  @media (max-width: 768px) {
    padding: 0 20px;
  }
`;

const FooterIn = styled.div`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;

  @media (max-width: 768px) {
    align-items: flex-start;

    flex-direction: column;
  }
`;



export default function Footer() {
  return (
    <div>
      <FooterWrap>
        <FooterIn>
          <LogoButton />

        </FooterIn>
      </FooterWrap>
    </div>
  );
}
