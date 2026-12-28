import './App.css';
import { BrowserRouter, Routes, Route, Link } from 'react-router';
import React from 'react';
import Main from './components/Main';
import Goods from './components/Goods';
import BookStore from './components/BookStore';
import BookStoreCreate from './components/BookStoreCreate';
import Fruits from './components/Fruits';
import FruitsCreate from './components/FruitsCreate';
import Noodle from './components/Noodle';
import NoodleCreate from './components/NoodleCreate';
import GoodsCreate from './components/GoodsCreate';
import GoodsUpdate from './components/GoodsUpdate';
import Join from './components/Join';
import Login from './components/Login';
import Question from './components/Question';
import { AlterContext, AlterProvider } from './components/AlterContext';

function AppContent() {
  const { goodsCount = 0, fruitsCount = 0, booksCount = 0, noodleCount=0 , usersCount, questionCount } = React.useContext(AlterContext) || {};

  const badgeStyle = {
    display: 'inline-block',
    marginLeft: 6,
    background: '#ff0000',
    color: '#ffffff',
    borderRadius: '50%',
    width: '22px',
    height: '22px',
    fontSize: '14px',
    textAlign: 'center',
    lineHeight: '22px',
    fontWeight: 'bold',
  };

  return (
    <>
      <BrowserRouter>
        <header>
          <h1>Frontend(React) + Backend(MySQL) Setting , DB데이터 입력(C)/수정(U)/출력(R)/삭제(D)</h1>
          <nav>
            <ul>
              <li>
                <Link to='/'>Main</Link>
              </li>
              <li>
                <Link to='/goods'>
                  Goods{goodsCount > 0 && <span style={badgeStyle}>{goodsCount}</span>}
                </Link>
              </li>
              <li>
                <Link to='/book_store'>
                  BookStore{booksCount > 0 && <span style={badgeStyle}>{booksCount}</span>}
                </Link>
              </li>
              <li>
                <Link to='/fruits'>
                  Fruits{fruitsCount > 0 && <span style={badgeStyle}>{fruitsCount}</span>}
                </Link>
              </li>
              <li>
                <Link to='/noodle'>
                  Noodle{noodleCount > 0 && <span style={badgeStyle}>{noodleCount}</span>}
                </Link>
              </li>
              <li>
                <Link to='/login'>LOGIN</Link>
              </li>
              <li>
                <Link to='/register'>JOIN{usersCount > 0 && <span style={badgeStyle}>{usersCount}</span>}</Link>
              </li>
              <li>
                <Link to='/question'>QUESTION{questionCount > 0 && <span style={badgeStyle}>{questionCount}</span>}</Link>
              </li>
            </ul>
          </nav>
        </header>
        <main>
          <Routes>
            <Route path='/' element={<Main />} />
            <Route path='/register' element={<Join />} />
            <Route path='/login' element={<Login />} />
            <Route path='/question' element={<Question />} />
            <Route path='/goods' element={<Goods />} />
            <Route path='/goodscreate' element={<GoodsCreate />} />
            <Route path='/goods/:g_code' element={<GoodsUpdate />} />
            <Route path='/book_store' element={<BookStore />} />
            <Route path='/bookstorecreate' element={<BookStoreCreate />} />
            <Route path='/fruits' element={<Fruits />} />
            <Route path='/fruitscreate' element={<FruitsCreate />} />
            <Route path='/noodle' element={<Noodle />} />
            <Route path='/noodlecreate' element={<NoodleCreate />} />
          </Routes>
        </main>
        <footer>
          <address>Copyright&copy; 2026 React Frontend_Backend + MySQL allright reserved.</address>
        </footer>
      </BrowserRouter>
    </>
  );
}

function App() {
  return (
    <AlterProvider>
      <AppContent />
    </AlterProvider>
  );
}

export default App;
