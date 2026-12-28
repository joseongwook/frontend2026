// ==========================================
// 1. 모듈 불러오기 (Import)
// ==========================================
import React, { useState, useEffect } from 'react'; // 상태(state)와 생명주기(useEffect) 훅
import axios from 'axios'; // 백엔드(9070 포트)와 HTTP 통신을 하기 위한 라이브러리
import { useNavigate, useParams } from 'react-router'; // 페이지 이동과 URL 파라미터(:g_code) 읽기 훅

// ==========================================
// GoodsUpdate 컴포넌트:
// 1. URL 주소의 상품코드(:g_code)를 읽어 기존 상품 1건을 불러옵니다. (GET)
// 2. 입력칸(상품명, 가격정보)에서 내용을 수정합니다.
// 3. '수정하기' 버튼을 누르면 백엔드 PUT 라우트로 수정 내용을 보내고 목록(/goods)으로 돌아갑니다.
// ==========================================
function GoodsUpdate() {
  // URL 경로(예: /goods/G001)에서 :g_code 값을 꺼냅니다.
  // 라우트 설정의 파라미터 이름(:g_code)과 변수명 { g_code }이 일치해야 합니다.
  const { g_code } = useParams();

  // 수정 완료 후 목록 페이지(/goods)로 화면을 넘기기 위한 함수
  const navigate = useNavigate();

  // 입력 폼(input) 값들을 한꺼번에 관리하는 상태(state)
  // 처음에는 빈 문자열('')로 초기화해 controlled input(리액트가 제어하는 입력칸)으로 씁니다.
  const [form, setForm] = useState({
    g_code: '',
    g_name: '',
    g_cost: '',
  });

  // 수정 요청(PUT)이 진행 중인지 나타내는 상태 (버튼 연타/중복 전송 방지용)
  const [submitting, setSubmitting] = useState(false);

  // 조회 실패 또는 수정 실패 시 화면에 띄울 안내 문구
  const [errorMsg, setErrorMsg] = useState('');

  // 컴포넌트가 처음 화면에 나타날 때 또는 g_code가 바뀔 때 기존 상품 데이터를 불러옵니다.
  useEffect(() => {
    // g_code가 아직 없으면 요청을 보내지 않고 조기 종료
    if (!g_code) return;

    setErrorMsg(''); // 재조회 전 이전 에러 메시지 초기화

    // 백엔드 단건 조회 라우트(GET http://localhost:9070/goods/:g_code) 호출
    axios
      .get(`https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/goods/${g_code}`)
      .then((res) => {
        console.log('단건 조회 응답:', res.data);

        // 서버가 객체 1개를 줄 수도 있고, 배열이나 { data: ... } 형태로 줄 수도 있으니 안전하게 꺼냅니다.
        const item = Array.isArray(res.data)
          ? res.data[0]
          : res.data?.data ?? res.data;

        if (item) {
          // 함수형 업데이트(prev => ...)를 쓰면 오래된 form 값을 참조하는 실수를 막을 수 있습니다.
          // ?? 연산자는 앞의 값이 null 또는 undefined일 때 뒤의 기본값을 대신 사용합니다.
          setForm((prev) => ({
            ...prev,
            g_code: item.g_code ?? g_code,
            g_name: item.g_name ?? '',
            g_cost: item.g_cost ?? '',
          }));
        }
      })
      .catch((err) => {
        // 서버가 꺼져 있거나 해당 상품이 없는(404) 경우 콘솔과 화면에 에러 안내
        console.error('단건 조회 오류:', err);
        setErrorMsg(
          err.response?.data?.error || '상품 정보를 불러오지 못했습니다.'
        );
      });
  }, [g_code]); // 의존성 배열: g_code가 바뀔 때마다 useEffect 안의 코드가 다시 실행됩니다.

  // 입력칸(input)의 값이 바뀔 때마다 실행되는 함수
  const handleChange = (e) => {
    const { name, value } = e.target; // 바뀐 input의 name 속성값과 입력값 추출
    setForm((prev) => ({
      ...prev, // 기존 입력값(g_code, g_name, g_cost)을 먼저 복사
      [name]: value, // 변경이 일어난 input의 name 속성 키만 새 값으로 덮어쓰기
    }));
  };

  // 폼 제출('수정하기' 버튼 클릭 또는 Enter 입력) 시 실행되는 함수
  // async/await를 쓰면 요청 -> 응답 -> 이동 흐름을 위에서 아래로 읽기 쉽습니다.
  const handleSubmit = async (e) => {
    // HTML form의 기본 제출 동작(페이지 새로고침)을 막아 React 상태가 날아가지 않게 합니다.
    e.preventDefault();

    // 이미 수정 요청을 보내는 중이면 중복 실행을 막습니다.
    if (submitting) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      // 백엔드 수정 라우트(PUT http://localhost:9070/goods/:g_code)로 수정 데이터 전송
      await axios.put(`https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/goods/${g_code}`, {
        g_name: form.g_name,
        g_cost: Number(form.g_cost), // 입력창 값은 문자열일 수 있으므로 숫자로 변환해 전달
      });

      alert('상품 정보가 수정되었습니다.');
      navigate('/goods'); // 수정 후 상품 목록 페이지로 이동 (목록 재조회로 최신 상태 유지)
    } catch (err) {
      console.error('수정 오류:', err);
      const msg = err.response?.data?.error || '수정 중 오류가 발생했습니다.';
      setErrorMsg(msg);
      alert(msg);
    } finally {
      // 성공하든 실패하든 요청이 끝나면 submitting을 다시 false로 돌려놓습니다.
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h2>GOODS 데이터 수정페이지입니다.</h2>

      {/* 에러 메시지가 있을 때만 화면에 안내 문구 표시 */}
      {errorMsg && <p style={{ color: '#7c3aed' }}>{errorMsg}</p>}

      {/* form 태그의 onSubmit에 handleSubmit을 연결 */}
      <form onSubmit={handleSubmit}>
        <p>
          {/* htmlFor와 input의 id를 같게 맞추면 라벨 클릭 시 해당 입력칸과 연결됩니다. */}
          <label htmlFor="g_code">코드번호 : </label>
          {/* 상품코드는 기준 키(식별자)로 쓰이므로 readOnly로 읽기 전용 처리 */}
          <input
            type="text"
            name="g_code"
            id="g_code"
            value={form.g_code}
            readOnly
          />
        </p>

        <p>
          <label htmlFor="g_name">상품명 : </label>
          {/* name="g_name"이 handleChange의 [name]과 매칭됩니다. */}
          <input
            type="text"
            name="g_name"
            id="g_name"
            value={form.g_name}
            onChange={handleChange}
            required
          />
        </p>

        <p>
          <label htmlFor="g_cost">가격정보 : </label>
          {/* type="number"와 min="0"으로 숫자 외 입력이나 음수 입력을 줄입니다. */}
          <input
            type="number"
            name="g_cost"
            id="g_cost"
            min="0"
            value={form.g_cost}
            onChange={handleChange}
            required
          />
        </p>

        {/* 수정 중에는 버튼을 비활성화해 중복 클릭을 막습니다. */}
        <button type="submit" disabled={submitting}>
          {submitting ? '수정 중...' : '수정하기'}
        </button>
        &nbsp;&nbsp;
        {/* 저장하지 않고 목록으로 돌아가고 싶을 때 쓰는 버튼 */}
        <button type="button" onClick={() => navigate('/goods')}>
          목록으로
        </button>
      </form>
    </section>
  );
}

export default GoodsUpdate;
