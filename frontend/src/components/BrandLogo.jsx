export default function BrandLogo({ size = 40, tone = 'dark', className = '' }) {
  const isLight = tone === 'light';

  return (
    <div className={'flex items-center gap-3 ' + className}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        role="img"
        aria-label="AegisVault logo"
      >
        <path d="M24 2 43 9v13c0 11.4-7.7 19.7-19 24C12.7 41.7 5 33.4 5 22V9l19-7Z" fill="#4C1D95" />
        <path d="M24 7 38 12v10c0 8.6-5.3 15.1-14 19-8.7-3.9-14-10.4-14-19V12l14-5Z" fill="#3B0764" />
        <path d="M24 14a6 6 0 0 0-3.5 10.9V34h7v-9.1A6 6 0 0 0 24 14Z" fill="#BE123C" />
        <circle cx="24" cy="20" r="2" fill="#FFF" />
        <path d="M23 26h2v5h-2z" fill="#FFF" />
      </svg>
      <span className="min-w-0 leading-tight">
        <span className={'block text-sm font-bold tracking-wide ' + (isLight ? 'text-white' : 'text-[#1E1B4B]')}>AegisVault</span>
        <span className={'mt-1 block text-[11px] ' + (isLight ? 'text-violet-200' : 'text-[#64748B]')}>Enterprise Access Governance</span>
      </span>
    </div>
  );
}
