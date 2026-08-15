import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { 
    FileText, 
    Trash2, 
    Filter, 
    Search, 
    Eye, 
    SlidersHorizontal, 
    X,
    Calendar,
    Award,
    Activity,
    Info,
    Check
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GMB_CATEGORIES, CATEGORY_COLORS, CATEGORY_TEXT_COLORS, CATEGORY_STROKE_COLORS } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { history, destroy } from '@/routes/classifications';

interface CnsClassification {
    id: number;
    filename: string;
    image_url?: string;
    prediction: string;
    confidence: number;
    created_at: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedClassifications {
    data: CnsClassification[];
    current_page: number;
    last_page: number;
    total: number;
    from: number;
    to: number;
    links: PaginationLink[];
}

interface HistoryProps {
    classifications: PaginatedClassifications;
    filters: {
        search?: string;
        prediction?: string;
        min_confidence?: string;
        max_confidence?: string;
        sort_by?: string;
        sort_order?: string;
    };
}

const ScanImage = ({ item, className = 'w-full h-32' }: { item: CnsClassification; className?: string }) => {
    const [error, setError] = useState(false);

    if (item.image_url && !error) {
        return (
            <div className={`relative ${className} bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center`}>
                <img
                    src={item.image_url}
                    alt={item.filename}
                    className="w-full h-full object-cover"
                    onError={() => setError(true)}
                />
                {/* Tech overlay for style */}
                <div className="absolute top-2 left-2 font-mono text-[8px] text-white bg-slate-950/70 px-1 py-0.5 rounded uppercase tracking-tighter">
                    Supabase Storage
                </div>
                <div className="absolute bottom-2 right-2 font-mono text-[9px] text-white bg-[#1a56db]/80 px-1.5 py-0.5 rounded font-bold">
                    CNS_{item.id}
                </div>
            </div>
        );
    }

    // Fallback to procedural SVG brain scan mockup
    const isTumor = item.prediction !== 'Normal';

    return (
        <div className={`relative ${className} bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center`}>
            {/* Tech grid background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:10px_10px] opacity-40"></div>

            {/* Scanner pulse overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#1a56db]/5 to-transparent animate-pulse pointer-events-none"></div>

            {/* SVG Brain MRI Mockup */}
            <svg className="w-20 h-20 text-slate-700 dark:text-slate-800" viewBox="0 0 100 100" fill="none">
                <path d="M50,15 C25,15 20,35 20,55 C20,75 35,85 50,85 C65,85 80,75 80,55 C80,35 75,15 50,15 Z" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3,3" />
                <path d="M50,20 C35,22 28,35 32,50 C35,62 42,70 50,80 C58,70 65,62 68,50 C72,35 65,22 50,20 Z" stroke="currentColor" strokeWidth="2" opacity="0.6" />
                <line x1="50" y1="20" x2="50" y2="80" stroke="currentColor" strokeWidth="1" strokeDasharray="2,2" opacity="0.5" />

                {isTumor && (
                    <g>
                        <circle
                            cx={item.id % 2 === 0 ? 38 : 62}
                            cy={item.id % 3 === 0 ? 45 : 55}
                            r="12"
                            fill={CATEGORY_COLORS[item.prediction]}
                            fillOpacity="0.25"
                            className="animate-pulse"
                        />
                        <circle
                            cx={item.id % 2 === 0 ? 38 : 62}
                            cy={item.id % 3 === 0 ? 45 : 55}
                            r="6"
                            fill={CATEGORY_COLORS[item.prediction]}
                            fillOpacity="0.5"
                        />
                        <line
                            x1={(item.id % 2 === 0 ? 38 : 62) - 18}
                            y1={item.id % 3 === 0 ? 45 : 55}
                            x2={(item.id % 2 === 0 ? 38 : 62) + 18}
                            y2={item.id % 3 === 0 ? 45 : 55}
                            stroke={CATEGORY_COLORS[item.prediction]}
                            strokeWidth="0.75"
                            opacity="0.8"
                        />
                        <line
                            x1={item.id % 2 === 0 ? 38 : 62}
                            y1={(item.id % 3 === 0 ? 45 : 55) - 18}
                            x2={item.id % 2 === 0 ? 38 : 62}
                            y2={(item.id % 3 === 0 ? 45 : 55) + 18}
                            stroke={CATEGORY_COLORS[item.prediction]}
                            strokeWidth="0.75"
                            opacity="0.8"
                        />
                    </g>
                )}
            </svg>

            <div className="absolute top-2 left-2 font-mono text-[8px] text-slate-500 uppercase tracking-tighter flex flex-col gap-0.5">
                <span>SYS_MR_SCAN</span>
                <span>T2_WEIGHTED</span>
            </div>

            <div className="absolute bottom-2 right-2 font-mono text-[9px] text-[#1a56db] font-bold">
                CNS_{item.id}
            </div>

            <div className="absolute left-0 w-full h-[1px] bg-blue-500/50 shadow-[0_0_8px_#3b82f6] animate-[scan_3s_ease-in-out_infinite]"></div>
        </div>
    );
};

export default function History({ classifications, filters }: HistoryProps) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [predictionFilter, setPredictionFilter] = useState(filters.prediction || 'All');
    const [minConfidence, setMinConfidence] = useState(filters.min_confidence || '');
    const [maxConfidence, setMaxConfidence] = useState(filters.max_confidence || '');
    const [sortBy, setSortBy] = useState(filters.sort_by || 'created_at');
    const [sortOrder, setSortOrder] = useState(filters.sort_order || 'desc');
    const [showFiltersMobile, setShowFiltersMobile] = useState(false);
    
    // Detail Modal State
    const [selectedItem, setSelectedItem] = useState<CnsClassification | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    // Delete Modal State
    const [itemToDelete, setItemToDelete] = useState<CnsClassification | null>(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);



    const recommendations: Record<string, string> = {
        'gmb 1': 'Glioma adalah tumor otak ganas yang berasal dari sel glial. Pasien disarankan untuk segera dirujuk ke spesialis onkologi saraf.',
        'gmb 2': 'Meningioma biasanya adalah tumor jinak yang berkembang di selaput otak. Disarankan konsultasi dengan ahli bedah saraf.',
        'gmb 3': 'Tumor Pituitari terletak di dasar otak dan memengaruhi hormon tubuh. Disarankan untuk merujuk pasien ke ahli endokrinologi.',
        'gmb 4': 'Tidak terdeteksi adanya pertumbuhan tumor atau kelainan pada Central Nervous System (CNS) berdasarkan pemindaian ini.',
        'gmb tri': 'GMB TRI merupakan varian jenis lain yang terdeteksi dari hasil pemindaian ini. Diperlukan konsultasi lebih lanjut dengan spesialis untuk evaluasi.',
    };
    const getRecommendation = (prediction: string) => {
        if (recommendations[prediction]) return recommendations[prediction];
        return 'Berdasarkan klasifikasi citra, terdeteksi pola yang sesuai dengan kategori ' + prediction + '. Disarankan untuk melakukan konsultasi lanjutan dengan dokter spesialis.';
    };

    const handleApplyFilters = () => {
        router.get(
            history().url,
            {
                search: searchTerm || undefined,
                prediction: predictionFilter !== 'All' ? predictionFilter : undefined,
                min_confidence: minConfidence || undefined,
                max_confidence: maxConfidence || undefined,
                sort_by: sortBy,
                sort_order: sortOrder,
            },
            {
                preserveState: true,
                replace: true,
            }
        );
        setShowFiltersMobile(false);
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setPredictionFilter('All');
        setMinConfidence('');
        setMaxConfidence('');
        setSortBy('created_at');
        setSortOrder('desc');

        router.get(history().url, {}, { preserveState: false });
        setShowFiltersMobile(false);
    };

    const handleDelete = () => {
        if (!itemToDelete) return;
        
        router.delete(destroy(itemToDelete.id).url, {
            onSuccess: () => {
                toast.success('Data klasifikasi berhasil dihapus.');
                setIsDeleteOpen(false);
                setItemToDelete(null);
            },
            onError: () => {
                toast.error('Gagal menghapus data.');
            }
        });
    };


    return (
        <>
            <Head title="Riwayat Klasifikasi CNS" />
            <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full animate-in fade-in duration-500">
                
                {/* Header Welcome */}
                <div className="flex justify-between items-center gap-4 pb-2">
                    <div>
                        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">
                            Arsip Kasus
                        </span>
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
                            Riwayat Klasifikasi
                        </h1>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <Button 
                            variant="outline" 
                            className="md:hidden flex items-center gap-2"
                            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
                        >
                            <SlidersHorizontal className="h-4 w-4" /> Filter
                        </Button>
                    </div>
                </div>

                {/* Filter Panel (Desktop View) */}
                <Card className="hidden md:block bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl overflow-visible">
                    <CardHeader className="px-5 py-4 border-b border-slate-50 dark:border-slate-800/80">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                                <Filter className="h-4 w-4 text-[#1a56db]" />
                                <span className="text-sm font-bold">Filter Pencarian & Data</span>
                            </div>
                            <div className="flex gap-2">
                                <Button size="sm" variant="ghost" className="h-8 text-xs font-semibold" onClick={handleResetFilters}>
                                    Reset
                                </Button>
                                <Button size="sm" className="h-8 bg-[#1a56db] text-white hover:bg-[#1a56db]/90 text-xs font-semibold px-4" onClick={handleApplyFilters}>
                                    Terapkan Filter
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
                        {/* Filename Search */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nama Berkas</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <Input 
                                    placeholder="Cari cns_..." 
                                    className="pl-9 bg-slate-50/50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 rounded-xl text-xs h-9" 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Category Prediction */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Prediksi Kategori</label>
                            <Select value={predictionFilter} onValueChange={setPredictionFilter}>
                                <SelectTrigger className="bg-slate-50/50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 rounded-xl text-xs h-9">
                                    <SelectValue placeholder="Semua Kategori" />
                                </SelectTrigger>
                                <SelectContent className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                                    <SelectItem value="All">Semua Kategori</SelectItem>
                                    {GMB_CATEGORIES.map(cat => (
                                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Confidence Slider */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Min. Confidence (%)</label>
                            <Input 
                                type="number"
                                min="0"
                                max="100"
                                placeholder="Min (Contoh: 80)"
                                className="bg-slate-50/50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 rounded-xl text-xs h-9"
                                value={minConfidence}
                                onChange={(e) => setMinConfidence(e.target.value)}
                            />
                        </div>

                        {/* Sorting */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Urutkan Berdasarkan</label>
                            <div className="flex gap-2">
                                <Select value={sortBy} onValueChange={setSortBy}>
                                    <SelectTrigger className="w-2/3 bg-slate-50/50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 rounded-xl text-xs h-9">
                                        <SelectValue placeholder="Tanggal" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                                        <SelectItem value="created_at">Tanggal</SelectItem>
                                        <SelectItem value="confidence">Confidence</SelectItem>
                                        <SelectItem value="filename">Nama File</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={sortOrder} onValueChange={setSortOrder}>
                                    <SelectTrigger className="w-1/3 bg-slate-50/50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 rounded-xl text-xs h-9">
                                        <SelectValue placeholder="Urutan" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                                        <SelectItem value="desc">Desc</SelectItem>
                                        <SelectItem value="asc">Asc</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Mobile Filter Panel */}
                {showFiltersMobile && (
                    <Card className="md:hidden bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-md rounded-2xl p-5 flex flex-col gap-4">
                        <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                            <span className="text-sm font-bold flex items-center gap-1"><Filter className="h-4 w-4" /> Filter Data</span>
                            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setShowFiltersMobile(false)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        
                        <div className="flex flex-col gap-3">
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Nama Berkas</label>
                                <Input 
                                    placeholder="Cari file..." 
                                    className="bg-slate-50/50 dark:bg-slate-800/20 rounded-xl text-xs h-9" 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Kategori</label>
                                <Select value={predictionFilter} onValueChange={setPredictionFilter}>
                                    <SelectTrigger className="bg-slate-50/50 dark:bg-slate-800/20 rounded-xl text-xs h-9">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">Semua Kategori</SelectItem>
                                        {GMB_CATEGORIES.map(cat => (
                                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Min Confidence (%)</label>
                                <Input 
                                    type="number"
                                    placeholder="Min: 0"
                                    className="bg-slate-50/50 dark:bg-slate-800/20 rounded-xl text-xs h-9"
                                    value={minConfidence}
                                    onChange={(e) => setMinConfidence(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="flex flex-col gap-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Urutkan</label>
                                    <Select value={sortBy} onValueChange={setSortBy}>
                                        <SelectTrigger className="bg-slate-50/50 dark:bg-slate-800/20 rounded-xl text-xs h-9">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="created_at">Tanggal</SelectItem>
                                            <SelectItem value="confidence">Confidence</SelectItem>
                                            <SelectItem value="filename">Nama File</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Urutan</label>
                                    <Select value={sortOrder} onValueChange={setSortOrder}>
                                        <SelectTrigger className="bg-slate-50/50 dark:bg-slate-800/20 rounded-xl text-xs h-9">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="desc">Desc</SelectItem>
                                            <SelectItem value="asc">Asc</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-slate-50 dark:border-slate-800">
                            <Button size="sm" variant="outline" className="w-1/2" onClick={handleResetFilters}>
                                Reset
                            </Button>
                            <Button size="sm" className="w-1/2 bg-[#1a56db] text-white" onClick={handleApplyFilters}>
                                Terapkan
                            </Button>
                        </div>
                    </Card>
                )}

                {/* Grid Content */}
                {classifications.data.length === 0 ? (
                    <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-12 text-center shadow-sm">
                        <div className="w-16 h-16 bg-blue-50 dark:bg-blue-950/20 text-[#1a56db] rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-100 dark:border-blue-900/30">
                            <Search className="h-6 w-6" />
                        </div>
                        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                            Hasil Klasifikasi Tidak Ditemukan
                        </h3>
                        <p className="text-slate-400 text-xs max-w-md mx-auto mt-2">
                            Coba atur ulang filter pencarian Anda, hapus kata kunci pencarian, atau buat klasifikasi baru.
                        </p>
                        <Button 
                            variant="outline" 
                            className="mt-6 font-semibold"
                            onClick={handleResetFilters}
                        >
                            Reset Semua Filter
                        </Button>
                    </Card>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {classifications.data.map((item) => (
                            <Card 
                                key={item.id} 
                                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 shadow-sm rounded-2xl overflow-hidden group hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                            >
                                <div className="p-4 flex flex-col gap-3">
                                    
                                    {/* Scan Visual Area */}
                                    <ScanImage item={item} className="w-full h-32" />

                                    {/* Filename and Meta */}
                                    <div className="flex flex-col gap-1 mt-1">
                                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold">
                                            <Calendar className="h-3 w-3" />
                                            <span>
                                                {new Date(item.created_at).toLocaleDateString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                        <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate" title={item.filename}>
                                            {item.filename}
                                        </h3>
                                    </div>

                                    {/* Prediction Category Badge */}
                                    <div className="flex justify-between items-center gap-2 pt-1 border-t border-slate-50 dark:border-slate-800/40">
                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${CATEGORY_TEXT_COLORS[item.prediction]}`}>
                                            {item.prediction}
                                        </span>
                                        <div className="flex items-baseline gap-0.5">
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 font-mono">
                                                {item.confidence}%
                                            </span>
                                            <span className="text-[8px] font-bold text-slate-400">conf</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Action Buttons */}
                                <div className="bg-slate-50/50 dark:bg-slate-800/20 px-4 py-2.5 border-t border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="h-8 text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 px-2.5 rounded-xl font-semibold"
                                        onClick={() => {
                                            setItemToDelete(item);
                                            setIsDeleteOpen(true);
                                        }}
                                    >
                                        <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Hapus
                                    </Button>

                                    <Button 
                                        size="sm" 
                                        className="h-8 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 px-3.5 rounded-xl text-xs font-semibold border-none"
                                        onClick={() => {
                                            setSelectedItem(item);
                                            setIsDetailOpen(true);
                                        }}
                                    >
                                        <Eye className="h-3.5 w-3.5 mr-1.5" /> Detail
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Pagination Controls */}
                {classifications.last_page > 1 && (
                    <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800/50 mt-4">
                        <div className="text-xs text-slate-400 font-semibold">
                            Menampilkan <span className="text-slate-600 dark:text-slate-300">{classifications.from}</span> sampai <span className="text-slate-600 dark:text-slate-300">{classifications.to}</span> dari <span className="text-slate-600 dark:text-slate-300">{classifications.total}</span> hasil
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                            {classifications.links.map((link, idx) => {
                                // Skip prev/next link label names parsing (just keep them as buttons)
                                const isPrev = link.label.includes('Prev');
                                const isNext = link.label.includes('Next');
                                
                                if (!link.url) {
                                    return (
                                        <span 
                                            key={idx} 
                                            className="px-3 py-1.5 text-xs text-slate-300 dark:text-slate-700 border border-slate-100 dark:border-slate-800 rounded-xl cursor-not-allowed font-medium select-none"
                                        >
                                            {isPrev ? 'Sebelumnya' : isNext ? 'Berikutnya' : link.label}
                                        </span>
                                    );
                                }

                                return (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        preserveState
                                        className={`px-3 py-1.5 text-xs rounded-xl border font-semibold transition-all duration-150 ${
                                            link.active 
                                                ? 'bg-[#1a56db] text-white border-[#1a56db] shadow-sm' 
                                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        {isPrev ? 'Sebelumnya' : isNext ? 'Berikutnya' : link.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Inspect Case Detail Modal */}
                <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
                    <DialogContent className="max-w-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
                        <DialogHeader>
                            <div className="flex items-center gap-2 mb-1">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${selectedItem ? CATEGORY_TEXT_COLORS[selectedItem.prediction] : ''}`}>
                                    {selectedItem?.prediction}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">ID: #{selectedItem?.id}</span>
                            </div>
                            <DialogTitle className="text-xl font-extrabold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                                <FileText className="h-5 w-5 text-[#1a56db]" /> Detail Pemeriksaan CNS
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-400 mt-1">
                                Rincian lengkap hasil interpretasi klasifikasi kecerdasan buatan (CNN)
                            </DialogDescription>
                        </DialogHeader>

                        {selectedItem && (
                            <div className="grid gap-6 mt-4 md:grid-cols-5">
                                {/* Left Side: Large Scan Visualization */}
                                <div className="md:col-span-2 flex flex-col gap-2">
                                    <ScanImage item={selectedItem} className="w-full aspect-square rounded-2xl" />
                                    <div className="text-center font-mono text-[9px] text-slate-400 font-bold bg-slate-50 dark:bg-slate-900/60 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">
                                        Citra Resonansi Magnetik (MRI)
                                    </div>
                                </div>

                                {/* Right Side: Technical Specs & Recommendation */}
                                <div className="md:col-span-3 flex flex-col gap-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                                            <span className="text-[9px] font-bold text-slate-400 uppercase block">Nama Berkas</span>
                                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 block truncate">
                                                {selectedItem.filename}
                                            </span>
                                        </div>
                                        <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                                            <span className="text-[9px] font-bold text-slate-400 uppercase block">Waktu Analisis</span>
                                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                                                {new Date(selectedItem.created_at).toLocaleDateString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Confidence level breakdown */}
                                    <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 flex flex-col gap-2">
                                        <div className="flex justify-between items-center text-xs font-semibold">
                                            <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1">
                                                <Award className="h-3.5 w-3.5 text-[#1a56db]" /> Confidence Tingkat Keyakinan
                                            </span>
                                            <span className="text-slate-900 dark:text-slate-100 font-bold font-mono">
                                                {selectedItem.confidence}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full rounded-full transition-all duration-700 ${CATEGORY_COLORS[selectedItem.prediction]}`}
                                                style={{ width: `${selectedItem.confidence}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-[9px] text-slate-400">
                                            *Nilai probabilitas didasarkan pada bobot klasifikasi lapisan keluaran softmax jaringan model AI.
                                        </span>
                                    </div>

                                    {/* Clinical Recommendation */}
                                    <div className="bg-blue-50/50 dark:bg-blue-950/20 p-4 rounded-2xl border border-blue-100/50 dark:border-blue-900/20 flex flex-col gap-2">
                                        <span className="text-xs font-bold text-[#1a56db] flex items-center gap-1.5">
                                            <Info className="h-4 w-4" /> Rekomendasi Tindak Lanjut Klinis
                                        </span>
                                        <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                                            {getRecommendation(selectedItem.prediction)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <DialogFooter className="mt-6 border-t border-slate-100 dark:border-slate-800/85 pt-4">
                            <Button 
                                className="bg-[#1a56db] text-white hover:bg-[#1a56db]/90 font-semibold px-6 rounded-xl"
                                onClick={() => setIsDetailOpen(false)}
                            >
                                <Check className="h-4 w-4 mr-1.5" /> Selesai Inspeksi
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Delete Confirmation Modal */}
                <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                    <DialogContent className="max-w-md bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
                        <DialogHeader>
                            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                                Hapus Berkas Klasifikasi?
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-400 mt-1">
                                Tindakan ini tidak dapat dibatalkan. Data riwayat untuk file berikut akan dihapus dari sistem secara permanen.
                            </DialogDescription>
                        </DialogHeader>

                        {itemToDelete && (
                            <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 my-2">
                                <div className="text-[10px] font-bold text-slate-400 uppercase">Nama File</div>
                                <div className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1 truncate">{itemToDelete.filename}</div>
                                <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/50">
                                    <div>
                                        <div className="text-[9px] font-bold text-slate-400 uppercase">Prediksi</div>
                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border inline-block mt-1 ${CATEGORY_TEXT_COLORS[itemToDelete.prediction]}`}>
                                            {itemToDelete.prediction}
                                        </span>
                                    </div>
                                    <div>
                                        <div className="text-[9px] font-bold text-slate-400 uppercase">Confidence</div>
                                        <div className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-1">{itemToDelete.confidence}%</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <DialogFooter className="mt-4 flex gap-2">
                            <Button 
                                variant="outline" 
                                className="w-1/2 rounded-xl font-semibold"
                                onClick={() => setIsDeleteOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button 
                                className="w-1/2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold border-none"
                                onClick={handleDelete}
                            >
                                Hapus Permanen
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

History.layout = (page: React.ReactNode) => {
    return page;
};

// Add layout config for breadcrumbs
History.layoutConfig = {
    breadcrumbs: [
        {
            title: 'Riwayat Klasifikasi',
            href: '/classifications',
        },
    ],
};
