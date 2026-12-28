// ==========================================
// QuestionList.jsx (문의 목록 + 검색 + 페이지네이션)
// - 백엔드(GET http://localhost:9070/api/question)에서 문의 목록을 받아
//   표로 출력하고, 다중 컬럼 검색·말줄임·페이지네이션을 처리하는 컴포넌트입니다.
// ==========================================

import React, { useState, useEffect } from 'react'; // 상태 관리(useState) 및 생명주기 훅(useEffect)
import axios from 'axios'; // 백엔드 API 호출용 HTTP 클라이언트

// 화면 색상 토큰: 버튼 색상을 바꿀 때 JSX를 일일이 찾지 않고 여기 값만 수정합니다.
const THEME = {
  primary: '#7c3aed',      // 활성 페이지 버튼 배경색 (Goods 기준)
  primaryText: '#ffffff',  // primary 배경 위 글자색
  searchBg: '#4caf50',     // 검색 버튼 배경색 (Goods 기준)
};

// ------------------------------------------
// 날짜 포맷 헬퍼 함수
// - DB에서 온 ISO 날짜 문자열이나 Date 객체를 '2026. 12. 24.' 형태로 변환
// - 값이 없거나 파싱 불가한 문자열이면 안전하게 반환해 화면 깨짐을 막음
// ------------------------------------------
const formatDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

// 최근 N시간 이내 글인지 판별 (new.gif 노출용)
const isNewPost = (dateValue, hours = 24) => {
  if (!dateValue) return false;
  const created = new Date(dateValue).getTime();
  if (Number.isNaN(created)) return false;
  const diffMs = Date.now() - created;
  return diffMs >= 0 && diffMs <= hours * 60 * 60 * 1000;
};

const truncateText = (text, maxLength = 24) => {
  const str = String(text ?? '');
  return str.length > maxLength ? `${str.slice(0, maxLength)}...` : str;
};
// [참고용 주석] 현재는 CSS(table.question_table td:nth-child(5))로 말줄임을 처리 중
// JS로 글자 수 기준 말줄임을 하고 싶을 때 쓰던 대안 함수들:
// const truncateText = (text, maxLength = 24) => {
//   const str = String(text ?? '');
//   return str.length > maxLength ? `${str.slice(0, maxLength)}...` : str;
// };
//
// const truncateByWeight = (text, maxWeight = 42) => {
//   const str = String(text ?? '');
//   let weight = 0;
//   let result = '';
//
//   for (const ch of str) {
//     const code = ch.charCodeAt(0);
//     const charWeight = code > 127 ? 2 : 1;
//     if (weight + charWeight > maxWeight) {
//       return `${result}...`;
//     }
//     weight += charWeight;
//     result += ch;
//   }
//   return str;
// };

// 부모(Question)에서 새 문의를 등록했을 때 refreshKey를 +1 해서 재조회를 유도
function QuestionList({ refreshKey = 0 }) {
  // 1. 상태(state) 선언
  const [data, setData] = useState([]); // DB에서 받아온 전체 문의 목록 배열
  const [currentPage, setCurrentPage] = useState(1); // 현재 페이지 번호 (1부터 시작)
  const itemPerPage = 5; // 한 페이지에 표시할 문의 행 개수

  // 검색 상태를 둘로 나눈 이유:
  // - inputKeyword: 입력창에 타이핑 중인 실시간 값
  // - keyword: '검색' 클릭이나 Enter로 확정한 검색어 (타이핑 중 목록이 덜컥 안 바뀌게 함)
  const [inputKeyword, setInputKeyword] = useState('');
  const [keyword, setKeyword] = useState('');

  // [목록 조회] 백엔드 GET /api/question 호출 후 data 상태 갱신
  const loadData = () => {
    axios
      .get('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/api/question')
      .then((res) => {
        // 응답이 배열일 수도, { data: [...] } 객체일 수도 있으므로 안전하게 꺼냄
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : [];
        setData(list);

        // 데이터 감소 등으로 현재 페이지가 마지막 페이지를 넘겼을 때 보정
        const nextTotalPage = Math.ceil(list.length / itemPerPage);
        if (nextTotalPage > 0 && currentPage > nextTotalPage) {
          setCurrentPage(nextTotalPage);
        }
      })
      .catch((err) => {
        // 서버 미실행, 라우트 오타, DB 오류 등 확인용 로그
        console.log(err);
      });
  };

  // [생명주기 실행] 마운트 시 1회 실행되고, 이후 refreshKey가 바뀔 때마다 재조회
  useEffect(() => {
    loadData();
  }, [refreshKey]);

  // [검색 확정] 입력창 값을 keyword로 반영하고, 1페이지로 초기화
  const handleSearch = () => {
    setKeyword(inputKeyword);
    setCurrentPage(1);
  };

  // [검색 초기화] 입력창·확정 검색어를 비우고 1페이지로 복귀
  const handleReset = () => {
    setInputKeyword('');
    setKeyword('');
    setCurrentPage(1);
  };

  // [키보드 이벤트] Enter 키로 검색 실행
  // - e.nativeEvent?.isComposing: 한글 조합 중 Enter가 중복 실행되는 현상 방지
  const handleKeyDown = (e) => {
    if (e.nativeEvent?.isComposing) return;
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // 2. 검색 필터링 (파생 데이터)
  // - trim().toLowerCase()로 앞뒤 공백 제거 및 대/소문자 통일
  // - id, name, phone, email, content 중 하나라도 포함되면 true
  const normalizedKeyword = keyword.trim().toLowerCase();
  const filterData = data.filter((item) => {
    if (!normalizedKeyword) return true;
    const targets = [item.id, item.name, item.phone, item.email, item.content];
    return targets.some((val) => String(val ?? '').toLowerCase().includes(normalizedKeyword));
  });

  // -------------------------------------------------------
  // 3. 페이지네이션 계산 (검색된 filterData 기준)
  // - slice(시작, 끝)는 끝 인덱스를 포함하지 않음
  // -------------------------------------------------------
  const indexOfLast = currentPage * itemPerPage;
  const indexOfFirst = indexOfLast - itemPerPage;
  const currentItems = filterData.slice(indexOfFirst, indexOfLast);
  const totalPage = Math.ceil(filterData.length / itemPerPage);

  const startPage = Math.max(1, currentPage - 2); // 페이지 버튼 묶음 시작 (최소 1)
  const lastPage = Math.min(totalPage, startPage + 4); // 페이지 버튼 묶음 끝 (최대 totalPage)
  const pageCount = totalPage === 0 ? 0 : Math.max(0, lastPage - startPage + 1); // 버튼 개수(음수 방지)
  const pageNumbers = Array.from({ length: pageCount }, (_, i) => startPage + i);

  return (
    <section className="question_wrap" style={{ marginTop: '32px' }}>
      <h3>문의 목록</h3>

      {/* ※ 기존 CSS 호환을 위해 qusetion_table 오타 클래스도 함께 유지 */}
      <table className="question_table qusetion_table">
        {/* 열 너비 지정 (합계가 100%가 되도록 맞춰 두면 표 비율이 안정적임) */}
        <colgroup>
          <col style={{ width: '7%' }} />
          <col style={{ width: '14%' }} />
          <col style={{ width: '15%' }} />
          <col style={{ width: '17%' }} />
          <col style={{ width: '34%' }} />
          <col style={{ width: '13%' }} />
        </colgroup>
        <thead>
          <tr>
            <th>No.</th>
            <th>이름</th>
            <th>연락처</th>
            <th>이메일</th>
            <th>문의내용</th>
            <th>접수일</th>
          </tr>
        </thead>
        <tbody>
          {currentItems.length === 0 ? (
            <tr>
              {/* 6개 열을 합쳐 검색 결과 없음 / 데이터 없음 안내 */}
              <td colSpan="6">
                {keyword ? `'${keyword}' 검색 결과가 없습니다.` : '등록된 문의 데이터가 없습니다.'}
              </td>
            </tr>
          ) : (
            currentItems.map((item, idx) => (
              // item.id가 없을 경우를 대비해 전체 기준 인덱스(indexOfFirst + idx)를 폴백 key로 사용
              <tr key={item.id ?? indexOfFirst + idx}>
                <td>{item.id ?? indexOfFirst + idx + 1}</td>
                <td>{item.name}</td>
                <td>{item.phone}</td>
                <td>{item.email}</td>
                {/* 문의내용 말줄임은 CSS(table.question_table td:nth-child(5))로 처리 */}
                {/* {truncateText(item.content, 24)} */}
                {/* {truncateByWeight(item.content, 42)} */}
                {/* <td title={item.content}>
                  {item.content}
                  {isNewPost(item.date, 24) && (
                    <img
                      src={`${process.env.PUBLIC_URL}/images/icon_new5.gif`}
                      alt="NEW"
                      style={{ marginLeft: '6px', verticalAlign: 'middle', height: '16px' }}
                    />
                  )}
                </td> */}
                <td title={item.content}>
                  {truncateText(item.content, 24)}
                  {isNewPost(item.date, 24) && (
                    <img
                      src={`${process.env.PUBLIC_URL}/images/icon_new5.gif`}
                      alt="NEW"
                      style={{ marginLeft: '6px', verticalAlign: 'middle', height: '16px' }}
                    />
                  )}
                </td>
                <td>{formatDate(item.date)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* 페이지네이션 영역 */}
      <div className="btn_wrap1" style={{ marginTop: '12px', textAlign: 'center' }}>
        {/* 1페이지보다 클 때만 클릭 가능한 '이전', 1페이지면 disabled */}
        {currentPage > 1 ? (
          <button
            type="button"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            style={{
              marginRight: '5px',
              padding: '5px 10px',
              border: '1px solid #cccccc',
              borderRadius: '4px',
              backgroundColor: '#ffffff',
              color: '#000000',
            }}
          >
            이전
          </button>
        ) : (
          <button
            type="button"
            disabled
            style={{ marginRight: '5px', padding: '5px 10px', opacity: 0.5 }}
          >
            이전
          </button>
        )}

        {/* 페이지 번호 버튼 목록 */}
        {pageNumbers.map((number) => (
          <button
            type="button"
            key={number}
            onClick={() => setCurrentPage(number)}
            style={{
              marginRight: '5px',
              backgroundColor: currentPage === number ? THEME.primary : '#ffffff',
              color: currentPage === number ? THEME.primaryText : '#000000',
              padding: '5px 10px',
              border: `1px solid ${currentPage === number ? THEME.primary : '#cccccc'}`,
              borderRadius: '4px',
            }}
          >
            {number}
          </button>
        ))}

        {/* 마지막 페이지보다 작을 때만 '다음' 버튼 노출 */}
        {currentPage < totalPage && (
          <button
            type="button"
            onClick={() => setCurrentPage((prev) => Math.min(totalPage, prev + 1))}
            style={{
              marginLeft: '5px',
              padding: '5px 10px',
              border: '1px solid #cccccc',
              borderRadius: '4px',
              backgroundColor: '#ffffff',
              color: '#000000',
            }}
          >
            다음
          </button>
        )}
      </div>

      {/* 페이지네이션 아래 검색 영역 */}
      <div className="search_box" style={{ marginTop: '12px', marginBottom: '12px', textAlign: 'center' }}>
        <input
          type="search"
          placeholder="이름, 이메일, 문의내용 검색"
          value={inputKeyword} // controlled input: state가 입력칸 값 제어
          onChange={(e) => {
            const nextVal = e.target.value;
            setInputKeyword(nextVal);
            // 브라우저 기본 type="search"의 x 버튼으로 비운 경우 검색 필터도 함께 해제
            if (nextVal === '') {
              setKeyword('');
              setCurrentPage(1);
            }
          }}
          onKeyDown={handleKeyDown}
          style={{
            width: '240px',
            padding: '8px',
            border: '1px solid #cccccc',
            borderRadius: '4px',
          }}
        />
        <button
          type="button"
          onClick={handleSearch}
          style={{
            marginLeft: '8px',
            padding: '8px 14px',
            border: '1px solid #cccccc',
            borderRadius: '4px',
            backgroundColor: THEME.searchBg,
            color: '#ffffff',
            cursor: 'pointer',
          }}
        >
          검색
        </button>
        <button
          type="button"
          onClick={handleReset}
          style={{
            marginLeft: '6px',
            padding: '8px 12px',
            border: '1px solid #cccccc',
            borderRadius: '4px',
            backgroundColor: '#ffffff',
            color: '#000000',
            cursor: 'pointer',
          }}
        >
          초기화
        </button>
      </div>
    </section>
  );
}

export default QuestionList;
