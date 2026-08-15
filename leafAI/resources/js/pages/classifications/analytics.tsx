import { Head } from '@inertiajs/react';
import { 
    Activity, 
    TrendingUp, 
    Award, 
    BarChart3,
    CheckCircle,
    Percent,
    AlertCircle,
    Info,
    Calendar
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GMB_CATEGORIES, CATEGORY_COLORS, CATEGORY_TEXT_COLORS, CATEGORY_STROKE_COLORS } from '@/lib/utils';

interface MetricData {
    total_images: number;
    avg_confidence: number;
    avg_confidence_by_prediction: Record<string, number>;
    counts_by_prediction: Record<string, number>;
}

interface TimelineItem {
    date: string;
    count: number;
}

interface ClassMetric {
    precision: number;
    recall: number;
    f1: number;
}

interface ModelMetrics {
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    confidence_threshold?: number;
    class_metrics: Record<string, ClassMetric>;
}

interface AnalyticsProps {
    metrics: MetricData;
    timeline: TimelineItem[];
    confusion_matrix: Record<string, Record<string, number>>;
    model_metrics: ModelMetrics;
}

export default function Analytics({ metrics, timeline, confusion_matrix, model_metrics }: AnalyticsProps) {
    


    const renderTimelineChart = () => {
        const width = 500;
        const height = 150;
        const padding = 30;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        const maxCount = Math.max(...timeline.map(d => d.count), 1);

        const points = timeline.map((d, index) => {
            const x = padding + (index / (timeline.length - 1)) * chartWidth;
            const percent = d.count / maxCount;
            const y = height - padding - percent * chartHeight;
            return { x, y, count: d.count, label: d.date };
        });

        const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
        const areaPath = points.length > 0 
            ? `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
            : '';

        return (
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                <defs>
                    <linearGradient id="timelineGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1a56db" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#1a56db" stopOpacity="0.0" />
                    </linearGradient>
                </defs>
                <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#e2e8f0" strokeDasharray="3,3" className="stroke-slate-200 dark:stroke-slate-800" />
                <line x1={padding} y1={padding + chartHeight / 2} x2={width - padding} y2={padding + chartHeight / 2} stroke="#e2e8f0" strokeDasharray="3,3" className="stroke-slate-200 dark:stroke-slate-800" />
                <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#cbd5e1" className="stroke-slate-300 dark:stroke-slate-700" />

                {/* Y Axis labels */}
                <text x={padding - 8} y={padding + 4} textAnchor="end" fontSize="9" className="fill-slate-400 font-bold font-mono">{maxCount}</text>
                <text x={padding - 8} y={padding + chartHeight / 2 + 4} textAnchor="end" fontSize="9" className="fill-slate-400 font-bold font-mono">{Math.round(maxCount / 2)}</text>
                <text x={padding - 8} y={height - padding + 4} textAnchor="end" fontSize="9" className="fill-slate-400 font-bold font-mono">0</text>

                {areaPath && <path d={areaPath} fill="url(#timelineGradient)" />}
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
                            className="fill-slate-700 dark:fill-slate-300 font-extrabold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                        >
                            {p.count} kasus
                        </text>
                        <text 
                            x={p.x} 
                            y={height - padding + 15} 
                            textAnchor="middle" 
                            fontSize="8" 
                            className="fill-slate-400 font-bold"
                        >
                            {p.label}
                        </text>
                    </g>
                ))}
            </svg>
        );
    };

    return (
        <>
            <Head title="Analisis & Performa Model CNS" />
            <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full animate-in fade-in duration-500">
                
                {/* Header Welcome */}
                <div className="flex justify-between items-center gap-4 pb-2">
                    <div>
                        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">
                            Evaluasi Sistem
                        </span>
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
                            Analisis & Performa
                        </h1>
                    </div>
                </div>

                {/* Model Validation Performance Cards */}
                <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl p-5 flex flex-col justify-between min-h-[90px] relative overflow-hidden">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                            Akurasi Global (Accuracy)
                        </span>
                        <div className="flex items-baseline justify-between mt-2">
                            <span className="text-2xl font-extrabold text-[#1a56db]">
                                {model_metrics.accuracy}%
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">Riwayat Data</span>
                        </div>
                    </Card>

                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl p-5 flex flex-col justify-between min-h-[90px] relative overflow-hidden">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                            Presisi Makro (Precision)
                        </span>
                        <div className="flex items-baseline justify-between mt-2">
                            <span className="text-2xl font-extrabold text-blue-600 dark:text-blue-500">
                                {model_metrics.precision}%
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">Macro Avg</span>
                        </div>
                    </Card>

                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl p-5 flex flex-col justify-between min-h-[90px] relative overflow-hidden">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                            Sensitivitas Makro (Recall)
                        </span>
                        <div className="flex items-baseline justify-between mt-2">
                            <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-500">
                                {model_metrics.recall}%
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">Macro Avg</span>
                        </div>
                    </Card>

                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl p-5 flex flex-col justify-between min-h-[90px] relative overflow-hidden">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                            F1-Score Makro
                        </span>
                        <div className="flex items-baseline justify-between mt-2">
                            <span className="text-2xl font-extrabold text-violet-600 dark:text-violet-500">
                                {model_metrics.f1_score}%
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">Harmonic Mean</span>
                        </div>
                    </Card>
                </div>

                <div className="flex items-start gap-2.5 bg-sky-50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/30 rounded-xl px-4 py-3">
                    <Info className="h-4 w-4 text-sky-600 dark:text-sky-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-sky-700 dark:text-sky-300 leading-relaxed">
                        Metrik dihitung dari <strong>{metrics.total_images}</strong> kasus riwayat.
                        Prediksi dengan confidence ≥ <strong>{model_metrics.confidence_threshold ?? 90}%</strong> dianggap benar
                        (estimasi kinerja dari data aktual, dapat diubah lewat parameter <code className="font-mono">confidence_threshold</code>).
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    
                    {/* Confusion Matrix Card */}
                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-sidebar-border shadow-sm rounded-2xl overflow-hidden">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                                <Percent className="h-4 w-4 text-[#1a56db]" /> Matriks Kebingungan (Confusion Matrix)
                            </CardTitle>
                            <CardDescription className="text-xs">Estimasi kinerja model dari data riwayat: prediksi dengan confidence ≥ ambang dianggap benar, kesalahan didistribusikan ke kelas lain</CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 pb-5 pt-2">
                            <div className="overflow-x-auto mt-2">
                                <table className="w-full text-xs font-semibold text-center border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 uppercase tracking-wider">
                                            <th className="py-2.5 px-3 text-left">Aktual \ Prediksi</th>
                                            {GMB_CATEGORIES.map(c => (
                                                <th key={c} className="py-2.5 px-2">{c}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                                        {GMB_CATEGORIES.map((actualClass) => (
                                            <tr key={actualClass} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                                                <td className="py-3 px-3 text-left font-bold text-slate-700 dark:text-slate-300">{actualClass}</td>
                                                {GMB_CATEGORIES.map((predictedClass) => {
                                                    const value = confusion_matrix[actualClass]?.[predictedClass] || 0;
                                                    const isDiagonal = actualClass === predictedClass;
                                                    return (
                                                        <td 
                                                            key={predictedClass} 
                                                            className={`py-3 px-2 font-mono text-xs ${
                                                                isDiagonal 
                                                                    ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-100 dark:border-emerald-900/20' 
                                                                    : 'text-slate-400 dark:text-slate-600'
                                                            }`}
                                                        >
                                                            {value}%
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Class specific metrics table */}
                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-sidebar-border shadow-sm rounded-2xl overflow-hidden">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                                <Award className="h-4 w-4 text-[#1a56db]" /> Metrik per Kategori CNS
                            </CardTitle>
                            <CardDescription className="text-xs">Estimasi presisi, recall, dan F1 per kelas dari data riwayat</CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 pb-5 pt-2">
                            <div className="overflow-x-auto mt-2">
                                <table className="w-full text-xs text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                                            <th className="py-2.5 px-3">Kategori</th>
                                            <th className="py-2.5 px-2">Presisi</th>
                                            <th className="py-2.5 px-2">Sensitivitas (Recall)</th>
                                            <th className="py-2.5 px-2">F1-Score</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                                        {GMB_CATEGORIES.map((classLabel) => {
                                            const classStat = model_metrics.class_metrics[classLabel] || { precision: 0, recall: 0, f1: 0 };
                                            return (
                                                <tr key={classLabel} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                                                    <td className="py-3 px-3 font-bold text-slate-700 dark:text-slate-300">
                                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${CATEGORY_TEXT_COLORS[classLabel]}`}>
                                                            {classLabel}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-2 font-mono font-bold text-slate-600 dark:text-slate-300">{classStat.precision}%</td>
                                                    <td className="py-3 px-2 font-mono font-bold text-slate-600 dark:text-slate-300">{classStat.recall}%</td>
                                                    <td className="py-3 px-2 font-mono font-bold text-[#1a56db] dark:text-blue-400">{classStat.f1}%</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    
                    {/* Database distribution */}
                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-sidebar-border shadow-sm rounded-2xl">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                                <BarChart3 className="h-4 w-4 text-[#1a56db]" /> Rerata Confidence per Kelas Database
                            </CardTitle>
                            <CardDescription className="text-xs">Rata-rata akurasi tingkat keyakinan (confidence) dari database riwayat</CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 pb-5 pt-2 flex flex-col gap-4">
                            {GMB_CATEGORIES.map((category) => {
                                const avgConf = metrics.avg_confidence_by_prediction[category] || 0.0;
                                const count = metrics.counts_by_prediction[category] || 0;
                                
                                return (
                                    <div key={category} className="flex flex-col gap-1">
                                        <div className="flex justify-between items-center text-xs font-semibold">
                                            <span className="text-slate-700 dark:text-slate-300">{category} ({count} kasus)</span>
                                            <span className="text-slate-500 font-mono">{avgConf}%</span>
                                        </div>
                                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full rounded-full transition-all duration-500 ${CATEGORY_COLORS[category]}`}
                                                style={{ width: `${avgConf}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>

                    {/* Timeline Line Chart */}
                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-sidebar-border shadow-sm rounded-2xl">
                        <CardHeader className="px-5 pt-5 pb-2">
                            <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 text-[#1a56db]" /> Tren Volume Kasus (7 Hari Terakhir)
                            </CardTitle>
                            <CardDescription className="text-xs">Volume citra yang diproses per hari di dalam basis data</CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 pb-5 pt-2 flex items-center justify-center">
                            {renderTimelineChart()}
                        </CardContent>
                    </Card>
                </div>


            </div>
        </>
    );
}

Analytics.layout = (page: React.ReactNode) => {
    return page;
};

Analytics.layoutConfig = {
    breadcrumbs: [
        {
            title: 'Analisis & Performa',
            href: '/analytics',
        },
    ],
};
