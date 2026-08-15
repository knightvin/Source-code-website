import { Link } from '@inertiajs/react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-slate-50 dark:bg-[#0a0a0a] p-6 md:p-10 transition-colors duration-300">
            <div className="w-full max-w-sm">
                <div className="flex flex-col gap-8 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 p-8 rounded-3xl shadow-lg">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            href={home()}
                            className="flex flex-col items-center gap-2 font-medium"
                        >
                            {/* Split Green Circle Logo exactly like reference */}
                            <div className="mb-1 flex items-center justify-center">
                                <svg className="h-12 w-12 text-emerald-500" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2.5" fill="none" />
                                    <line x1="20" y1="2" x2="20" y2="38" stroke="currentColor" strokeWidth="2" />
                                    <path d="M20 9C28 14 28 26 20 31" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                                    <path d="M20 9C12 14 12 26 20 31" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                                </svg>
                            </div>
                            <span className="font-extrabold text-lg text-slate-900 dark:text-white tracking-tight -mt-1">
                                Leaf AI
                            </span>
                        </Link>

                        <div className="space-y-2 text-center mt-2">
                            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">{title}</h1>
                            <p className="text-center text-xs text-slate-400">
                                {description}
                            </p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
