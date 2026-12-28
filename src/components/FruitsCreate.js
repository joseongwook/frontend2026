// ==========================================
// 1. 모듈 불러오기 (Import)
// ==========================================
import React, { useState, useContext } from 'react'; // 상태(state)와 Context 훅
import axios from 'axios'; // 백엔드(9070 포트)와 HTTP 통신하는 라이브러리
import { useNavigate } from 'react-router'; // 등록 완료 후 목록 화면으로 이동하는 훅
import { AlterContext } from './AlterContext'; // 전역 카운트 Context (실제 경로에 맞게 조정)

// ==========================================
// FruitsCreate 컴포넌트: 신규 과일 정보를 입력받아
// 백엔드(9070 포트)의 /fruits API로 전송(C: Create)하는 페이지
// ==========================================
function FruitsCreate() {
  // 1. 입력 폼 상태값 (fruits 테이블 컬럼 기준)
  const [form, setForm] = useState({
    name: '',
    price: '',
    color: '',
    country: '',
    reg_date: '',
  });

  // 등록 요청(POST) 진행 중 여부 (버튼 연타/중복 제출 방지용)
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  // 전역 Context에서 setFruitsCount를 꺼냄
  // (※ <AlterProvider>로 감싸진 트리 안에서만 정상 동작)
  const { setFruitsCount } = useContext(AlterContext) || {};

  // 2. 입력값 변경 시 state 갱신
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev, // 기존 입력값 유지
      // price는 지웠을 때 ''를 유지해야 controlled input 경고가 안 납니다.
      [name]: name === 'price' ? (value === '' ? '' : Number(value)) : value,
    }));
  };

  // 3. 폼 제출 시 백엔드(/fruits)로 POST 요청 전송 (C: Create)
  const handleSubmit = async (e) => {
    e.preventDefault(); // 폼 제출 시 브라우저 새로고침 방지
    if (submitting) return; // 이미 전송 중이면 중복 실행 차단

    setSubmitting(true);
    try {
      await axios.post('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/fruits', {
        ...form,
        price: Number(form.price),
      });

      // 목록 재조회로 DB 기준 카운트 동기화 (실패 시 최소 +1 보정)
      try {
        const res = await axios.get('http://localhost:9070/fruits');
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : [];
        setFruitsCount?.(list.length);
      } catch {
        setFruitsCount?.((prev) => (typeof prev === 'number' ? prev + 1 : prev));
      }

      alert('과일이 등록 완료되었습니다.');
      navigate('/fruits');
    } catch (err) {
      console.error('과일 등록 실패:', err);
      alert(err.response?.data?.error || '과일 등록이 실패하였습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section>
        <h2>3. Fruits DB 입력을 위한 페이지</h2>
        <form name="등록" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name">과일이름 : </label>
            <input
              type="text"
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="price">가격 : </label>
            <input
              type="number"
              id="price"
              name="price"
              min="0"
              value={form.price}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="color">색상 : </label>
            <select
              id="color"
              name="color"
              value={form.color}
              onChange={handleChange}
              required
            >
              <option value="">색상을 선택하세요.</option>
              <option value="빨강">빨강</option>
              <option value="노랑">노랑</option>
              <option value="초록">초록</option>
              <option value="보라">보라</option>
              <option value="주황">주황</option>
            </select>
          </div>

          <div>
            <label htmlFor="country">생산지 : </label>
            <input
              type="text"
              id="country"
              name="country"
              placeholder="예: 한국, 미국"
              value={form.country}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="reg_date">수확일 : </label>
            <input
              type="date"
              id="reg_date"
              name="reg_date"
              value={form.reg_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="table_bottom">
            <button type="submit" className="insert_btn" disabled={submitting}>
              {submitting ? '등록 중...' : '신규 과일등록'}
            </button>
            &nbsp;&nbsp;
            <button type="button" onClick={() => navigate('/fruits')}>
              목록으로
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

export default FruitsCreate;
