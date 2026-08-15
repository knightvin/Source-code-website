import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { 
    FileText, 
    CheckCircle, 
    TrendingUp,
    Eye
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GMB_CATEGORIES, CATEGORY_COLORS, CATEGORY_TEXT_COLORS } from '@/lib/utils';

interface MetricData {
    total_images: number;
    avg_confidence: number;
    counts_by_prediction: Record<string, number>;
}

interface CnsClassification {
    id: number;
    filename: string;
    prediction: string;
    confidence: number;
    created_at: string;
}

interface DashboardProps {
    metrics: MetricData;
    classifications: CnsClassification[];
}

export default function Dashboard({ metrics, classifications }: DashboardProps) {


    const maxCount = Math.max(...GMB_CATEGORIES.map(c => metrics.counts_by_prediction[c] || 0), 1);

    const renderConfidenceLineChart = () => {
        if (classifications.length === 0) {
            return (
                <div className="flex h-48 items-center justify-center text-sm text-slate-400">
                    Belum ada data untuk grafik tren.
                </div>
            );
        }

        const width = 500;
        const height = 150;
        const padding = 30;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        const recentData = [...classifications].slice(0, 8).reverse();
        const maxVal = 100;
        const minVal = 0;

        const points = recentData.map((d, index) => {
            const x = padding + (index / (Math.max(recentData.length - 1, 1))) * chartWidth;
            const percent = (d.confidence - minVal) / (maxVal - minVal);
            const y = height - padding - percent * chartHeight;
            return { x, y, val: d.confidence, label: d.prediction };
        });

        const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
        const areaPath = points.length > 0 
            ? `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
            : '';

        return (
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1a56db" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#1a56db" stopOpacity="0.0" />
                    </linearGradient>
                </defs>
                <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#e2e8f0" strokeDasharray="3,3" className="stroke-slate-200 dark:stroke-slate-800" />
                <line x1={padding} y1={padding + chartHeight / 2} x2={width - padding} y2={padding + chartHeight / 2} stroke="#e2e8f0" strokeDasharray="3,3" className="stroke-slate-200 dark:stroke-slate-800" />
                <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#cbd5e1" className="stroke-slate-300 dark:stroke-slate-700" />

                <text x={padding - 8} y={padding + 4} textAnchor="end" fontSize="10" className="fill-slate-400 font-bold">100%</text>
                <text x={padding - 8} y={padding + chartHeight / 2 + 4} textAnchor="end" fontSize="10" className="fill-slate-400 font-bold">50%</text>
                <text x={padding - 8} y={height - padding + 4} textAnchor="end" fontSize="10" className="fill-slate-400 font-bold">0%</text>

                {areaPath && <path d={areaPath} fill="url(#chartGradient)" />}
                {linePath && <path d={linePath} fill="none" stroke="#1a56db" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}

                {points.map((p, i) => (
                    <g key={i} className="group">
                        <circle 
                            cx={p.x} 
                            cy={p.y} 
                            r="4" 
                            fill="#ffffff" 
                            stroke="#1a56db" 
                            strokeWidth="2.5"
                            className="cursor-pointer transition-all hover:r-6" 
                        />
                        <text 
                            x={p.x} 
                            y={p.y - 10} 
                            textAnchor="middle" 
                            fontSize="8" 
                            className="fill-slate-600 dark:fill-slate-300 font-semibold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                        >
                            {p.val}%
                        </text>
                    </g>
                ))}
            </svg>
        );
    };

    return (
        <>
            <Head title="CNS Classification Dashboard" />
            <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full animate-in fade-in duration-500">
                
                {/* Header Welcome */}
                <div className="flex justify-between items-center gap-4 pb-4">
                    <div>
                        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">
                            Halo, Peneliti!
                        </span>
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
                            Dashboard CNS
                        </h1>
                    </div>
                    {/* Split Green Circle Logo */}
                    <div className="flex items-center gap-3">
                        <svg className="h-11 w-11 text-emerald-400 dark:text-emerald-500" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2" fill="none" />
                            <line x1="20" y1="2" x2="20" y2="38" stroke="currentColor" strokeWidth="1.5" />
                            <path d="M20 9C28 14 28 26 20 31" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            <path d="M20 9C12 14 12 26 20 31" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </div>
                </div>

                {/* Big Blue Card (Styled exact match to reference, modified to display-only concept) */}
                <div className="bg-[#1a56db] text-white p-8 rounded-[2rem] shadow-lg relative overflow-hidden flex flex-col gap-6">
                    <div className="flex flex-col gap-2 max-w-2xl">
                        <h2 className="text-2xl font-bold tracking-wide">
                            Pusat Monitoring Klasifikasi CNS
                        </h2>
                        <p className="text-blue-100 text-sm leading-relaxed">
                            Aplikasi ini berfungsi khusus untuk menampilkan, mengolah, dan memonitor data klasifikasi hasil pemindaian citra medis Central Nervous System (CNS) yang dikirim oleh sistem model Machine Learning eksternal secara real-time.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 z-10">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full border border-emerald-500/35">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                            </span>
                            API Sinkronisasi Aktif
                        </span>
                    </div>
                </div>

                {/* Statistik Model Header */}
                <div className="mt-2">
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                        Statistik Model
                    </h3>
                </div>

                {/* Model Statistics Grid */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
                    {/* Card 1: Akurasi */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[90px]">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Akurasi Uji
                        </span>
                        <span className="text-2xl font-extrabold text-[#1a56db] mt-2 block">
                            98.5%
                        </span>
                    </div>

                    {/* Card 2: Total Gambar */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[90px]">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Total Kasus Diproses
                        </span>
                        <span className="text-2xl font-extrabold text-[#1a56db] mt-2 block">
                            {metrics.total_images}
                        </span>
                    </div>

                    {/* Card 3: Rerata Confidence */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[90px]">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Rata-rata Confidence
                        </span>
                        <span className="text-2xl font-extrabold text-[#1a56db] mt-2 block">
                            {metrics.avg_confidence}%
                        </span>
                    </div>
                </div>

                {/* Charts: Re-arranged into a clean 2-column layout (Left: Distribution, Right: Accuracy trend) */}
                <div className="grid gap-6 md:grid-cols-2">
                    
                    {/* Bar Chart Kategori */}
                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-sidebar-border shadow-sm rounded-2xl">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100">Distribusi Kategori CNS</CardTitle>
                            <CardDescription className="text-xs">Jumlah citra yang masuk dikelompokkan per kategori tumor</CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 pb-5 pt-2 flex flex-col gap-4">
                            {GMB_CATEGORIES.map((category) => {
                                const count = metrics.counts_by_prediction[category] || 0;
                                const percentage = metrics.total_images > 0 
                                    ? Math.round((count / metrics.total_images) * 100) 
                                    : 0;
                                return (
                                    <div key={category} className="flex flex-col gap-1">
                                        <div className="flex justify-between items-center text-xs font-semibold">
                                            <span className="text-slate-700 dark:text-slate-300">{category}</span>
                                            <span className="text-slate-500">{count} ({percentage}%)</span>
                                        </div>
                                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full rounded-full transition-all duration-500 ${CATEGORY_COLORS[category]}`}
                                                style={{ width: `${(count / maxCount) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>

                    {/* Line Chart Tren */}
                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-sidebar-border shadow-sm rounded-2xl">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100">Tren Akurasi Confidence</CardTitle>
                            <CardDescription className="text-xs">Tingkat keyakinan model AI pada 8 data klasifikasi terbaru</CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 pb-5 pt-2 flex items-center justify-center">
                            {renderConfidenceLineChart()}
                        </CardContent>
                    </Card>
                </div>

                {/* History Table */}
                <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-sidebar-border shadow-sm rounded-2xl overflow-hidden">
                    <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-5 pt-5 pb-3 border-b border-slate-50 dark:border-slate-800">
                        <div>
                            <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100">Riwayat Hasil Klasifikasi</CardTitle>
                            <CardDescription className="text-xs">Seluruh citra medis CNS terprediksi yang terkirim dari sistem eksternal</CardDescription>
                        </div>
                        <Badge variant="outline" className="text-xs bg-slate-50 dark:bg-slate-800/50 font-semibold border-slate-200 dark:border-slate-700 text-slate-500">
                            Total: {classifications.length} kasus
                        </Badge>
                    </CardHeader>
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="bg-slate-50/50 dark:bg-slate-800/20 text-xs font-semibold text-slate-400 border-b border-slate-100 dark:border-slate-800">
                                    <th className="py-3 px-5">ID</th>
                                    <th className="py-3 px-5">Nama File Citra</th>
                                    <th className="py-3 px-5">Prediksi</th>
                                    <th className="py-3 px-5">Confidence</th>
                                    <th className="py-3 px-5">Tanggal Diterima</th>
                                    <th className="py-3 px-5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                                {classifications.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-8 text-center text-slate-400">
                                            Belum ada data masuk dari sistem klasifikasi citra.
                                        </td>
                                    </tr>
                                ) : (
                                    classifications.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-800/10 transition-colors duration-150 group">
                                            <td className="py-3 px-5 font-semibold text-slate-400">#{item.id}</td>
                                            <td className="py-3 px-5 font-medium text-slate-800 dark:text-slate-200">
                                                <div className="flex items-center gap-2">
                                                    <span className="p-1 bg-blue-50 dark:bg-blue-950/40 text-[#1a56db] rounded-md border border-blue-100 dark:border-blue-900/30">
                                                        <FileText className="h-3.5 w-3.5" />
                                                    </span>
                                                    {item.filename}
                                                </div>
                                            </td>
                                            <td className="py-3 px-5">
                                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${CATEGORY_TEXT_COLORS[item.prediction]}`}>
                                                    {item.prediction}
                                                </span>
                                            </td>
                                            <td className="py-3 px-5 font-mono font-bold text-slate-800 dark:text-slate-200">
                                                {item.confidence}%
                                            </td>
                                            <td className="py-3 px-5 text-slate-400">
                                                {new Date(item.created_at).toLocaleString('id-ID', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </td>
                                            <td className="py-3 px-5 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button 
                                                    variant="secondary" 
                                                    size="sm" 
                                                    className="h-6 px-2 text-[10px] text-[#1a56db]"
                                                    onClick={() => alert(`Detail Citra: ${item.filename}\nHasil: ${item.prediction}\nConfidence: ${item.confidence}%`)}
                                                >
                                                    <Eye className="h-3 w-3 mr-1" /> Inspect
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard CNS Monitoring',
            href: dashboard(),
        },
    ],
};
