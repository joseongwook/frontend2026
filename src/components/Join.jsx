// ==========================================
// Join.jsx (회원가입 + 전역 가입자 수 카운트 동기화)
// - POST /register로 회원가입을 처리하고, 성공 시 AlterContext의
//   refreshUsersCount()를 호출해 DB 기준 가입자 수를 최신화합니다.
// ==========================================

import React, { useState, useContext } from 'react'; // 상태 훅과 Context 훅
import axios from 'axios'; // 백엔드(9070 포트)와 HTTP 통신하는 라이브러리
import { AlterContext } from './AlterContext'; // 실제 경로에 맞게 조정

function Join() {
  // 1. 입력 폼 상태 (아이디, 비밀번호, 비밀번호 확인)
  const [form, setForm] = useState({
    username: '',
    password: '',
    confirmPassword: '',
  });

  // 2. 화면 피드백 및 중복 제출 방지 상태
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 3. 전역 Context에서 가입자 수 상태와 갱신 함수 꺼내기
  const { usersCount, refreshUsersCount, setUsersCount } = useContext(AlterContext) || {};

  // 입력값 변경 시 상태 갱신 및 이전 안내 메시지 초기화
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
  };

  // 회원가입 요청 (POST /register)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // 중복 클릭 방지

    setError('');
    setSuccess('');

    if (!form.username.trim()) {
      setError('아이디를 입력해주세요.');
      return;
    }

    if (form.password.length < 4) {
      setError('비밀번호는 네 자 이상이어야 합니다.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/register', {
        username: form.username.trim(),
        password: form.password,
      });

      // DB 기준 최신 가입자 수 재조회 (실패 시 최소 +1 보정)
      if (typeof refreshUsersCount === 'function') {
        await refreshUsersCount();
      } else {
        setUsersCount?.((prev) => (typeof prev === 'number' ? prev + 1 : prev));
      }

      setSuccess('회원가입 완료');
      setForm({ username: '', password: '', confirmPassword: '' });
    } catch (err) {
      console.error('회원가입 오류:', err);
      setError(err.response?.data?.error || err.message || '회원가입 실패');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="join" onSubmit={handleSubmit}>
      {/* 전역 Context에 usersCount가 있으면 현재 가입자 수 표시 */}
      {typeof usersCount === 'number' && (
        <p>
          현재 가입자 수(Context): <strong>{usersCount}</strong>
        </p>
      )}

      <p>
        <label htmlFor="username">ID : </label>
        <input
          type="text"
          id="username"
          name="username"
          value={form.username}
          onChange={handleChange}
          placeholder="아이디"
          required
        />
      </p>

      <p>
        <label htmlFor="password">PW : </label>
        <input
          type="password"
          id="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="비밀번호"
          required
        />
      </p>

      <p>
        <label htmlFor="confirmPassword">PW 확인 : </label>
        <input
          type="password"
          id="confirmPassword"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="비밀번호 확인"
          required
        />
      </p>

      <p>
        <input
          type="submit"
          value={submitting ? '처리 중...' : 'JOIN'}
          className="btn write_btn"
          disabled={submitting}
        />
      </p>

      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}
    </form>
  );
}

export default Join;
