import React, { useState } from 'react';
import {useNavigate, Link} from 'react-router';

function Main() {
  const username = localStorage.getItem('username');
  console.log(username); //null

  const navigate = useNavigate();

  //로그아웃 클릭시 실행되는 함수
  const handleLogout = () =>{
    localStorage.removeItem('token');//기존 로그인 데이터 삭제
    localStorage.removeItem('username');//사용자 아이디 데이터 삭제
    navigate('/'); //로그인 페이지로 이동하기
  }
  return (
    <main>
      <p>
        {/* 삼항조건 연산자로 username값이 존재 하면 000님 환영합니다. 라고 나오고 */}
        {username?(
          <>
            <strong>{username}</strong>님, 환영합니다. &nbsp;
            <button type="button" onClick={handleLogout} className="btn logout_btn">
              로그아웃
            </button>
          </>
          // 그렇지 않으면 아래 '로그인'으로 나오게
        ):(<Link to='/login' className="btn btn-outline">로그인</Link>)}
      </p>
      <br />
      

      <h2>첫페이지 - Main콤포넌트</h2>
      <p>MYSQL DB에 있는 TABLE자료들을 React에서 불러와 '입력/출력/수정/삭제' 기능을 실습하기</p>
      <dl>
        <dt>기능 추가사항</dt>
        <dd>1. create메뉴 : 새로운 페이지로 이동하여 자료 입력할 수 있도록 합니다.</dd>
        <dd>2. update메뉴 : 수정 페이지로 이동하여 자료 수정할 수 있도록 합니다.</dd>
        <dd>3. delete메뉴 : 해당 id값에 일치하는 자료 삭제 요청을 하여 삭제 할 수 있도록 합니다.(axios.delete)</dd>
        <dd>4. 삭제 후 목록을 다시 불러옵니다.(자동갱신)</dd>
        <dd>5. 테이블 하단에 페이지네이션 추가하여 '이전', '다음', '번호' 클릭시 해당 페이지가 출력되도록 합니다.</dd>
        <dd>6. 검색폼을 하단에 추가하여 '검색어'입력 시 해당 자료가 출력이 되도록 합니다.(글입력시, 또는 검색 버튼 클릭시 실행되어야 함)</dd>
        <dd>7. 데이터베이스(DB)에서 자료가 변경되면 자동으로 인식하여 메뉴 목록 옆에 '숫자 뱃지'가 자동으로 카운트 되도록 합니다.</dd>
      </dl>
      <h3>페이지네이션(pagenation)</h3>
      <p>페이지네이션은 웹이나 앱에서 많은양의 데이터를 페이지 단위로나눠서 보여주는 방식으로 사용자가 콘텐츠를 쉽게 탐색하고 관리할수있도록 돕는 ui디자인기법입니다. 데이터가 많을경우 한번에 모든 뎅티ㅓ를 보여주지않고
        페이지별로 나누어 보여줌으로써 사용자 경험을 향상시키고 서버의 부담을 줄이룻 있습니다.
      </p>

      <h4>페이지네이션의 주용기능</h4>
      <ul>
        <li>데이터 분할 : 많은 양의 데이터를 여러 페이지로 나누어 보여줍니다.</li>
        <li>페이지 이동 : 페이지 번호 링크를 통해 사용자가 원하는 페이지를 보여줄수 있습니다.</li>
        <li>현재페이지표시 : 현재사용자가 보고있는 페이지를 강조표시 하여 사용자가 현재 위치를 쉽게 파악할수있습니다.</li>
        <li>페이지간 이동 : 이전페이지, 다음페이지 등으로 이동할수 있는 링크 기능을 제공합니다.</li>
        <li>페이지당 게시물 개수 조정 : 사용자가 원하는 페이지당 항목수를 선택할 수있도록 옵션을 제공할수있습니다.</li>
        <li>페이지네이션은 사용자의 경험향상,서버부담감소,ui디자인의 단순화 등 장점이있습니다.</li>
      </ul>

      <h3>리액트 컨텍스트(Context)</h3>
      <p>리액트 컨텍스트(React Context)는 props로 일일이 넘겨주지 않고, 필요한 곳에서 바로 꺼낼 수 있게 해주는 리액트 내장 상태 공유 기능입니다.</p>
      <p>보통 상위 컴포넌트에서 깊은 하위 컴포넌트로 데이터를 전달할 때 중간 컴포넌트들을 계속 거쳐야 하는 Props Drilling(프롭스 드릴링) 문제를 해결할 때 사용합니다.</p>
      <p>주로 로그인 사용자 정보, 테마(다크/라이트 모드), 언어 설정처럼 앱 전반에서 자주 참조하는 전역 상태를 관리할 때 유용합니다.</p>
      <dl>
        <dt>핵심 구성요소 3가지</dt>
        <dd>1. createContext() : 공유할 데이터 공간(컨텍스트)을 생성합니다.</dd>
        <dd>2. Provider : 하위 컴포넌트들에게 어떤 값을 공유할지(value) 감싸서 내려줍니다.</dd>
        <dd>3. useContext() : 하위 컴포넌트에서 해당 컨텍스트의 값을 꺼내옵니다.</dd>
      </dl>
      {/* <p><code><ThemeContext.Provider value={theme}>...</ThemeContext.Provider>처럼 감싸서 사용하고, 값이 바뀔 때마다 구독 중인 하위 컴포넌트가 다시 렌더링되므로 자주 변하는 상태는 분리하거나 상태 관리 라이브러리와 함께 쓰는 편이 좋습니다.</p> */}

      <h3>실습 - 페이지 로딩시 각 메뉴 앞에 '숫자뱃지' 나오게하기 </h3>
      <dl>
        <dt>구현순서</dt>
        <dd>1. App.js 콤포넌트 문서가 있는 위치에 'AlterContext.js' 콤포넌트 문서를 제작 => createContext();</dd>
        <dd>2. SQL 쿼리문으로 배엔드에서 자료를 조회하여 각 결과값을 상태변수에 저장</dd>
        <dd>3. App.js콤포넌트에 'AlterContext.js'에서 저장된 변수값을 useContext로 가져옴(부모로부터 전달받음)</dd>
        <dd>4. 내비게이션 메뉴 목록에 각 메뉴 별로 옆에 '숫자뱃지' 상태변수를 넣어서 표시해둡니다.</dd>
      </dl>
    </main>
  )
}

export default Main