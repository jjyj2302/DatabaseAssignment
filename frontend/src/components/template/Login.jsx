import React, { useState, useEffect } from "react";
import { styled } from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import { useSetRecoilState } from "recoil";
import { isLoggedInState, userState } from "../../stores/recoilState";
import { login } from "../../api/auth";

const SignWrap = styled.div`
  width: 400px;
  padding-top: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;

  @media (max-width: 420px) {
    width: 100%;
    padding: 50px 20px;
  }

  .formContainer {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 1.5rem;

    h2 {
      font-size: 1.75rem;
      font-weight: bold;
    }
    form {
      width: 100%;
    }

    input {
      width: 100%;
      border: 1px solid #ccc;
      padding: 0.675rem;
      box-sizing: border-box;
      margin-bottom: 1rem;
      font-size: 0.875rem;
      border-radius: 0.3rem;
    }

    .defaultButton {
      width: 100%;
      padding: 0.75rem;
      background-color: #ccc;
      color: #fefefe;
      font-size: 1rem;
      transition: all 0.25s;

      &:active {
        background-color: #555;
      }
    }

    .enabledButton {
      cursor: pointer;
      background-color: #333;
      border-radius: 0.3rem;
    }

    .toJoin {
      span {
        margin-right: 0.5rem;
      }
      a {
        color: #2469ff;
        letter-spacing: -0.04rem;
      }
    }
  }

  .errorText {
    color: red;
    font-size: 0.8rem;
    margin-top: -0.5rem;
    margin-bottom: 0.5rem;
    letter-spacing: -0.04rem;
  }
`;

export default function Login() {
  const navigate = useNavigate();
  const setIsLoggedIn = useSetRecoilState(isLoggedInState);
  const setUser = useSetRecoilState(userState);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isInputValid, setInputValid] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const onUsernameHandler = (event) => {
    setUsername(event.currentTarget.value);
    setError("");
  };

  const onPasswordHandler = (event) => {
    setPassword(event.currentTarget.value);
    setError("");
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const userData = await login(username, password);
      setIsLoggedIn(true);
      setUser(userData);
      navigate("/mypage");
    } catch (error) {
      console.error("Login error: ", error);
      if (error.response?.status === 404) {
        setError("존재하지 않는 사용자입니다.");
      } else if (error.response?.status === 400) {
        setError("비밀번호가 올바르지 않습니다.");
      } else {
        setError("로그인에 실패했습니다. 다시 시도해주세요.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setInputValid(username.length > 0 && password.length > 0);
  }, [username, password]);

  return (
    <SignWrap>
      <div className="formContainer">
        <h2>로그인</h2>
        <form onSubmit={onSubmitHandler}>
          <input
            required
            type="text"
            value={username}
            onChange={onUsernameHandler}
            placeholder="아이디"
          />
          <input
            required
            type="password"
            value={password}
            onChange={onPasswordHandler}
            placeholder="비밀번호"
          />
          {error && <div className="errorText">{error}</div>}
          <button
            type="submit"
            className={`defaultButton ${isInputValid ? "enabledButton" : ""}`}
            disabled={!isInputValid || isLoading}
          >
            {isLoading ? "로그인 중..." : "로그인"}
          </button>
        </form>
        <div className="toJoin">
          <span>아직 회원이 아니신가요?</span>
          <Link to="/join">회원가입</Link>
        </div>
      </div>
    </SignWrap>
  );
}
