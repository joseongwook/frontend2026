// ==========================================
// 1. 모듈 불러오기 (Import)
// ==========================================
import React, { useState, useEffect, useContext } from 'react'; // 상태·생명주기·Context 훅
import axios from 'axios'; // 백엔드(9070 포트)와 HTTP 통신하는 라이브러리
import { useNavigate } from 'react-router'; // 버튼 클릭으로 다른 경로로 이동하는 훅
import { AlterContext } from './AlterContext'; // 전역 카운트 Context (경로는 실제 위치에 맞게 조정)

// ==========================================
// 2. 디자인 토큰(THEME) 정의
// - 색상값을 컴포넌트 밖 객체로 모아 두면, 테마를 바꿀 때 여기만 고치면 됩니다.
// ==========================================
const THEME = {
  primary: '#7c3aed',      // 활성 페이지 버튼 / '상품등록' 버튼 배경색
  primaryText: '#ffffff',  // primary 배경 위 글자색
  updateBg: '#ede9fe',     // '수정' 버튼 배경색
  updateText: '#5b21b6',   // '수정' 버튼 글자색
  updateBorder: '#c4b5fd', // '수정' 버튼 테두리색
  delBg: '#f3e8ff',        // '삭제' 버튼 배경색
  delText: '#6b21a8',      // '삭제' 버튼 글자색
  delBorder: '#d8b4fe',    // '삭제' 버튼 테두리색
};

function Goods() {
  // ------------------------------------------
  // 3. 상태(state) 선언
  // ------------------------------------------
  const [data, setData] = useState([]); // MySQL goods 테이블에서 받아온 전체 상품 배열
  const [errorMsg, setErrorMsg] = useState(''); // 조회 실패 시 화면에 띄울 안내 문구
  const [currentPage, setCurrentPage] = useState(1); // 현재 보고 있는 페이지 번호 (1부터 시작)
  const itemPerPage = 5; // 한 페이지에 보여줄 행(row) 개수 (고정 상수)

  // 검색 상태를 둘로 나눈 이유:
  // - inputKeyword: 타이핑할 때마다 실시간으로 바뀌는 입력창 값
  // - keyword: '검색' 클릭이나 Enter로 확정한 검색어 (타이핑 중엔 목록이 덜컥 안 바뀌게 함)
  const [inputKeyword, setInputKeyword] = useState('');
  const [keyword, setKeyword] = useState('');

  // 전역 Context에서 goodsCount와 setGoodsCount를 꺼냄
  // (※ <AlterProvider>로 감싸진 트리 안에서만 정상 동작)
  const { goodsCount, setGoodsCount } = useContext(AlterContext) || {};

  // ------------------------------------------
  // 4. 검색 필터링 (파생 데이터)
  // - data가 바뀔 때마다 자동으로 재계산됩니다.
  // - item.g_name이 null/undefined일 수 있으므로 ?? ''로 방어 후 소문자로 통일
  // - keyword.trim()으로 앞뒤 공백을 제거해 대/소문자 구분 없이 부분 일치 검색
  // ------------------------------------------
  const filterData = data.filter((item) =>
    (item.g_name ?? '').toLowerCase().includes(keyword.trim().toLowerCase())
  );

  // 페이지 이동 함수 생성 (예: navigate('/goodscreate'))
  const navigate = useNavigate();

  // [검색 확정] 입력창 값을 keyword로 복사하고, 1페이지로 초기화
  const handleSearch = () => {
    setKeyword(inputKeyword);
    setCurrentPage(1);
  };

  // [검색 초기화] 입력창·확정 검색어를 비우고 1페이지로 되돌림
  const handleReset = () => {
    setInputKeyword('');
    setKeyword('');
    setCurrentPage(1);
  };

  // [키보드 이벤트] 입력창에서 키를 눌렀을 때 Enter면 검색 실행
  const handleKeyDown = (e) => {
    if (e.nativeEvent?.isComposing) return;
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // [목록 조회 - R] 백엔드 GET /goods 호출 후 data 및 전역 goodsCount 갱신
  const loadData = () => {
    setErrorMsg(''); // 재조회 전 이전 에러 메시지 초기화
    axios
      .get('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/goods')
      .then((res) => {
        console.log('GET /goods 응답:', res.data);

        // 백엔드 응답이 배열일 수도, { data: [...] } 형태일 수도 있으니 안전하게 추출
        let list = [];
        if (Array.isArray(res.data)) {
          list = res.data;
        } else if (Array.isArray(res.data?.data)) {
          list = res.data.data;
        }
        setData(list);
        setGoodsCount?.(list.length); // DB 실제 개수와 헤더/전역 배지 숫자를 일치시킴

        // 삭제 후 전체 개수가 줄어들어 currentPage가 마지막 페이지를 넘겼을 때 보정
        const nextTotalPage = Math.ceil(list.length / itemPerPage);
        if (nextTotalPage > 0 && currentPage > nextTotalPage) {
          setCurrentPage(nextTotalPage);
        }
      })
      .catch((err) => {
        console.error('목록 조회 실패:', err);
        setErrorMsg('상품 목록을 불러오지 못했습니다. 백엔드 서버(9070)와 DB 연결을 확인해주세요.');
        setData([]); // 실패 시 이전 데이터가 남아 오해하지 않도록 비움
      });
  };

  // [마운트 시 1회 실행] 컴포넌트가 처음 화면에 나타날 때만 목록을 불러옴
  useEffect(() => {
    loadData();
  }, []);

  // [상품 삭제 - D] 확인창 후 DELETE 요청 -> 성공 시 목록 재조회(자동갱신)
  const deleteData = (g_code) => {
    if (window.confirm('정말 삭제 하시겠습니까?')) {
      axios
        .delete(`https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/goods/${g_code}`)
        .then(() => {
          alert('데이터가 성공적으로 삭제되었습니다.');
          loadData();
        })
        .catch((err) => {
          console.error('삭제 실패:', err);
          alert('삭제 중 오류가 발생했습니다.');
        });
    }
  };

  // ------------------------------------------
  // 5. 페이지네이션 계산 (검색된 filterData 기준)
  // ------------------------------------------
  const indexOfLast = currentPage * itemPerPage;
  const indexOfFirst = indexOfLast - itemPerPage;

  const currentItems = filterData.slice(indexOfFirst, indexOfLast);
  const totalPage = Math.ceil(filterData.length / itemPerPage);
  const startPage = Math.max(1, currentPage - 2);
  const lastPage = Math.min(totalPage, startPage + 4);
  const pageCount = totalPage === 0 ? 0 : Math.max(0, lastPage - startPage + 1);
  const pageNumbers = Array.from({ length: pageCount }, (_, i) => startPage + i);

  return (
    <>
      <section>
        <h2>1. Goods DB 입력(C), 출력(R), 수정(U), 삭제(D)</h2>
        <p>MySQL DB에 있는 자료를 출력(SELECT)하고, 자료입력(INSERT), 삭제(DELETE), 수정(UPDATE) 실습하기 - C,R,U,D</p>
        <p>현재 등록된 상품 수(Context): <strong>{goodsCount ?? data.length}</strong></p>
        <br /><br />

        <h3>기능 추가 사항</h3>
        <ol>
          <li>1. create 메뉴 : 새로운 페이지로 이동하여 자료 입력할 수 있도록 합니다.</li>
          <li>2. update 메뉴 : 수정 페이지로 이동하여 자료 수정할 수 있도록 합니다.</li>
          <li>3. delete 메뉴 : 해당 id값에 일치하는 자료 삭제 요청을 하여 삭제 할수 있도록 합니다.(axios delete)</li>
          <li>4. 삭제 후 목록을 다시 불러옵니다.(자동갱신)</li>
          <li>5. 페이지네이션(Pagenation)</li>
          <li>6. 글등록, 삭제시 해당 상태값을 불러와 ConText 표시하기</li>
        </ol>

        {errorMsg && <p style={{ color: THEME.primary }}>{errorMsg}</p>}

        <table>
          <thead>
            <tr>
              <th>코드번호</th>
              <th>상품명</th>
              <th>상품가격</th>
              <th>편집</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length === 0 ? (
              <tr>
                <td colSpan="4">
                  {keyword ? `'${keyword}' 검색 결과가 없습니다.` : '등록된 상품 데이터가 없습니다.'}
                </td>
              </tr>
            ) : (
              currentItems.map((item) => (
                <tr key={item.g_code}>
                  <td>{item.g_code}</td>
                  <td>{item.g_name}</td>
                  <td>{Number(item.g_cost ?? 0).toLocaleString()}</td>
                  <td>
                    <button
                      type="button"
                      className="btn update_btn"
                      style={{
                        backgroundColor: THEME.updateBg,
                        color: THEME.updateText,
                        border: `1px solid ${THEME.updateBorder}`,
                        borderRadius: '4px',
                        padding: '4px 10px',
                      }}
                      onClick={() => navigate(`/goods/${item.g_code}`)}
                    >
                      수정
                    </button>
                    &nbsp;&nbsp;
                    <button
                      type="button"
                      className="btn del_btn"
                      style={{
                        backgroundColor: THEME.delBg,
                        color: THEME.delText,
                        border: `1px solid ${THEME.delBorder}`,
                        borderRadius: '4px',
                        padding: '4px 10px',
                      }}
                      onClick={() => deleteData(item.g_code)}
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* 페이지네이션: 이전 / 숫자 버튼들 / 다음 */}
        <div className="btn_wrap2" style={{ marginTop: '12px' }}>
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

        {/* 신규 상품 등록 페이지(/goodscreate)로 이동 */}
        <div style={{ marginTop: '12px' }}>
          <button
            type="button"
            style={{
              backgroundColor: THEME.primary,
              color: THEME.primaryText,
              border: 'none',
              borderRadius: '4px',
              padding: '8px 14px',
              cursor: 'pointer',
            }}
            onClick={() => navigate(`/goodscreate`)}
          >
            상품등록
          </button>
        </div>

        {/* 검색 영역: 입력창(Enter 지원) + 검색 버튼 + 초기화 버튼 */}
        <div className="search_box" style={{ marginTop: '12px' }}>
          <input
            type="search"
            placeholder="상품명 검색"
            value={inputKeyword}
            onChange={(e) => {
              const nextVal = e.target.value;
              setInputKeyword(nextVal);
              if (nextVal === '') {
                setKeyword('');
                setCurrentPage(1);
              }
            }}
            onKeyDown={handleKeyDown}
            style={{
              width: '220px',
              padding: '8px',
              border: '1px solid #cccccc',
              borderRadius: '4px',
            }}
          />
          <button
            type="button"
            onClick={handleSearch}
            style={{
              marginLeft: '10px',
              padding: '8px 15px',
              border: '1px solid #cccccc',
              borderRadius: '4px',
              backgroundColor: '#4caf50',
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
    </>
  );
}

export default Goods;
