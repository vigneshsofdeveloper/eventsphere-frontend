import "./Logo.css";

function Logo({ showText = true, className = "" }) {
  return (
    <a href="#home" className={`brand-logo ${className}`}>
      <svg
        className="brand-logo-icon"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="EventSphere logo"
        role="img"
      >
        <defs>
          <linearGradient
            id="eventSphereGradient"
            x1="4"
            y1="4"
            x2="44"
            y2="44"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>

        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="14"
          fill="url(#eventSphereGradient)"
          opacity="0.15"
        />

        <path
          d="M32 12H15C13.343 12 12 13.343 12 15V33C12 34.657 13.343 36 15 36H32"
          stroke="url(#eventSphereGradient)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <path
          d="M13 24H29"
          stroke="url(#eventSphereGradient)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <path
          d="M15 12H30"
          stroke="url(#eventSphereGradient)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <path
          d="M15 36H30"
          stroke="url(#eventSphereGradient)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <circle cx="35" cy="12" r="3" fill="#06B6D4" />
        <circle cx="32" cy="36" r="3" fill="#8B5CF6" />
      </svg>

      {showText && (
        <span className="brand-logo-text">
          Event<span>Sphere</span>
        </span>
      )}
    </a>
  );
}

export default Logo;
