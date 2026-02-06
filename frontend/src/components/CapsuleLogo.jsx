// Capsule logo SVG component
export const CapsuleLogo = ({ size = 80 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    xmlns="http://www.w3.org/2000/svg"
    className="capsule-logo"
  >
    {/* Capsule shape - half red, half white */}
    <defs>
      <linearGradient id="capsuleGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#3B82F6', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#1E40AF', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    
    {/* Left semi-circle */}
    <circle cx="30" cy="50" r="25" fill="#3B82F6" />
    
    {/* Right semi-circle */}
    <circle cx="70" cy="50" r="25" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="2" />
    
    {/* Center rectangle */}
    <rect x="30" y="25" width="40" height="50" fill="#3B82F6" />
    <rect x="30" y="25" width="40" height="25" fill="#FFFFFF" stroke="none" />
    
    {/* Shine effect */}
    <ellipse cx="45" cy="35" rx="8" ry="10" fill="#FFFFFF" opacity="0.4" />
  </svg>
);

export default CapsuleLogo;
