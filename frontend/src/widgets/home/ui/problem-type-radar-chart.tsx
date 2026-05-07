export function ProblemTypeRadarChart() {
  return (
    <div className="flex justify-center">
      <div className="flex size-[214px] items-center justify-center rounded-3xl border border-[#f0f0f0] bg-white p-6 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
        <svg
          aria-label="문제 유형 분포 차트"
          className="size-36"
          role="img"
          viewBox="0 0 144 144"
        >
          <polygon
            fill="none"
            points="72,16 120,44 120,100 72,128 24,100 24,44"
            stroke="#e7e5e4"
          />
          <polygon
            fill="none"
            points="72,38 101,55 101,89 72,106 43,89 43,55"
            stroke="#e7e5e4"
          />
          <polygon
            fill="none"
            points="72,56 86,64 86,80 72,88 58,80 58,64"
            stroke="#e7e5e4"
          />
          <line stroke="#e7e5e4" x1="72" x2="72" y1="16" y2="128" />
          <line stroke="#e7e5e4" x1="24" x2="120" y1="44" y2="100" />
          <line stroke="#e7e5e4" x1="120" x2="24" y1="44" y2="100" />
          <polygon
            fill="#ff8a3d"
            fillOpacity="0.24"
            points="72,34 108,54 102,94 72,110 44,94 39,56"
            stroke="#ff8a3d"
            strokeWidth="2"
          />
          <text fill="#a8a29e" fontSize="6" x="62" y="11">
            오버행
          </text>
          <text fill="#a8a29e" fontSize="6" x="120" y="44">
            슬랩
          </text>
          <text fill="#a8a29e" fontSize="6" x="120" y="104">
            핀치
          </text>
          <text fill="#a8a29e" fontSize="6" x="62" y="138">
            크림프
          </text>
          <text fill="#a8a29e" fontSize="6" x="8" y="104">
            포켓
          </text>
          <text fill="#a8a29e" fontSize="6" x="2" y="44">
            밸런스
          </text>
        </svg>
      </div>
    </div>
  );
}
