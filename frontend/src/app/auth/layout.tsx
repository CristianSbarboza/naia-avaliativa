import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen w-full bg-background transition-colors duration-300">
            {/* Left side - Brand/Image */}
            <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-primary to-blue-800 items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-overlay"></div>
                <div className="relative z-10 p-12 text-white">
                    <h1 className="text-6xl font-bold tracking-tighter mb-6">Avaliativa.</h1>
                    <p className="text-xl text-blue-100 max-w-lg leading-relaxed">
                        Transforme a maneira como você avalia o conhecimento.
                        Uma plataforma imersiva, inteligente e elegante.
                    </p>
                </div>
            </div>

            {/* Right side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
                <div className="absolute top-4 right-4">
                    <ThemeToggle />
                </div>
                <div className="w-full max-w-xl">
                    {children}
                </div>
            </div>
        </div>
    );
}
