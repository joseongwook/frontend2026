import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router';
import { AlterContext } from './AlterContext'; // 실제 경로에 맞게 조정

function GoodsCreate() {
  const [form, setForm] = useState({
    g_code: '',
    g_name: '',
    g_cost: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { setGoodsCount } = useContext(AlterContext) || {};

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      await axios.post('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/goods', {
        ...form,
        g_cost: Number(form.g_cost),
      });

      try {
        const res = await axios.get('https://port-0-backend-my6qu87ic7338337.sel3.cloudtype.app/goods');
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : [];
        setGoodsCount?.(list.length);
      } catch {
        setGoodsCount?.((prev) => prev + 1);
      }

      alert('상품등록이 완료되었습니다.');
      navigate('/goods');
    } catch (err) {
      console.error('상품 등록 실패:', err);
      alert(err.response?.data?.error || '상품 등록이 실패하였습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section>
        <h2>Goods DB입력을 위한 페이지</h2>
        <form name="상품등록" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="g_code">상품코드 : </label>
            <input
              id="g_code"
              type="text"
              name="g_code"
              value={form.g_code}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="g_name">상품명 : </label>
            <input
              id="g_name"
              type="text"
              name="g_name"
              value={form.g_name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="g_cost">상품가격 : </label>
            <input
              id="g_cost"
              type="number"
              name="g_cost"
              min="0"
              value={form.g_cost}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? '등록 중...' : '신규 상품 등록하기'}
          </button>
        </form>
      </section>
    </>
  );
}

export default GoodsCreate;
