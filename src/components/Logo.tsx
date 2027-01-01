export default function Logo() {
  return (
    <div className="logo" style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <svg aria-hidden="true" width="34" height="34" viewBox="0 0 64 64">
        <rect width="64" height="64" rx="16" fill="#10B981" />
        <g transform="translate(8 8) scale(.75)" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 26l5-14h34l5 14z"/><path d="M14 30v22h36V30M26 52V40h12v12"/>
        </g>
      </svg>
      VyaparFlow
    </div>
  );
}
