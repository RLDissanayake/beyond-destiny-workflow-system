import { MdCopyright } from 'react-icons/md'

export default function Footer() {
  return (
    <footer className="flex h-[60px] shrink-0 items-center justify-center gap-2.5 border-t border-[#3B3A63]/30 bg-[#ddd8e6] text-[11px] text-[#3d3b66]">
      <MdCopyright className="text-2xl" />
      2026 Beyond Destiny (Pvt) Ltd
    </footer>
  )
}