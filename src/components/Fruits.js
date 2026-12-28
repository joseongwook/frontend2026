// ==========================================
// Fruits.jsx (과일 CRUD 목록 + 검색 + 페이지네이션 + Context 카운트 동기화)
// - GET /fruits로 목록을 불러오고, DELETE /fruits/:num으로 삭제한 뒤
//   AlterContext의 fruitsCount를 최신 개수로 맞춥니다.
// ==========================================

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router';
import { AlterContext } from './AlterContext'; // 경로는 실제 파일 위치에 맞게 조정

// ==========================================
// 디자인 토큰(THEME) 정의 (Goods / BookStore와 동일)
// ==========================================
const THEME = {
  primary: '#7c3aed',      // 활성 페이지 버튼 / '과일 등록' 버튼 배경색
  primaryText: '#ffffff',  // primary 배경 위 글자색
  updateBg: '#ede9fe',     // '수정' 버튼 배경색
  updateText: '#5b21b6',   // '수정' 버튼 글자색
  updateBorder: '#c4b5fd', // '수정' 버튼 테두리색
  delBg: '#f3e8ff',        // '삭제' 버튼 배경색
  delText: '#6b21a8',      // '삭제' 버튼 글자색
  delBorder: '#d8b4fe',    // '삭제' 버튼 테두리색
};

function Fruits() {
  // DB(fruits 테이블)에서 받아온 전체 과일 목록 배열
  const [data, setData] = useState([]);

  // 조회 실패 시 화면에 띄울 안내 문구
  const [errorMsg, setErrorMsg] = useState('');

  // 현재 보고 있는 페이지 번호 (1부터 시작)
  const [currentPage, setCurrentPage] = useState(1);

  // 한 페이지에 보여줄 과일 행 개수
  const itemPerPage = 5;

  // inputKeyword: 타이핑 중인 실시간 검색어 / keyword: 검색 확정된 필터 검색어
  const [inputKeyword, setInputKeyword] = useState('');
  const [keyword, setKeyword] = useState('');

  const navigate = useNavigate();

  // 전역 Context에서 fruitsCount와 setFruitsCount를 꺼냄
  // (※ <AlterProvider>로 감싸진 트리 안에서만 정상 동작)
  const { fruitsCount, setFruitsCount } = useContext(AlterContext) || {};

  // [조회 함수] 백엔드 GET /fruits 호출 후 data 및 전역 fruitsCount 동기화
  const loadData = () => {
    setErrorMsg('');
    axios
      .get('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/fruits')
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : [];
        setData(list);
        setFruitsCount?.(list.length); // DB 실제 개수와 헤더/전역 배지 숫자를 일치시킴

        // 삭제 등으로 총 페이지가 줄어들면 현재 페이지 보정
        const nextTotalPage = Math.ceil(list.length / itemPerPage);
        if (nextTotalPage > 0 && currentPage > nextTotalPage) {
          setCurrentPage(nextTotalPage);
        }
      })
      .catch((err) => {
        console.error('목록 조회 실패:', err);
        setErrorMsg('과일 목록을 불러오지 못했습니다. 백엔드 서버(9070)와 DB 연결을 확인해주세요.');
        setData([]);
      });
  };

  // 마운트 시 1회 목록 조회
  useEffect(() => {
    loadData();
  }, []);

  // [삭제 함수] num 기준으로 DELETE 요청 -> 성공 시 목록 및 fruitsCount 자동갱신
  const deleteData = (num) => {
    if (window.confirm('정말 삭제 하시겠습니까?')) {
      axios
        .delete(`https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/fruits/${num}`)
        .then(() => {
          alert('데이터가 성공적으로 삭제되었습니다.');
          loadData(); // 삭제 후 목록 재조회 + setFruitsCount 갱신
        })
        .catch((err) => {
          console.error('삭제 실패:', err);
          alert(err.response?.data?.error || '삭제 중 오류가 발생했습니다.');
        });
    }
  };

  // [검색 확정] 입력창 값을 keyword로 반영하고 1페이지로 이동
  const handleSearch = () => {
    setKeyword(inputKeyword);
    setCurrentPage(1);
  };

  // [검색 초기화] 입력창·확정 검색어 초기화 및 1페이지 복귀
  const handleReset = () => {
    setInputKeyword('');
    setKeyword('');
    setCurrentPage(1);
  };

  // Enter 키 입력 시 검색 (한글 조합 중 중복 실행 방지)
  const handleKeyDown = (e) => {
    if (e.nativeEvent?.isComposing) return;
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // [검색 필터링] 번호, 과일명, 색상, 생산지 기준 대/소문자 구분 없이 필터링
  const normalizedKeyword = keyword.trim().toLowerCase();
  const filterData = data.filter((item) => {
    if (!normalizedKeyword) return true;
    const targets = [item.num, item.name, item.color, item.country];
    return targets.some((val) => String(val ?? '').toLowerCase().includes(normalizedKeyword));
  });

  // -------------------------------------------------------
  // 페이지네이션 계산 (검색된 filterData 기준)
  // -------------------------------------------------------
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
        <h2>3. Fruits DB 입력(C), 출력(R), 수정(U), 삭제(D)</h2>
        <p>MySQL DB에 있는 자료를 출력(SELECT)하고, 자료입력(INSERT), 삭제(DELETE), 수정(UPDATE) 실습하기 - C,R,U,D</p>
        <p>현재 등록된 과일 수(Context): <strong>{fruitsCount ?? data.length}</strong></p>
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
          <caption>FRUITS DB입력/출력/삭제/수정</caption>
          <thead>
            <tr>
              <th>번호</th>
              <th>과일이름</th>
              <th>가격</th>
              <th>색상</th>
              <th>생산지</th>
              <th>수확일</th>
              <th>편집</th>
            </tr>
          </thead>

          <tbody>
            {currentItems.length === 0 ? (
              <tr>
                <td colSpan="7">
                  {keyword ? `'${keyword}' 검색 결과가 없습니다.` : '등록된 과일 데이터가 없습니다.'}
                </td>
              </tr>
            ) : (
              currentItems.map((item) => (
                <tr key={item.num}>
                  <td>{item.num}</td>
                  <td>{item.name}</td>
                  <td>{Number(item.price ?? 0).toLocaleString()}</td>
                  <td>{item.color}</td>
                  <td>{item.country}</td>
                  <td>{item.reg_date}</td>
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
                      onClick={() => navigate(`/fruits/${item.num}`)}
                    >
                      수정
                    </button>
                    &nbsp;&nbsp;
                    {/* 화살표 함수로 감싸야 렌더링 즉시 실행되지 않음 */}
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

        {/* 신규 과일 등록 페이지(/fruits/create)로 이동 */}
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
            onClick={() => navigate(`/fruitscreate`)}
          >
            과일 등록
          </button>
        </div>

        {/* 검색 영역: 입력창(Enter 지원) + 검색 버튼 + 초기화 버튼 */}
        <div className="search_box" style={{ marginTop: '12px' }}>
          <input
            type="search"
            placeholder="과일명, 색상, 생산지 검색"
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

export default Fruits;
