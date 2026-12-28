// ==========================================
// Question.jsx (문의 등록 폼 + 목록 갱신 + 전역 카운트 동기화)
// - 사용자 입력을 상태로 관리하고, POST /api/question으로 DB에 저장한 뒤
//   refreshKey를 증가시켜 <QuestionList />를 갱신하고,
//   AlterContext의 questionCount도 최신화합니다.
// ==========================================

import React, { useState, useContext } from 'react'; // 폼 입력·동의·전송·갱신·Context 훅
import axios from 'axios'; // 백엔드(9070 포트)로 POST 요청을 보내는 HTTP 클라이언트
import { useNavigate } from 'react-router'; // 라우트 이동용 훅
import '../question.css'; // 문의 폼 및 목록 전용 스타일시트
import QuestionList from './QuestionList'; // 분리된 문의 목록 컴포넌트 불러오기
import { AlterContext } from './AlterContext'; // 전역 카운트 Context (경로는 실제 위치에 맞게 조정)

function Question() {
  // 1. 폼 입력값 상태 (input/textarea의 name 속성과 키 이름을 1:1로 맞춤)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    content: '',
  });
  const [agree, setAgree] = useState(false); // 개인정보 처리방침 체크박스 상태
  const [submitting, setSubmitting] = useState(false); // 중복 전송 방지용 로딩 플래그
  const [refreshKey, setRefreshKey] = useState(0); // 등록 성공 시 +1 해서 QuestionList 재조회 유도
  const navigate = useNavigate();

  // 전역 Context에서 문의 수 상태와 갱신 함수 꺼내기
  const { questionCount, refreshQuestionCount, setQuestionCount } =
    useContext(AlterContext) || {};

  // [공통 입력 핸들러]
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // [폼 제출 핸들러]
  const handleSubmit = async (e) => {
    e.preventDefault(); // submit 시 브라우저 기본 새로고침 막기

    // 1) 동의 여부 선검증
    if (!agree) {
      alert('개인정보 처리방침에 동의해주세요~😭');
      return;
    }
    // 2) 이미 전송 중이면 중복 POST 요청 차단
    if (submitting) return;

    setSubmitting(true);
    try {
      await axios.post('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/api/question', formData);

      // DB 기준 최신 문의 수 재조회 (실패 시 최소 +1 보정)
      if (typeof refreshQuestionCount === 'function') {
        await refreshQuestionCount();
      } else {
        setQuestionCount?.((prev) => (typeof prev === 'number' ? prev + 1 : prev));
      }

      alert('문의사항이 접수되었습니다.');
      // 등록 후 입력 폼과 체크박스 초기화
      setFormData({ name: '', phone: '', email: '', content: '' });
      setAgree(false);
      // QuestionList의 useEffect([refreshKey])가 반응하도록 키 증가
      setRefreshKey((prev) => prev + 1);
      // 현재 경로 유지/정리 목적
      navigate('/question');
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.error || '등록 중 오류가 발생했습니다.');
    } finally {
      // 성공/실패 여부와 상관없이 전송 잠금 해제
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section>
        <h2>Question</h2>
        {typeof questionCount === 'number' && (
          <p>
            현재 접수된 문의 수(Context): <strong>{questionCount}</strong>
          </p>
        )}
        <form className="qna_form" onSubmit={handleSubmit}>
          <div className="qna">
            <h3>정성을 다해 답변을 해드리겠습니다.</h3>
            <div className="left_form">
              <p className="row">
                <label htmlFor="name">성함</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  placeholder="성함을 입력해주세요."
                  onChange={handleChange}
                  required
                />
              </p>
              <p className="row">
                <label htmlFor="phone">전화번호</label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  placeholder="예)01012345678"
                  onChange={handleChange}
                  required
                />
              </p>
              <p className="row">
                <label htmlFor="email">이메일</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  placeholder="이메일 주소를 입력하세요"
                  onChange={handleChange}
                  required
                />
              </p>
            </div>
            <div className="right_form">
              <p>
                <label htmlFor="content">문의내용</label>
                <textarea
                  id="content"
                  cols="30"
                  rows="10"
                  name="content"
                  value={formData.content}
                  placeholder="문의 내용을 입력하세요"
                  onChange={handleChange}
                  required
                />
              </p>
            </div>
          </div>
          <div className="btn_wrap">
            <div className="input_box">
              <input
                type="checkbox"
                id="agree"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
              />
              <label htmlFor="agree">개인정보 처리방침에 동의합니다.</label>
            </div>
            <button type="submit" disabled={submitting}>
              {submitting ? 'SENDING...' : 'SEND'}
            </button>
          </div>
        </form>
      </section>
      {/* 등록 성공 시 refreshKey가 바뀌어 목록이 자동 갱신됨 */}
      <QuestionList refreshKey={refreshKey} />
    </div>
  );
}

export default Question;
