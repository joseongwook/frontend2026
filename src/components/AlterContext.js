// ==========================================
// AlterContext.jsx (전역 상태 Context: 상품/과일/서점/라면/회원/문의 개수 공유)
// - 헤더 배지나 각 CRUD/회원가입/문의 페이지에서 useContext(AlterContext)로
//   카운트 상태와 재조회(refresh) 함수를 함께 꺼내 쓰기 위한 Context입니다.
// ==========================================

import React, { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios'; // 백엔드(9070 포트)와 HTTP 통신하는 라이브러리

// Provider 밖에서 써도 자동완성/타입 힌트가 나오도록 null 기본값 지정
export const AlterContext = createContext(null);

// Express + MySQL 백엔드 기본 주소
const BASE_URL = 'https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app';

// 목록 API 응답(배열 또는 { data: 배열 })에서 개수 추출
const extractCount = (payload) => {
  if (Array.isArray(payload)) return payload.length;
  if (Array.isArray(payload?.data)) return payload.data.length;
  return 0;
};

// /users/count 응답({ count: 3 } 또는 { data: { count: 3 } })에서 숫자 추출
const extractUsersCount = (payload) => {
  if (typeof payload?.count === 'number') return payload.count;
  if (typeof payload?.data?.count === 'number') return payload.data.count;
  return extractCount(payload);
};

export function AlterProvider({ children }) {
  // 6개 영역의 전역 개수 상태 (초기값 0)
  const [goodsCount, setGoodsCount] = useState(0);         // goods 테이블 총 개수
  const [fruitsCount, setFruitsCount] = useState(0);       // fruits 테이블 총 개수
  const [booksCount, setBooksCount] = useState(0);         // book_store 테이블 총 개수
  const [noodleCount, setNoodleCount] = useState(0);       // noodle 테이블 총 개수
  const [usersCount, setUsersCount] = useState(0);         // users 테이블 총 가입자 수
  const [questionCount, setQuestionCount] = useState(0);   // question 테이블 총 문의 수

  // 공통 재조회 헬퍼: 엔드포인트와 setter를 받아 DB 기준 최신 개수로 동기화
  // - keepPreviousOnError: true면 일시 오류 시 기존 숫자를 유지해 0으로 튀는 현상 방지
  const fetchCount = useCallback(
    async (endpoint, setter, keepPreviousOnError = true, parser = extractCount) => {
      try {
        const res = await axios.get(`${BASE_URL}${endpoint}`);
        setter(parser(res.data));
      } catch {
        if (!keepPreviousOnError) {
          setter(0);
        }
      }
    },
    []
  );

  // 각 모듈별 재조회 함수 (등록/삭제/가입/문의 직후 컴포넌트에서 호출 가능)
  const refreshGoodsCount = useCallback(
    (keepPreviousOnError = true) => fetchCount('/goods', setGoodsCount, keepPreviousOnError),
    [fetchCount]
  );

  const refreshFruitsCount = useCallback(
    (keepPreviousOnError = true) => fetchCount('/fruits', setFruitsCount, keepPreviousOnError),
    [fetchCount]
  );

  const refreshBooksCount = useCallback(
    (keepPreviousOnError = true) => fetchCount('/book_store', setBooksCount, keepPreviousOnError),
    [fetchCount]
  );

  const refreshNoodleCount = useCallback(
    (keepPreviousOnError = true) => fetchCount('/noodle', setNoodleCount, keepPreviousOnError),
    [fetchCount]
  );

  const refreshUsersCount = useCallback(
    (keepPreviousOnError = true) =>
      fetchCount('/users/count', setUsersCount, keepPreviousOnError, extractUsersCount),
    [fetchCount]
  );

  const refreshQuestionCount = useCallback(
    (keepPreviousOnError = true) =>
      fetchCount('/api/question', setQuestionCount, keepPreviousOnError),
    [fetchCount]
  );

  // 6개 카운트를 한 번에 병렬 조회 (일부 실패해도 나머지는 정상 반영)
  const refreshAllCounts = useCallback(
    async (keepPreviousOnError = true) => {
      await Promise.allSettled([
        refreshGoodsCount(keepPreviousOnError),
        refreshFruitsCount(keepPreviousOnError),
        refreshBooksCount(keepPreviousOnError),
        refreshNoodleCount(keepPreviousOnError),
        refreshUsersCount(keepPreviousOnError),
        refreshQuestionCount(keepPreviousOnError),
      ]);
    },
    [
      refreshGoodsCount,
      refreshFruitsCount,
      refreshBooksCount,
      refreshNoodleCount,
      refreshUsersCount,
      refreshQuestionCount,
    ]
  );

  // Provider가 처음 마운트될 때 1회 초기 동기화 (실패 시 0으로 시작)
  useEffect(() => {
    refreshAllCounts(false);
  }, [refreshAllCounts]);

  return (
    <AlterContext.Provider
      value={{
        goodsCount,
        setGoodsCount,
        refreshGoodsCount,
        fruitsCount,
        setFruitsCount,
        refreshFruitsCount,
        booksCount,
        setBooksCount,
        refreshBooksCount,
        noodleCount,
        setNoodleCount,
        refreshNoodleCount,
        usersCount,
        setUsersCount,
        refreshUsersCount,
        questionCount,
        setQuestionCount,
        refreshQuestionCount,
        refreshAllCounts,
      }}
    >
      {children}
    </AlterContext.Provider>
  );
}

export default AlterContext;
