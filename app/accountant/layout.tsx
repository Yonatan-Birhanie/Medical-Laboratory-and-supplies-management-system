import AccountantSidebar from "./Sidebar";

export default function AccountantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Dashboard layout responsibilities:
  // - flex container with sidebar + main area
  // - sidebar fixed width, main = flex-1 for remaining space
  // - responsive breakpoints (md:px, etc.) for small screens
  // - content wrapped in max-w-7xl to prevent excessive wide layouts
  return (
    <div className="flex min-h-screen bg-[#f0f5f9] overflow-x-hidden">
      <AccountantSidebar />
      <main className="flex-1 py-8 px-4 md:px-10 overflow-y-auto">
        <div className="w-full max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
