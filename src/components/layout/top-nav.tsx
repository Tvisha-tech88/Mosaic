export function TopNav({ title = "Untitled Mosaic" }: { title?: string }) {
  return <header className="flex h-[72px] items-center border-b border-[#e7dfd5] bg-[#fffaf3]/90 px-4 backdrop-blur-sm md:px-6"><div><p className="text-[15px] font-black text-[#423a35]">{title}</p><p className="mt-0.5 text-xs font-medium text-[#9c8d80]">Saved in your studio</p></div></header>;
}
