import ManagerSidebar from "./Sidebar";

export default function ManagerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-[#f5f3ff] overflow-x-hidden">
            <ManagerSidebar />
            <main className="flex-1 py-8 px-4 md:px-10 overflow-y-auto">
                <div className="w-full max-w-7xl mx-auto">{children}</div>
            </main>
        </div>
    );
}
