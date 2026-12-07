export function CheckIcon({ size = 14, strokeWidth = 2.2 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M3.25 8.4L6.5 11.65L12.75 4.85"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TrashIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
      <path d="M3.75 5.5H16.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M7.75 5.5V4.25C7.75 3.69772 8.19772 3.25 8.75 3.25H11.25C11.8023 3.25 12.25 3.69772 12.25 4.25V5.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 5.5L6.2 15.6C6.25 16.38 6.9 17 7.68 17H12.32C13.1 17 13.75 16.38 13.8 15.6L14.5 5.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8.5 8.75V13.75M11.5 8.75V13.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function EditIcon() {
  return (
    <svg width={17} height={17} viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M13.6 3.9L16.1 6.4L7.1 15.4L3.75 16.25L4.6 12.9L13.6 3.9Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11.9 5.6L14.4 8.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function BellIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M13.5 11.25V7.5C13.5 5.01472 11.4853 3 9 3C6.51472 3 4.5 5.01472 4.5 7.5V11.25L3 13.25H15L13.5 11.25Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 13.5C7.7 14.35 8.3 15 9 15C9.7 15 10.3 14.35 10.5 13.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CalendarIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <rect x="2.75" y="4" width="12.5" height="11.25" rx="2" stroke="currentColor" strokeWidth="1.45" />
      <path d="M6 2.5V5M12 2.5V5M2.75 7.5H15.25" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
}

export function BookmarkIcon({ filled = false, size = 14 }: { filled?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M4.75 3.25H13.25C13.6642 3.25 14 3.58579 14 4V15.25L9 12.25L4 15.25V4C4 3.58579 4.33579 3.25 4.75 3.25Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SlidersIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path d="M3 5.25H15M3 9H15M3 12.75H15" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      <circle cx="6.25" cy="5.25" r="1.5" fill="var(--paper)" stroke="currentColor" strokeWidth="1.45" />
      <circle cx="11.75" cy="9" r="1.5" fill="var(--paper)" stroke="currentColor" strokeWidth="1.45" />
      <circle cx="7.75" cy="12.75" r="1.5" fill="var(--paper)" stroke="currentColor" strokeWidth="1.45" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg width={15} height={15} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <circle cx="8.1" cy="8.1" r="4.85" stroke="currentColor" strokeWidth="1.45" />
      <path d="M11.8 11.8L15 15" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function LayersIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path d="M3 5H15M3 9H11.5M3 13H13.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
}

export function TimerIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <circle cx="9" cy="10" r="5.5" stroke="currentColor" strokeWidth="1.45" />
      <path d="M9 7.25V10L11 11.25" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.25 2.75H10.75" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
}

export function SunIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="1.45" />
      <path
        d="M9 2.5V4M9 14V15.5M2.5 9H4M14 9H15.5M4.4 4.4L5.5 5.5M12.5 12.5L13.6 13.6M13.6 4.4L12.5 5.5M5.5 12.5L4.4 13.6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoonIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M14.2 10.6C13.4 12.9 11.2 14.5 8.7 14.5C5.55 14.5 3 11.95 3 8.8C3 6.3 4.6 4.1 6.9 3.3C6.5 4.2 6.35 5.2 6.55 6.3C7.05 9.05 9.45 11.05 12.25 11.05C12.95 11.05 13.6 10.9 14.2 10.6Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
    </svg>
  );
}
