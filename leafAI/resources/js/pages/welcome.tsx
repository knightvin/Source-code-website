import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';
import { 
    Brain, 
    Activity, 
    Cpu, 
    Layers, 
    ShieldCheck, 
    ArrowRight, 
    FileText, 
    Database, 
    CheckCircle,
    UserCheck
} from 'lucide-react';

export default function Welcome() {
    const { auth } = usePage().props;

    const categories = [
        {
            title: 'Glioma',
            type: 'Ganas',
            badgeColor: 'text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-950/30 dark:border-rose-800/50',
            desc: 'Tumor otak primer yang berkembang dari sel glial pendukung jaringan saraf otak. Memerlukan penanganan klinis segera.'
        },
        {
            title: 'Meningioma',
            type: 'Seringkali Jinak',
            badgeColor: 'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-950/30 dark:border-amber-800/50',
            desc: 'Tumor yang tumbuh pada selaput meninges pelindung otak dan sumsum tulang belakang.'
        },
        {
            title: 'Pituitary Tumor',
            type: 'Adenoma',
            badgeColor: 'text-blue-600 bg-blue-50 border-blue-200 dark:text-blue-400 dark:bg-blue-950/30 dark:border-blue-800/50',
            desc: 'Pertumbuhan sel abnormal pada kelenjar hipofisis di dasar otak yang mengontrol keseimbangan hormon tubuh.'
        },
        {
            title: 'Normal',
            type: 'Kondisi Sehat',
            badgeColor: 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/30 dark:border-emerald-800/50',
            desc: 'Hasil pemindaian MRI otak bersih tanpa indikasi adanya pertumbuhan massa tumor pada jaringan CNS.'
        }
    ];

    return (
        <>
            <Head title="Leaf AI - Sistem Klasifikasi Medis CNS" />
            <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-[#0a0a0a] dark:text-slate-100 flex flex-col font-sans transition-colors duration-300">
                
                {/* Navigation Bar */}
                <header className="sticky top-0 z-50 backdrop-blur-md bg-white/75 dark:bg-[#0a0a0a]/75 border-b border-slate-200/50 dark:border-slate-800/50 py-4 px-6">
                    <div className="max-w-7xl mx-auto flex items-center justify-between">
                        {/* Logo split circle exact design */}
                        <div className="flex items-center gap-3">
                            <svg className="h-9 w-9 text-emerald-500" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2.5" fill="none" />
                                <line x1="20" y1="2" x2="20" y2="38" stroke="currentColor" strokeWidth="2" />
                                <path d="M20 9C28 14 28 26 20 31" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                                <path d="M20 9C12 14 12 26 20 31" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                            <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                                Leaf AI
                            </span>
                        </div>

                        {/* Navigation Actions */}
                        <nav className="flex items-center gap-4">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="bg-[#1a56db] hover:bg-[#1a56db]/90 text-white font-bold px-5 py-2 rounded-xl shadow-md transition-all flex items-center gap-2 text-xs"
                                >
                                    Buka Dashboard
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-semibold px-3 py-2 transition-all"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href={register()}
                                        className="bg-[#1a56db] hover:bg-[#1a56db]/90 text-white font-bold px-4 py-2 rounded-xl shadow-md transition-all text-xs"
                                    >
                                        Daftar Akun
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Hero Section */}
                <main className="flex-1 flex flex-col">
                    <section className="py-20 px-6 max-w-7xl mx-auto w-full text-center flex flex-col items-center gap-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-full border border-emerald-200 dark:border-emerald-800/40">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            Sistem Siap Diintegrasikan
                        </div>

                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight max-w-4xl leading-tight">
                            Klasifikasi Citra Medis <span className="text-[#1a56db]">Central Nervous System</span> Berbasis AI
                        </h1>

                        <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-2xl leading-relaxed">
                            Membantu klinisi dan peneliti mendeteksi kelainan jaringan saraf pusat seperti Glioma, Meningioma, dan Pituitary Tumor dari hasil pemindaian MRI secara instan dengan dukungan model CNN berkemampuan tinggi.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 mt-4">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="bg-[#1a56db] hover:bg-[#1a56db]/90 text-white font-bold px-8 py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
                                >
                                    Masuk ke Dashboard Sistem
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="bg-[#1a56db] hover:bg-[#1a56db]/90 text-white font-bold px-8 py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
                                    >
                                        Mulai Analisis Sekarang
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                    <Link
                                        href={register()}
                                        className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 font-bold px-8 py-4 rounded-2xl shadow-sm transition-all text-sm"
                                    >
                                        Daftar Akun Peneliti
                                    </Link>
                                </>
                            )}
                        </div>
                    </section>

                    {/* Performance Metrics Section (Styled exactly like reference cards) */}
                    <section className="bg-white dark:bg-[#0c0c0d] border-y border-slate-200/50 dark:border-slate-800/50 py-16 px-6">
                        <div className="max-w-7xl mx-auto w-full flex flex-col gap-10">
                            <div className="text-center">
                                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    Metrik & Performa Model AI
                                </h2>
                                <p className="text-xs text-slate-400 mt-1">Evaluasi performa model AI pada dataset pengujian</p>
                            </div>

                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Akurasi Uji</span>
                                    <span className="text-3xl font-extrabold text-[#1a56db] mt-3 block">98.5%</span>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Waktu Inferensi</span>
                                    <span className="text-3xl font-extrabold text-[#1a56db] mt-3 block">&lt; 1.2s</span>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Kategori Deteksi</span>
                                    <span className="text-3xl font-extrabold text-[#1a56db] mt-3 block">4 Jenis</span>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Koneksi REST API</span>
                                    <span className="text-3xl font-extrabold text-[#1a56db] mt-3 block">Real-time</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* CNS Category Classifications Description */}
                    <section className="py-20 px-6 max-w-7xl mx-auto w-full flex flex-col gap-12">
                        <div className="text-center flex flex-col items-center gap-2">
                            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                                Kategori Klasifikasi Citra Medis
                            </h2>
                            <p className="text-slate-500 max-w-xl text-sm leading-relaxed">
                                Leaf AI dilatih untuk mengidentifikasi 3 jenis patologi tumor otak primer utama dan membedakannya dengan jaringan normal.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {categories.map((c) => (
                                <div key={c.title} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col gap-4">
                                    <div className="flex justify-between items-start gap-2">
                                        <h3 className="font-bold text-lg text-slate-950 dark:text-slate-50">{c.title}</h3>
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${c.badgeColor}`}>
                                            {c.type}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                        {c.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Architecture & Integration Workflow */}
                    <section className="bg-slate-100/50 dark:bg-slate-900/30 border-t border-slate-200/50 dark:border-slate-800/50 py-20 px-6">
                        <div className="max-w-7xl mx-auto w-full grid md:grid-cols-2 gap-12 items-center">
                            
                            {/* Workflow Text */}
                            <div className="flex flex-col gap-6">
                                <div className="inline-flex w-fit items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40 text-blue-600 dark:text-blue-400 text-xs font-semibold rounded-full">
                                    <Cpu className="h-3.5 w-3.5" /> Alur Integrasi Model ML
                                </div>
                                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                                    Terhubung Mulus dengan Sistem Inferensi GPU Python
                                </h2>
                                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                                    Model deep learning PyTorch atau Tensorflow Anda dapat berjalan di kluster GPU terpisah dan mengirimkan data secara otomatis ke database web melalui REST API Laravel yang aman.
                                </p>
                                
                                <div className="flex flex-col gap-4">
                                    <div className="flex gap-3">
                                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1a56db] text-white text-xs font-bold">1</div>
                                        <div>
                                            <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Upload & Inferensi Citra</h4>
                                            <p className="text-xs text-slate-400 mt-0.5">Citra MRI diproses oleh model pendeteksi Python untuk menghitung prediksi tumor.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1a56db] text-white text-xs font-bold">2</div>
                                        <div>
                                            <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">HTTP POST ke Laravel API</h4>
                                            <p className="text-xs text-slate-400 mt-0.5">Skrip inferensi ML melakukan POST request berisi label dan confidence score ke backend.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1a56db] text-white text-xs font-bold">3</div>
                                        <div>
                                            <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Pembaruan Dashboard Real-time</h4>
                                            <p className="text-xs text-slate-400 mt-0.5">Metrik di dashboard, riwayat, dan bagan statistik langsung diperbarui secara real-time.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* visual workflow code illustration */}
                            <div className="bg-slate-900 dark:bg-black border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden font-mono text-[10px] text-emerald-400 flex flex-col gap-4">
                                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
                                        <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
                                        <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
                                    </div>
                                    <span className="text-slate-500 font-sans text-xs">inference_to_laravel.py</span>
                                </div>
                                <div className="space-y-1 text-slate-300">
                                    <p className="text-slate-500"># Kirim hasil klasifikasi CNS dari model Python ke Laravel</p>
                                    <p><span className="text-pink-500">import</span> requests</p>
                                    <p><span className="text-pink-500">import</span> json</p>
                                    <br />
                                    <p>api_url = <span className="text-amber-400">"http://127.0.0.1:8000/api/classifications"</span></p>
                                    <p>payload = &#123;</p>
                                    <p className="pl-4"><span className="text-blue-400">"filename"</span>: <span className="text-amber-400">"mri_patient_scan_901.jpg"</span>,</p>
                                    <p className="pl-4"><span className="text-blue-400">"prediction"</span>: <span className="text-amber-400">"Meningioma"</span>,</p>
                                    <p className="pl-4"><span className="text-blue-400">"confidence"</span>: <span className="text-emerald-400">95.42</span></p>
                                    <p>&#125;</p>
                                    <br />
                                    <p>response = requests.post(api_url, json=payload)</p>
                                    <p><span className="text-pink-500">print</span>(response.status_code) <span className="text-slate-500"># Output: 201 Created</span></p>
                                </div>
                                <div className="absolute bottom-4 right-4 flex items-center gap-1.5 px-3 py-1 bg-emerald-950/50 border border-emerald-800/40 text-emerald-400 text-[10px] rounded-lg">
                                    <CheckCircle className="h-3 w-3" /> REST API Success
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-slate-200/50 dark:border-slate-800/50 py-12 px-6 bg-white dark:bg-[#0c0c0d]">
                    <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-3">
                            <svg className="h-7 w-7 text-emerald-500" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2.5" fill="none" />
                                <line x1="20" y1="2" x2="20" y2="38" stroke="currentColor" strokeWidth="2" />
                                <path d="M20 9C28 14 28 26 20 31" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                                <path d="M20 9C12 14 12 26 20 31" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                            <span className="font-extrabold tracking-tight text-slate-800 dark:text-white">
                                Leaf AI
                            </span>
                        </div>
                        <p className="text-slate-400 text-xs text-center">
                            &copy; {new Date().getFullYear()} Leaf AI - CNS Classification Project. Seluruh hak cipta dilindungi.
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
