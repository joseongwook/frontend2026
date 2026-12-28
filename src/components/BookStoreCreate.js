// ==========================================
// 1. 모듈 불러오기 (Import)
// ==========================================
import React, { useState, useContext } from 'react'; // 상태(state)와 Context 훅
import axios from 'axios'; // 백엔드(9070 포트)와 HTTP 통신하는 라이브러리
import { useNavigate } from 'react-router'; // 등록 완료 후 목록 화면으로 이동하는 훅
import { AlterContext } from './AlterContext'; // 전역 카운트 Context (경로는 실제 위치에 맞게 조정)

// ==========================================
// BookStoreCreate 컴포넌트: 신규 서점 정보를 입력받아
// 백엔드(9070 포트)의 /book_store API로 전송(C: Create)하는 페이지
// ==========================================
function BookStoreCreate() {
  // 1. 입력 폼 상태값을 관리하기 위한 state (객체로 초기화)
  const [form, setForm] = useState({
    name: '',
    area1: '',
    area2: '',
    area3: '',
    book_cnt: '',
    owner_nm: '',
    tel_num: '',
  });

  // 등록 요청(POST) 진행 중 여부 (버튼 연타/중복 제출 방지용)
  const [submitting, setSubmitting] = useState(false);

  // 페이지 이동 함수 생성
  const navigate = useNavigate();

  // 전역 Context에서 setBooksCount를 꺼냄
  // (※ <AlterProvider>로 감싸진 트리 안에서만 정상 동작)
  const { setBooksCount } = useContext(AlterContext) || {};

  // 2. 입력값 변경 시 state 갱신
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev, // 기존 입력값 유지
      // book_cnt가 빈 문자열일 때 Number('')가 0으로 바뀌어 입력칸이 꼬일 수 있으므로 문자열 유지 후 제출 시 변환
      [name]: value,
    }));
  };

  // 3. 폼 제출 시 백엔드(/book_store)로 POST 요청 전송 (C: Create)
  const handleSubmit = async (e) => {
    e.preventDefault(); // 폼 제출 시 브라우저 새로고침 방지
    if (submitting) return; // 이미 전송 중이면 중복 실행 차단

    setSubmitting(true);
    try {
      // 백엔드에 숫자 변환된 book_cnt와 함께 등록 요청
      await axios.post('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/book_store', {
        ...form,
        book_cnt: Number(form.book_cnt),
      });

      // 등록 후 DB 기준 최신 개수를 다시 읽어 전역 배지(booksCount) 동기화
      try {
        const res = await axios.get('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/book_store');
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : [];
        setBooksCount?.(list.length);
      } catch {
        // 재조회 실패 시 최소한 화면 카운트가 멈추지 않도록 +1 보정
        setBooksCount?.((prev) => (typeof prev === 'number' ? prev + 1 : prev));
      }

      alert('상품이 등록 완료되었습니다.');
      // 등록 완료 후 목록 페이지로 이동 (※ 라우터 경로가 /bookstore인지 /book_store인지 확인)
      navigate('/book_store');
    } catch (err) {
      console.error('서점 등록 실패:', err);
      alert(err.response?.data?.error || '상품 등록이 실패하였습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section>
        <h2>2. Books DB 입력을 위한 페이지</h2>
        <form name="등록" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name">서점명 : </label>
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
            <label htmlFor="area1">지역1(시) : </label>
            <select
              id="area1"
              name="area1"
              value={form.area1}
              onChange={handleChange}
              required
            >
              <option value="">지역1을 선택하세요.</option>
              <option value="서울">서울</option>
              <option value="경기">경기</option>
              <option value="경남">경남</option>
              <option value="광주">광주</option>
              <option value="강원">강원</option>
              <option value="대전">대전</option>
              <option value="대구">대구</option>
              <option value="부산">부산</option>
              <option value="제주">제주</option>
            </select>
          </div>

          <div>
            <label htmlFor="area2">지역2(구) : </label>
            <select
              id="area2"
              name="area2"
              value={form.area2}
              onChange={handleChange}
              required
            >
              <option value="">지역2를 선택하세요.</option>
              <option value="서초">서초</option>
              <option value="성남">성남</option>
              <option value="남구">남구</option>
              <option value="창원">창원</option>
              <option value="서귀포">서귀포</option>
              <option value="수영">수영</option>
              <option value="경기">경기</option>
            </select>
          </div>

          <div>
            <label htmlFor="area3">지역3(동) : </label>
            <select
              id="area3"
              name="area3"
              value={form.area3}
              onChange={handleChange}
              required
            >
              <option value="">지역3을 선택하세요.</option>
              <option value="방배">방배</option>
              <option value="청담">청담</option>
              <option value="구기">구기</option>
              <option value="인사">인사</option>
              <option value="명동">명동</option>
              <option value="익선">익선</option>
              <option value="삼성">삼성</option>
            </select>
          </div>

          <div>
            <label htmlFor="book_cnt">상품개수 : </label>
            <input
              id="book_cnt"
              type="number"
              name="book_cnt"
              min="0"
              value={form.book_cnt}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="owner_nm">대표자명 : </label>
            <input
              id="owner_nm"
              type="text"
              name="owner_nm"
              value={form.owner_nm}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="tel_num">전화번호 : </label>
            <input
              id="tel_num"
              type="tel"
              name="tel_num"
              placeholder="예: 02-1234-5678"
              value={form.tel_num}
              onChange={handleChange}
              required
            />
          </div>

          <div className="table_bottom">
            <button type="submit" className="insert_btn" disabled={submitting}>
              {submitting ? '등록 중...' : '신규 상품등록'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

export default BookStoreCreate;
