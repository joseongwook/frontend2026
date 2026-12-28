// ==========================================
// 1. 모듈 불러오기 (Import)
// ==========================================
import React, { useState, useEffect, useContext } from 'react'; // 상태·생명주기·Context 훅
import axios from 'axios'; // 백엔드(9070 포트)와 HTTP 통신하는 라이브러리
import { useNavigate } from 'react-router'; // 버튼 클릭으로 다른 경로로 이동하는 훅
import { AlterContext } from './AlterContext'; // 전역 카운트 Context (실제 경로에 맞게 조정)

// ==========================================
// 2. 디자인 토큰(THEME) 정의 (Goods / BookStore / Fruits와 동일)
// ==========================================
const THEME = {
  primary: '#7c3aed',      // 활성 페이지 버튼 / '라면등록' 버튼 배경색
  primaryText: '#ffffff',  // primary 배경 위 글자색
  updateBg: '#ede9fe',     // '수정' 버튼 배경색
  updateText: '#5b21b6',   // '수정' 버튼 글자색
  updateBorder: '#c4b5fd', // '수정' 버튼 테두리색
  delBg: '#f3e8ff',        // '삭제' 버튼 배경색
  delText: '#6b21a8',      // '삭제' 버튼 글자색
  delBorder: '#d8b4fe',    // '삭제' 버튼 테두리색
};

function Noodle() {
  // ------------------------------------------
  // 3. 상태(state) 선언
  // ------------------------------------------
  const [data, setData] = useState([]); // MySQL noodle 테이블에서 받아온 전체 라면 배열
  const [errorMsg, setErrorMsg] = useState(''); // 조회 실패 시 화면에 띄울 안내 문구
  const [currentPage, setCurrentPage] = useState(1); // 현재 보고 있는 페이지 번호 (1부터 시작)
  const itemPerPage = 5; // 한 페이지에 보여줄 행(row) 개수

  // 타이핑 중 목록이 덜컥 바뀌지 않도록 입력값과 확정 검색어를 분리
  const [inputKeyword, setInputKeyword] = useState('');
  const [keyword, setKeyword] = useState('');

  const navigate = useNavigate();

  // 전역 Context에서 noodleCount와 setNoodleCount를 꺼냄
  // (※ <AlterProvider>로 감싸진 트리 안에서만 정상 동작)
  const { noodleCount, setNoodleCount } = useContext(AlterContext) || {};

  // ------------------------------------------
  // 4. 검색 필터링 (파생 데이터)
  // ------------------------------------------
  const normalizedKeyword = keyword.trim().toLowerCase();
  const filterData = data.filter((item) => {
    if (!normalizedKeyword) return true;
    // 라면명 외에 생산회사·종류까지 함께 검색되도록 확장
    const targets = [item.num, item.name, item.company, item.kind];
    return targets.some((val) => String(val ?? '').toLowerCase().includes(normalizedKeyword));
  });

  // [검색 확정]
  const handleSearch = () => {
    setKeyword(inputKeyword);
    setCurrentPage(1);
  };

  // [검색 초기화]
  const handleReset = () => {
    setInputKeyword('');
    setKeyword('');
    setCurrentPage(1);
  };

  // [키보드 이벤트] Enter 입력 시 검색 실행 (한글 조합 중 중복 실행 방지)
  const handleKeyDown = (e) => {
    if (e.nativeEvent?.isComposing) return;
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // [목록 조회 - R] 백엔드 GET /noodle 호출 후 data 및 전역 noodleCount 갱신
  const loadData = () => {
    setErrorMsg('');
    axios
      .get('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/noodle')
      .then((res) => {
        console.log('GET /noodle 응답:', res.data);

        let list = [];
        if (Array.isArray(res.data)) {
          list = res.data;
        } else if (Array.isArray(res.data?.data)) {
          list = res.data.data;
        }
        setData(list);
        setNoodleCount?.(list.length); // DB 실제 개수와 헤더/전역 배지 숫자를 일치시킴

        // 삭제 후 전체 개수가 줄어들어 currentPage가 마지막 페이지를 넘겼을 때 보정
        const nextTotalPage = Math.ceil(list.length / itemPerPage);
        if (nextTotalPage > 0 && currentPage > nextTotalPage) {
          setCurrentPage(nextTotalPage);
        }
      })
      .catch((err) => {
        console.error('목록 조회 실패:', err);
        setErrorMsg('라면 목록을 불러오지 못했습니다. 백엔드 서버(9070)와 DB 연결을 확인해주세요.');
        setData([]);
      });
  };

  // [마운트 시 1회 실행]
  useEffect(() => {
    loadData();
  }, []);

  // [라면 삭제 - D] 확인창 후 DELETE 요청 -> 성공 시 목록 및 noodleCount 재조회(자동갱신)
  const deleteData = (num) => {
    if (window.confirm('정말 삭제 하시겠습니까?')) {
      axios
        .delete(`https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/noodle/${num}`)
        .then(() => {
          alert('데이터가 성공적으로 삭제되었습니다.');
          loadData();
        })
        .catch((err) => {
          console.error('삭제 실패:', err);
          alert(err.response?.data?.error || '삭제 중 오류가 발생했습니다.');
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
        <h2>4. Noodle DB 입력(C), 출력(R), 수정(U), 삭제(D)</h2>
        <p>MySQL DB에 있는 자료를 출력(SELECT)하고, 자료입력(INSERT), 삭제(DELETE), 수정(UPDATE) 실습하기 - C,R,U,D</p>
        <p>현재 등록된 라면 수(Context): <strong>{noodleCount ?? data.length}</strong></p>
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
          <caption>NOODLE DB입력/출력/삭제/수정</caption>
          <thead>
            <tr>
              <th>번호</th>
              <th>라면이름</th>
              <th>생산회사</th>
              <th>종류</th>
              <th>가격</th>
              <th>유통기한</th>
              <th>생산일자</th>
              <th>편집</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length === 0 ? (
              <tr>
                <td colSpan="8">
                  {keyword ? `'${keyword}' 검색 결과가 없습니다.` : '등록된 라면 데이터가 없습니다.'}
                </td>
              </tr>
            ) : (
              currentItems.map((item) => (
                <tr key={item.num}>
                  <td>{item.num}</td>
                  <td>{item.name}</td>
                  <td>{item.company}</td>
                  <td>{item.kind}</td>
                  <td>{Number(item.price ?? 0).toLocaleString()}</td>
                  <td>{String(item.e_date ?? '').slice(0, 10)}</td>
                  <td>{String(item.reg_date ?? '').slice(0, 10)}</td>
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
                      onClick={() => navigate(`/noodle/${item.num}`)}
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
                      onClick={() => deleteData(item.num)}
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

        {/* 신규 라면 등록 페이지(/noodlecreate)로 이동 */}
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
            onClick={() => navigate('/noodlecreate')}
          >
            라면등록
          </button>
        </div>

        {/* 검색 영역: 입력창(Enter 지원) + 검색 버튼 + 초기화 버튼 */}
        <div className="search_box" style={{ marginTop: '12px' }}>
          <input
            type="search"
            placeholder="라면명, 회사, 종류 검색"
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

export default Noodle;
