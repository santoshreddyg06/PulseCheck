import logo from '../../assets/pulsecheck-logo.jpg'

function BrandLogo({ size = 32 }) {
  return (
    <div
      className="relative flex items-center justify-center rounded-lg bg-white overflow-hidden shrink-0 select-none border border-[var(--border-strong)] shadow-xs"
      style={{
        width: size,
        height: size,
      }}
    >
      <img
        src={logo}
        alt="PulseCheck"
        className="w-full h-full object-contain scale-[1.14]"
        draggable="false"
      />
    </div>
  )
}

export default BrandLogo
