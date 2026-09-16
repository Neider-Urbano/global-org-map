import AppHeader from "@/components/layout/app-header";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--app-bg)]">
      <AppHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}
