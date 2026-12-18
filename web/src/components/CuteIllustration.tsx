import React from "react";

export function CuteMascotDuo({ className = "h-24 w-36" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 115"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Cute Caramel Puppy (Left) */}
      <ellipse cx="55" cy="68" rx="34" ry="30" fill="#F8C88C" stroke="#4A322C" strokeWidth="3" />
      {/* Puppy Floppy Ears */}
      <ellipse cx="23" cy="60" rx="11" ry="20" transform="rotate(14 23 60)" fill="#D98B4E" stroke="#4A322C" strokeWidth="3" />
      <ellipse cx="87" cy="60" rx="11" ry="20" transform="rotate(-14 87 60)" fill="#D98B4E" stroke="#4A322C" strokeWidth="3" />
      {/* Puppy Muzzle Patch */}
      <ellipse cx="55" cy="76" rx="16" ry="12" fill="#FFF3E2" />
      {/* Puppy Eyes & Sparkle */}
      <circle cx="42" cy="63" r="4.5" fill="#4A322C" />
      <circle cx="40.5" cy="61.5" r="1.5" fill="#FFFFFF" />
      <circle cx="68" cy="63" r="4.5" fill="#4A322C" />
      <circle cx="66.5" cy="61.5" r="1.5" fill="#FFFFFF" />
      {/* Puppy Rosy Cheeks */}
      <ellipse cx="34" cy="72" rx="5" ry="3" fill="#FF9AA2" opacity="0.7" />
      <ellipse cx="76" cy="72" rx="5" ry="3" fill="#FF9AA2" opacity="0.7" />
      {/* Puppy Nose & Smile */}
      <ellipse cx="55" cy="72" rx="5" ry="3.5" fill="#4A322C" />
      <path d="M50 78 Q55 83 60 78" stroke="#4A322C" strokeWidth="2.5" strokeLinecap="round" />

      {/* Cute Cream Kitty (Right) */}
      <path d="M98 42 L106 20 L122 36 Z" fill="#FFD6E0" stroke="#4A322C" strokeWidth="3" strokeLinejoin="round" />
      <path d="M158 42 L150 20 L134 36 Z" fill="#FFD6E0" stroke="#4A322C" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="128" cy="70" rx="31" ry="27" fill="#FFFDF9" stroke="#4A322C" strokeWidth="3" />
      {/* Kitty Forehead Stripes */}
      <path d="M128 45 V52 M121 46 L123 52 M135 46 L133 52" stroke="#F4A261" strokeWidth="2.5" strokeLinecap="round" />
      {/* Kitty Eyes */}
      <circle cx="116" cy="66" r="4.2" fill="#4A322C" />
      <circle cx="114.8" cy="64.5" r="1.4" fill="#FFFFFF" />
      <circle cx="140" cy="66" r="4.2" fill="#4A322C" />
      <circle cx="138.8" cy="64.5" r="1.4" fill="#FFFFFF" />
      {/* Kitty Cheeks & Whiskers */}
      <ellipse cx="107" cy="74" rx="4.5" ry="2.8" fill="#FF9AA2" opacity="0.75" />
      <ellipse cx="149" cy="74" rx="4.5" ry="2.8" fill="#FF9AA2" opacity="0.75" />
      <path d="M94 71 H103 M94 76 H103 M153 71 H162 M153 76 H162" stroke="#4A322C" strokeWidth="2" strokeLinecap="round" />
      {/* Kitty Pink Nose & ":3" Smile */}
      <polygon points="128,74 124,70 132,70" fill="#FF758F" />
      <path d="M122 77 Q125 81 128 77 Q131 81 134 77" stroke="#4A322C" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* Floating Little Heart */}
      <path
        d="M91 25 C91 21 86 19 84 22 C82 19 77 21 77 25 C77 30 84 34 84 34 C84 34 91 30 91 25 Z"
        fill="#FF6B8B"
        stroke="#4A322C"
        strokeWidth="2"
      />
    </svg>
  );
}

export function CutePawLogo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect x="2" y="2" width="44" height="44" rx="16" fill="#FF7A59" />
      <circle cx="15" cy="18" r="3.6" fill="#FFF8F1" />
      <circle cx="24" cy="14" r="3.8" fill="#FFF8F1" />
      <circle cx="33" cy="18" r="3.6" fill="#FFF8F1" />
      <path
        d="M24 22 C18 22 14 27 16 32 C17.5 35.5 21 35 24 34 C27 35 30.5 35.5 32 32 C34 27 30 22 24 22 Z"
        fill="#FFF8F1"
      />
      <path
        d="M24 25.5 C24 24.3 22.4 23.7 21.7 24.6 C21 23.7 19.4 24.3 19.4 25.5 C19.4 27.3 21.7 28.8 21.7 28.8 C21.7 28.8 24 27.3 24 25.5 Z"
        fill="#FF6B8B"
        transform="translate(2.3 1)"
      />
    </svg>
  );
}
