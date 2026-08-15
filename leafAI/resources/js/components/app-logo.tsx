import { Leaf } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-sm shadow-emerald-500/20">
                <Leaf className="size-5" />
            </div>
            <div className="ml-2 grid flex-1 text-left text-sm font-extrabold">
                <span className="truncate leading-tight text-slate-950 dark:text-slate-50 tracking-tight font-black">
                    leaf<span className="text-emerald-500">AI</span>
                </span>
            </div>
        </>
    );
}
