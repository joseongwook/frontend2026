import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import axios from 'axios';

function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/login', form);

      if (!res.data.token) {
        setError('인증 토큰을 받지 못했습니다.');
        return;
      }

      // 실습용 브라우저 저장소 이용
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username || form.username.trim());

      alert('로그인 성공!');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || '로그인 실패');
    }
  };

  return (
    <form className="join" onSubmit={handleSubmit}>
      <p>
        <label htmlFor="username">ID : </label>
        <input type="text" id="username" name="username"
          value={form.username} onChange={handleChange}
          placeholder="아이디" required />
      </p>

      <p>
        <label htmlFor="password">PW : </label>
        <input type="password" id="password" name="password"
          value={form.password} onChange={handleChange}
          placeholder="비밀번호" required />
      </p>

      <p>
        <input type="submit" value="LOGIN" className="btn write_btn" />
      </p>

      {error && <p role="alert">{error}</p>}

      <p className="login_links">
        <Link to="/id_search">아이디 찾기</Link>
        &#10072;
        <Link to="/pw_search">비밀번호 찾기</Link>
        &#10072;
        <Link to="/register">회원가입</Link>
      </p>
      {/* 아이디/비밀번호 찾기와 카카오 로그인은 추후 구현 */}
    </form>
  );
}

export default Login;
