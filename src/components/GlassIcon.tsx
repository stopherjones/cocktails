import {GlassType} from '../types';

interface GlassIconProps {
  glass: GlassType;
  className?: string;
}

export function GlassIcon({glass, className = 'w-5 h-5'}: GlassIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {glass === 'coupe' && (
        <>
          <path d="M5 7h14c0 4.5-3 7-7 7s-7-2.5-7-7Z" />
          <path d="M12 14v6" />
          <path d="M8.5 20h7" />
        </>
      )}
      {glass === 'martini' && (
        <>
          <path d="M5 5h14l-7 8-7-8Z" />
          <path d="M12 13v7" />
          <path d="M8.5 20h7" />
        </>
      )}
      {glass === 'nick-and-nora' && (
        <>
          <path d="M7.5 6h9v3.5a4.5 4.5 0 0 1-9 0V6Z" />
          <path d="M12 14v6" />
          <path d="M9 20h6" />
        </>
      )}
      {glass === 'rocks' && (
        <>
          <path d="M6.5 7h11l-1 13h-9l-1-13Z" />
          <path d="M7.3 17h9.4" />
        </>
      )}
      {(glass === 'highball' || glass === 'collins') && (
        <>
          <path d="M8 3.5h8l-.7 17H8.7L8 3.5Z" />
          <path d="M8.4 9h7.2" />
        </>
      )}
      {glass === 'flute' && (
        <>
          <path d="M9.5 4h5v7a2.5 2.5 0 0 1-5 0V4Z" />
          <path d="M12 13.5V20" />
          <path d="M9 20h6" />
        </>
      )}
      {glass === 'mug' && (
        <>
          <path d="M6 7h10v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7Z" />
          <path d="M16 9h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2" />
        </>
      )}
      {glass === 'hurricane' && (
        <>
          <path d="M8 4h8c-.2 2.5-1.2 4-1.2 6s1.7 3.2 1.2 5.5c-.3 1.5-1.6 2.5-4 2.5s-3.7-1-4-2.5C7.5 13.2 9.2 12 9.2 10S8.2 6.5 8 4Z" />
          <path d="M12 18v2.5" />
          <path d="M9 20.5h6" />
        </>
      )}
      {glass === 'wine' && (
        <>
          <path d="M7.5 4h9c.5 5-1.5 9.5-4.5 9.5S7 9 7.5 4Z" />
          <path d="M12 13.5V20" />
          <path d="M8.5 20h7" />
        </>
      )}
      {glass === 'shot' && (
        <>
          <path d="M8 9h8l-1.2 10H9.2L8 9Z" />
          <path d="M8.8 15.5h6.4" />
        </>
      )}
    </svg>
  );
}
