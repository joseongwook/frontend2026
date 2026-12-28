// ==========================================
// 1. 모듈 불러오기 (Import)
// ==========================================
import React, { useState, useContext } from 'react'; // 상태(state)와 Context 훅
import axios from 'axios'; // 백엔드(9070 포트)와 HTTP 통신하는 라이브러리
import { useNavigate } from 'react-router'; // 등록 완료 후 목록 화면으로 이동하는 훅
import { AlterContext } from './AlterContext'; // 전역 카운트 Context (경로는 실제 위치에 맞게 조정)

// ==========================================
// NoodleCreate 컴포넌트: 신규 라면 정보를 입력받아
// 백엔드(9070 포트)의 /noodle API로 전송(C: Create)하는 페이지
// ==========================================
function NoodleCreate() {
  // 1. 입력 폼 상태값 (noodle 테이블 컬럼 기준)
  const [form, setForm] = useState({
    name: '',      // 라면이름
    company: '',   // 생산회사
    kind: '',      // 종류 (예: 국물, 볶음, 컵라면 등)
    price: '',     // 가격
    e_date: '',    // 유통기한
    reg_date: '',  // 생산일자
  });

  // 등록 요청(POST) 진행 중 여부 (버튼 연타/중복 제출 방지용)
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  // 전역 Context에서 setNoodleCount를 꺼냄
  // (※ <AlterProvider>로 감싸진 트리 안에서만 정상 동작)
  const { setNoodleCount } = useContext(AlterContext) || {};

  // 2. 입력값 변경 시 state 갱신
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev, // 기존 입력값 유지
      // price는 지웠을 때 ''를 유지해야 controlled input 경고가 안 납니다.
      [name]: name === 'price' ? (value === '' ? '' : Number(value)) : value,
    }));
  };

  // 3. 폼 제출 시 백엔드(/noodle)로 POST 요청 전송 (C: Create)
  const handleSubmit = async (e) => {
    e.preventDefault(); // 폼 제출 시 브라우저 새로고침 방지
    if (submitting) return; // 이미 전송 중이면 중복 실행 차단

    setSubmitting(true);
    try {
      await axios.post('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/noodle', {
        ...form,
        price: Number(form.price),
      });

      // 목록 재조회로 DB 기준 카운트 동기화 (실패 시 최소 +1 보정)
      try {
        const res = await axios.get('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/noodle');
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : [];
        setNoodleCount?.(list.length);
      } catch {
        setNoodleCount?.((prev) => (typeof prev === 'number' ? prev + 1 : prev));
      }

      alert('라면이 등록 완료되었습니다.');
      navigate('/noodle');
    } catch (err) {
      console.error('라면 등록 실패:', err);
      alert(err.response?.data?.error || '라면 등록이 실패하였습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section>
        <h2>4. Noodle DB 입력을 위한 페이지</h2>
        <form name="등록" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name">라면이름 : </label>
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
            <label htmlFor="company">생산회사 : </label>
            <input
              type="text"
              id="company"
              name="company"
              placeholder="예: 농심, 오뚜기, 삼양"
              value={form.company}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="kind">종류 : </label>
            <select
              id="kind"
              name="kind"
              value={form.kind}
              onChange={handleChange}
              required
            >
              <option value="">종류를 선택하세요.</option>
              <option value="국물">국물</option>
              <option value="볶음">볶음</option>
              <option value="비빔">비빔</option>
              <option value="컵라면">컵라면</option>
            </select>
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
            <label htmlFor="e_date">유통기한 : </label>
            <input
              type="date"
              id="e_date"
              name="e_date"
              value={form.e_date}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="reg_date">생산일자 : </label>
            <input
              type="date"
              id="reg_date"
              name="reg_date"
              value={form.reg_date}
              onChange={handleChange}
            />
          </div>

          <div className="table_bottom" style={{ marginTop: '12px' }}>
            <button type="submit" className="insert_btn" disabled={submitting}>
              {submitting ? '등록 중...' : '신규 라면등록'}
            </button>
            &nbsp;&nbsp;
            <button type="button" onClick={() => navigate('/noodle')}>
              목록으로
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

export default NoodleCreate;
