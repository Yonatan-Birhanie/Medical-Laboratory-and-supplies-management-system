import Sidebar from "./Sidebar";

export default function ReceptionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Dashboard layout responsibilities:
  // - flex container with sidebar + content
  // - sidebar flex‑shrink‑0, main uses flex-1 to fill remaining space
  // - responsive paddings/breakpoints (md:) to adjust layout on small screens
  // - content wrapper with max-w-7xl to control width on large monitors
  return (
    <div className="flex min-h-screen bg-[#f0f5f9] overflow-x-hidden">
      <Sidebar />
      <main className="flex-1 py-8 px-4 md:px-10 overflow-y-auto">
        {/* constrain content width and center */}
        <div className="w-full max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
