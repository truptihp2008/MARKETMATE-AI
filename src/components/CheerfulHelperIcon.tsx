export function CheerfulHelperIcon() {
  return (
    <div
      className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-100 border border-orange-200/80 animate-helper-float"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="h-9 w-9"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Friendly warm shop awning hat */}
        <path
          d="M10 17C10 12.5817 13.5817 9 18 9H30C34.4183 9 38 12.5817 38 17V19H10V17Z"
          fill="#D9480F"
        />
        <path d="M10 19H17V22C17 23.6569 15.6569 25 14 25H13C11.3431 25 10 23.6569 10 22V19Z" fill="#EA580C" />
        <path d="M17 19H24V22C24 23.6569 22.6569 25 21 25H20C18.3431 25 17 23.6569 17 22V19Z" fill="#FFF7ED" />
        <path d="M24 19H31V22C31 23.6569 29.6569 25 28 25H27C25.3431 25 24 23.6569 24 22V19Z" fill="#EA580C" />
        <path d="M31 19H38V22C38 23.6569 36.6569 25 35 25H34C32.3431 25 31 23.6569 31 22V19Z" fill="#FFF7ED" />

        {/* Smiling face */}
        <rect x="13" y="22" width="22" height="17" rx="8.5" fill="#FFFBEB" stroke="#D9480F" strokeWidth="2" />
        {/* Cheerful eyes */}
        <circle cx="19.5" cy="29" r="1.8" fill="#292524" />
        <circle cx="28.5" cy="29" r="1.8" fill="#292524" />
        {/* Rosy cheeks */}
        <circle cx="16.5" cy="31.5" r="1.5" fill="#FDBA74" />
        <circle cx="31.5" cy="31.5" r="1.5" fill="#FDBA74" />
        {/* Big friendly smile */}
        <path
          d="M20 33.5C21.2 35.2 26.8 35.2 28 33.5"
          stroke="#15803D"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Waving hand */}
        <g className="animate-helper-wave">
          <circle cx="40.5" cy="29.5" r="3.2" fill="#15803D" />
          <path
            d="M36 31.5L39 29.5"
            stroke="#15803D"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}
