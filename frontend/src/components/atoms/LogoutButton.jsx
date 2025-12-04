import React from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { useSetRecoilState } from "recoil";
import { isLoggedInState, userState } from "../../stores/recoilState";
import { logout } from "../../api/auth";

const LogoutBtn = styled.button`
  margin-right: 0.65rem;
  font-family: "Montserrat", sans-serif;
  font-weight: 300;
  letter-spacing: -0.04rem;
  background: none;
  border: none;
  cursor: pointer;
  font-size: inherit;
`;

export default function LogoutButton() {
  const navigate = useNavigate();
  const setIsLoggedIn = useSetRecoilState(isLoggedInState);
  const setUser = useSetRecoilState(userState);

  const handleLogout = () => {
    logout();
    setIsLoggedIn(false);
    setUser(null);
    navigate("/");
  };

  return (
    <div>
      <LogoutBtn onClick={handleLogout}>LOGOUT</LogoutBtn>
    </div>
  );
}
