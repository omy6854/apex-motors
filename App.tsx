import { useEffect, useState } from 'react'
import './index.css'

type Quote = { c: number; d: number; dp: number }
type Stock = { symbol: string; name: string; quote?: Quote }

const CARS = [
  { id: 'gt3', name: '911 GT3', maker: 'Porsche', hp: 510, zero: 3.4, top: 318, engine: '4.0L 자연흡기 수평대향 6기통', line: '9,000rpm까지 비명을 지르는 서킷용 심장' },
  { id: '296', name: '296 GTB', maker: 'Ferrari', hp: 830, zero: 2.9, top: 330, engine: '3.0L V6 트윈터보 + 플러그인 하이브리드', line: '작은 V6에 전기 모터를 얹은 미드십' },
  { id: 'hur', name: 'Huracán Tecnica', maker: 'Lamborghini', hp: 640, zero: 3.2, top: 325, engine: '5.2L 자연흡기 V10', line: '리어 휠 드라이브로 다듬은 V10' },
]

const WATCH: Stock[] = [
  { symbol: 'RACE', name: 'Ferrari N.V.' },
  { symbol: 'TSLA', name: 'Tesla' },
]

const bar = (v: number, max: number) => ({ width: `${Math.round((v / max) * 100)}%` })

export default function App() {
  const [car, setCar] = useState(CARS[0])
  const [stocks, setStocks] = useState<Stock[]>(WATCH)
  const [status, setStatus] = useState<'loading' | 'ok' | 'nokey' | 'error'>('loading')

  useEffect(() => {
    const key = import.meta.env.VITE_FINNHUB_API_KEY as string | undefined
    if (!key) {
      setStatus('nokey')
      return
    }
    let cancelled = false
    Promise.all(
      WATCH.map(async (s) => {
        const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${s.symbol}&token=${key}`)
        if (!res.ok) throw new Error(String(res.status))
        return { ...s, quote: (await res.json()) as Quote }
      }),
    )
      .then((r) => {
        if (!cancelled) {
          setStocks(r)
          setStatus('ok')
        }
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <header className="hero">
        <p className="tag">APEX MOTORS · 스포츠카 전문 매장</p>
        <h1>
          <span>가장 빠른 길은</span>
          <span className="out">직선이 아니다</span>
        </h1>
        <p className="sub">서킷에서 검증된 스포츠카만 골라 소개합니다. 시승은 예약 없이 방문해도 됩니다.</p>
        <a className="btn" href="#cars">모델 보기</a>
        <div className="stripe" />
      </header>

      <main>
        <section id="cars" className="block">
          <h2>보유 차량</h2>
          <div className="tabs" role="tablist">
            {CARS.map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={car.id === c.id}
                className={car.id === c.id ? 'tab on' : 'tab'}
                onClick={() => setCar(c)}
              >
                {c.maker}
              </button>
            ))}
          </div>
          <div className="spec">
            <p className="model">{car.name}</p>
            <p className="line">{car.line}</p>
            <p className="eng">{car.engine}</p>
            <dl>
              <div><dt>최고출력</dt><dd>{car.hp}마력</dd><i style={bar(car.hp, 900)} /></div>
              <div><dt>0–100km/h</dt><dd>{car.zero}초</dd><i style={bar(4.5 - car.zero, 2)} /></div>
              <div><dt>최고속도</dt><dd>{car.top}km/h</dd><i style={bar(car.top, 350)} /></div>
            </dl>
            <p className="note">가격은 재고와 옵션에 따라 달라 전화 상담으로 안내합니다.</p>
          </div>
        </section>

        <section className="block">
          <h2>시승 안내</h2>
          <ul className="steps">
            <li>매장 방문 후 운전면허증을 보여 주세요.</li>
            <li>전문 드라이버와 함께 30분 코스를 주행합니다.</li>
            <li>마음에 들면 바로 견적을 받아 가세요.</li>
          </ul>
        </section>

        <section className="block">
          <h2>자동차 업계 주가</h2>
          <div className="stocks">
            {stocks.map((s) => {
              const q = s.quote
              const up = q ? q.d >= 0 : true
              return (
                <div className="stock" key={s.symbol}>
                  <p className="sym">{s.symbol}</p>
                  <p className="nm">{s.name}</p>
                  <p className="px">{q ? `$${q.c.toFixed(2)}` : '—'}</p>
                  {q && (
                    <p className={up ? 'chg up' : 'chg down'}>
                      {up ? '▲' : '▼'} {Math.abs(q.d).toFixed(2)} ({Math.abs(q.dp).toFixed(2)}%)
                    </p>
                  )}
                </div>
              )
            })}
          </div>
          {status === 'loading' && <p className="note">시세를 불러오는 중입니다.</p>}
          {status === 'nokey' && <p className="note">API 키가 없습니다. .env.local에 VITE_FINNHUB_API_KEY를 등록하세요.</p>}
          {status === 'error' && <p className="note">시세를 불러오지 못했습니다. 키를 확인하거나 잠시 후 새로고침하세요.</p>}
          {status === 'ok' && <p className="note">출처: Finnhub · 장이 닫혀 있으면 마지막 거래가가 표시됩니다.</p>}
        </section>
      </main>

      <footer>대전광역시 유성구 대학로 99 · 매일 10:00–20:00 · © 2026 에이펙스 모터스</footer>
    </>
  )
}
