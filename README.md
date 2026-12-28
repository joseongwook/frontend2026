# 제품 요구사항 정의서 (PRD) - front_back 프로젝트

## 1. 문서 개요
- **프로젝트명**: React + Express + MySQL CRUD 및 인증 통합 웹 애플리케이션 (`front_back`)
- **목적**: React 프론트엔드와 Express(Node.js) 백엔드, MySQL(`green` DB)을 연동하여 데이터 생성(C)·조회(R)·수정(U)·삭제(D), 검색, 페이지네이션, 전역 상태 동기화(Context API), 사용자 인증(회원가입/로그인)을 구현한 실습 및 관리용 웹 애플리케이션 제공
- **기술 스택**:
  - **Frontend**: React, `react-router`, `axios`, Context API (`AlterContext`)
  - **Backend**: Node.js, Express (Port `9070`), `cors`, `mysql`, `bcrypt`, `jsonwebtoken`
  - **Database**: MySQL (`green` 데이터베이스)

---

## 2. 제품 목표 및 핵심 가치
1. **일관된 CRUD 사용자 경험**: 상품, 서점, 과일, 라면 등 4개 도메인에 대해 직관적인 목록 조회, 검색, 페이지네이션, 등록, 수정, 삭제 흐름을 제공합니다.
2. **실시간 데이터 동기화**: `AlterContext`를 통해 헤더 네비게이션 메뉴 옆에 각 테이블의 최신 레코드 수(숫자 배지)를 실시간으로 반영합니다.
3. **안전한 사용자 인증**: `bcrypt` 비밀번호 해싱과 `JWT`(만료시간 1시간) 기반 로그인을 통해 기본적인 인증 체계를 제공합니다.

---

## 3. 시스템 아키텍처 및 데이터 모델

### 3.1 아키텍처 구성
- **Client (React)**: `AlterProvider`로 앱 전체를 감싸 전역 카운트 상태를 관리하며, `axios`로 `http://localhost:9070` 백엔드와 통신합니다.
- **Server (Express)**: RESTful API 엔드포인트를 제공하고, MySQL 커넥션을 통해 쿼리를 수행합니다.

### 3.2 주요 DB 테이블 (`green` DB)
| 테이블명 | 주요 컬럼 | 설명 |
| :--- | :--- | :--- |
| `goods` | `g_code` (PK), `g_name`, `g_cost` | 상품 정보 |
| `book_store` | `code` (PK), `name`, `area1`, `area2`, `area3`, `book_cnt`, `owner_nm`, `tel_num` | 서점 및 도서 보유 정보 |
| `fruits` | `num` (PK), `name`, `price`, `color`, `country`, `reg_date` | 과일 정보 |
| `noodle` | `num` (PK), `name`, `company`, `kind`, `price`, `e_date`, `reg_date` | 라면 정보 |
| `users` | `id` (AI, PK), `username` (UNIQUE), `password`, `datetime` | 회원 계정 정보 |
| `question` | `id` (PK), `name`, `phone`, `email`, `content`, `date` | 고객 문의사항 |

---

## 4. 기능 요구사항 (Functional Requirements)

### 4.1 공통 및 네비게이션
- **실시간 메뉴 배지 (`AlterContext.js`, `App.js`)**:
  - 앱 초기 마운트 시 6개 영역(`goods`, `book_store`, `fruits`, `noodle`, `users`, `question`)의 개수를 병렬 조회(`Promise.allSettled`)합니다.
  - 각 메뉴명 옆에 개수가 1 이상일 때 빨간색 원형 배지를 표시하며, 등록/삭제/가입/문의 시 즉시 갱신합니다.
- **메인 화면 (`Main.js`)**:
  - `localStorage`의 `token`, `username` 존재 여부에 따라 환영 문구 및 로그아웃 버튼 또는 로그인 링크를 표시합니다.
  - 로그아웃 시 `localStorage`에서 인증 정보를 제거하고 `/`로 이동합니다.

### 4.2 회원 및 인증
- **회원가입 (`Join.jsx`, `POST /register`)**:
  - 입력 항목: 아이디(`username`), 비밀번호(`password`), 비밀번호 확인(`confirmPassword`).
  - 유효성 검사: 아이디 공백 불가(100자 이하), 비밀번호 4자 이상(UTF-8 72바이트 이하), 비밀번호 확인 일치 여부.
  - 백엔드에서 `bcrypt.hash(password, 10)`으로 암호화하여 저장하며, 중복 아이디 시 `400` 에러를 반환합니다.
- **로그인 (`Login.jsx`, `POST /login`)**:
  - 입력 항목: 아이디(`username`), 비밀번호(`password`).
  - `bcrypt.compare`로 비밀번호를 검증하고, 일치 시 1시간 만료 `JWT`를 발급합니다.
  - 프론트엔드는 `token`과 `username`을 `localStorage`에 저장한 뒤 메인 페이지로 이동합니다.

### 4.3 도메인별 CRUD 관리
| 도메인 | 경로 (Route) | 페이지당 행 수 | 검색 기준 | 주요 기능 |
| :--- | :--- | :---: | :--- | :--- |
| **상품 (`Goods`)** | `/goods`, `/goodscreate`, `/goods/:g_code` | 5건 | `g_name` (부분 일치) | 목록 조회, 검색/초기화, 등록(중복 코드 409 처리), 수정, 삭제 |
| **서점 (`BookStore`)** | `/book_store`, `/bookstorecreate` | 7건 | 검색어 필터링 | 목록 조회, 검색/초기화, 등록(`book_cnt=0` 허용), 삭제 |
| **과일 (`Fruits`)** | `/fruits`, `/fruitscreate` | 5건 | 검색어 필터링 | `num DESC` 정렬 조회, 검색/초기화, 등록, 삭제 |
| **라면 (`Noodle`)** | `/noodle`, `/noodlecreate` | 5건 | `num`, `name`, `company`, `kind` 다중 검색 | `num DESC` 정렬 조회, 다중 필드 검색, 등록, 삭제 |

- **삭제 공통 동작**: `window.confirm` 확인 후 `DELETE` 요청을 보내고, 성공 시 목록과 전역 배지 카운트를 자동 갱신합니다. 삭제 후 현재 페이지에 데이터가 없으면 이전 페이지로 보정합니다.

### 4.4 문의사항 (`Question.js`, `QuestionList.js`)
- **문의 등록 (`POST /api/question`)**:
  - 입력 항목: 이름(`name`), 연락처(`phone`), 이메일(`email`), 문의 내용(`content`), 개인정보 처리방침 동의(`agree`).
  - 동의 체크 필수 및 중복 제출 방지(`submitting` 플래그)를 적용합니다.
  - 등록 성공 시 `questionCount`를 갱신하고 `refreshKey`를 증가시켜 `QuestionList`를 자동 재조회합니다.

---

## 5. 비기능 요구사항 (Non-Functional Requirements)
- **보안**: 비밀번호는 평문 저장을 금지하고 `bcrypt` 해시로만 저장하며, `/users/count` 등 조회 API에서 비밀번호 해시가 노출되지 않도록 합니다.
- **에러 처리**: 필수 입력값 누락(`400`), 데이터 미존재(`404`), 중복 키(`409`), DB 오류(`500`)에 대해 명확한 HTTP 상태 코드와 JSON 에러 메시지를 반환합니다.
- **사용성**: 한글 입력 조합(`isComposing`) 중 Enter 키로 검색이 중복 실행되는 현상을 방지합니다.

---

## 6. 향후 개선 과제 (Future Work)
- **미구현 UI 연결**: 백엔드에 이미 구현된 `PUT /book_store/:code`, `PUT /fruits/:num`, `PUT /noodle/:num`에 대응하는 프론트엔드 수정 페이지 연결.
- **계정 찾기 기능**: `Login.jsx`에 링크만 존재하는 아이디 찾기(`/id_search`), 비밀번호 찾기(`/pw_search`) 기능 구현.
- **보안 강화**: `JWT_SECRET` 및 DB 접속 정보의 환경변수(`.env`) 분리 관리.
