export default function LegalLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-white text-black font-sans">
            <div className="max-w-4xl mx-auto p-8 py-12 prose lg:prose-xl">
                {children}
            </div>
        </div>
    );
}
