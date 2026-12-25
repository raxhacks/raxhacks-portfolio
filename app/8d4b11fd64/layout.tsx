// The admin panel keeps its own dark, monospace look.
export default function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="min-h-dvh bg-neutral-950 font-fira-code text-white">
            {children}
        </div>
    );
}
