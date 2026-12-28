import React from 'react';
import { Link, useNavigate } from 'react-router';
import mainImg from '../assets/images/main.png';

function Main() {
  const username = localStorage.getItem('username');
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  // 로그아웃
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  };

  return (
    <main className="main_home">
      <div className="main_user">
        {/* 토큰 존재 여부에 따라 화면만 구분 */}
        {token ? (
          <>
            <p className="welcome">
              <strong>{username || '회원'}</strong>님, 환영합니다.
            </p>
            <button type="button" onClick={handleLogout}
              className="btn logout_btn">
              LOGOUT
            </button>
          </>
        ) : (
          <>
            <p className="welcome">로그인이 필요합니다.</p>
            <Link to="/login" className="btn login_btn">LOGIN</Link>
          </>
        )}
      </div>

      <div className="main_visual">
        <img src={mainImg} alt="welcome!" />
      </div>
    </main>
  );
}

export default Main;
