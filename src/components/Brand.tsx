import { RadioTower } from 'lucide-react';
export function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`flex items-center gap-2 font-bold tracking-tight ${dark ? 'text-white' : 'text-[#263b3a]'}`}
    >
      <RadioTower size={28} strokeWidth={2.5} />
      <span className="text-[22px]">kloudspot</span>
    </div>
  );
}
