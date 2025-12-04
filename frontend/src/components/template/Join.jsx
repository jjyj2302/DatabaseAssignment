import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { RxEyeOpen, RxEyeClosed } from "react-icons/rx";
import { register } from "../../api/auth";

const SignUpWrap = styled.div`
  width: 400px;
  padding: 50px 0 100px 0;
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;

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

      label {
        display: flex;
        justify-content: space-between;
        font-size: 0.9rem;
        font-weight: 600;
      }

      input {
        margin-top: 0.3rem;
      }

      .text_input {
        width: 100%;
        border: 1px solid #ccc;
        padding: 0.675rem;
        box-sizing: border-box;
        margin-bottom: 1rem;
        display: inline-block;
        border-radius: 0.3rem;
      }

      .gender {
        margin-top: 0.5rem;
        display: flex;
        align-items: center;
      }

      .check_input {
        border: 1px solid #ccc;
        margin: 0 0.5rem 0 0.3rem;
      }

      .passwordVisibilityToggle {
        cursor: pointer;
        margin-left: 10px;
        color: #aaa;
        text-decoration: underline;
        font-size: 0.875rem;
        text-underline-offset: 2px;

        &:hover {
          color: #555;
        }
      }

      .errorText {
        color: red;
        font-size: 0.8rem;
        margin-top: -0.5rem;
        margin-bottom: 0.5rem;
        letter-spacing: -0.04rem;
      }

      .defaultButton {
        margin-top: 1rem;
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
    }
  }
`;

export default function Join() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [location, setLocation] = useState("");

  const [nameError, setNameError] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordConfirmError, setPasswordConfirmError] = useState("");
  const [serverError, setServerError] = useState("");

  const [isInputValid, setInputValid] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateName = () => {
    return name && name.length < 2 ? "이름은 2자 이상이어야 합니다." : "";
  };

  const validateUsername = () => {
    const usernameRegex = /^[a-zA-Z0-9]{4,20}$/;
    return username && !usernameRegex.test(username)
      ? "아이디는 4~20자의 영문, 숫자만 가능합니다."
      : "";
  };

  const validateEmail = () => {
    const emailRegex = /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/;
    return email && !emailRegex.test(email)
      ? "올바른 이메일을 입력해주세요."
      : "";
  };

  const validatePassword = () => {
    const passwordRegex = /^(?=.*\d)(?=.*[a-z]).{8,}$/;
    return password && !passwordRegex.test(password)
      ? "비밀번호는 최소 하나의 숫자, 소문자를 포함해야 하며 8자 이상이어야 합니다."
      : "";
  };

  const validatePasswordConfirm = () => {
    return passwordConfirm && password !== passwordConfirm
      ? "비밀번호가 일치하지 않습니다."
      : "";
  };

  useEffect(() => {
    setNameError(validateName());
    setUsernameError(validateUsername());
    setEmailError(validateEmail());
    setPasswordError(validatePassword());
    setPasswordConfirmError(validatePasswordConfirm());

    setInputValid(
      name &&
        username &&
        email &&
        password &&
        passwordConfirm &&
        !validateName() &&
        !validateUsername() &&
        !validateEmail() &&
        !validatePassword() &&
        !validatePasswordConfirm()
    );
  }, [name, username, email, password, passwordConfirm]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    if (!isInputValid) {
      alert("양식을 올바르게 입력해주세요.");
      return;
    }

    setIsLoading(true);

    try {
      await register({
        name,
        username,
        email,
        password,
        gender: gender || null,
        location: location || null,
        age: age ? parseInt(age) : null,
      });
      alert("회원가입 성공!");
      navigate("/");
    } catch (error) {
      console.error("Registration error:", error);
      if (error.response?.status === 400) {
        setServerError(error.response.data.message || "이미 존재하는 아이디입니다.");
      } else {
        setServerError("회원가입 중 오류가 발생했습니다.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SignUpWrap>
      <div className="formContainer">
        <h2>회원가입</h2>
        <form onSubmit={handleSubmit}>
          <label>이름</label>
          <input
            required
            className="text_input"
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="이름"
          />
          {nameError && <div className="errorText">{nameError}</div>}

          <label>아이디</label>
          <input
            required
            className="text_input"
            name="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="아이디 (4~20자 영문, 숫자)"
          />
          {usernameError && <div className="errorText">{usernameError}</div>}

          <label>이메일</label>
          <input
            required
            className="text_input"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="이메일"
          />
          {emailError && <div className="errorText">{emailError}</div>}

          <label>
            비밀번호
            <span
              className="passwordVisibilityToggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <RxEyeClosed className="view_ico" />
              ) : (
                <RxEyeOpen className="view_ico" />
              )}
            </span>
          </label>
          <input
            required
            className="text_input"
            name="password1"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호"
          />
          {passwordError && <div className="errorText">{passwordError}</div>}

          <label>비밀번호 확인</label>
          <input
            required
            className="text_input"
            name="password2"
            type={showPassword ? "text" : "password"}
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            placeholder="비밀번호 확인"
          />
          {passwordConfirmError && (
            <div className="errorText">{passwordConfirmError}</div>
          )}

          <label>나이 (선택)</label>
          <input
            className="text_input"
            name="age"
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="나이"
            min="1"
            max="120"
          />

          <label>지역 (선택)</label>
          <input
            className="text_input"
            name="location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="지역 (예: 서울, 부산)"
          />

          <label>성별 (선택)</label>
          <div className="gender">
            <label>
              남성
              <input
                className="check_input"
                type="radio"
                name="gender"
                checked={gender === "male"}
                onChange={() => setGender("male")}
              />
            </label>
            <label>
              여성
              <input
                className="check_input"
                type="radio"
                name="gender"
                checked={gender === "female"}
                onChange={() => setGender("female")}
              />
            </label>
          </div>

          {serverError && <div className="errorText">{serverError}</div>}

          <button
            type="submit"
            className={`defaultButton ${isInputValid ? "enabledButton" : ""}`}
            disabled={!isInputValid || isLoading}
          >
            {isLoading ? "가입 중..." : "가입하기"}
          </button>
        </form>
      </div>
    </SignUpWrap>
  );
}
