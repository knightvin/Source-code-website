import { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { 
    Brain, 
    UploadCloud, 
    Play, 
    RefreshCw, 
    Check, 
    AlertCircle, 
    ChevronRight, 
    FileImage,
    Sliders,
    Save,
    Eye,
    Activity
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GMB_CATEGORIES, CATEGORY_COLORS, CATEGORY_TEXT_COLORS, CATEGORY_STROKE_COLORS } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import classifications from '@/routes/classifications';

interface SamplePreset {
    id: number;
    name: string;
    filename: string;
    description: string;
    expectedPrediction: string;
    expectedConfidence: number;
    tumorX: number; // For mockup bounding box
    tumorY: number;
    tumorR: number;
}

export default function Predict() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [selectedPreset, setSelectedPreset] = useState<SamplePreset | null>(null);
    const [dragActive, setDragActive] = useState(false);
    
    // Simulation state
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisStep, setAnalysisStep] = useState(0);
    const [analysisProgress, setAnalysisProgress] = useState(0);
    
    // Result state
    const [result, setResult] = useState<{
        filename: string;
        prediction: string;
        confidence: number;
        tumorX?: number;
        tumorY?: number;
        tumorR?: number;
    } | null>(null);

    const presets: SamplePreset[] = [
        {
            id: 1,
            name: 'Data (gmb 1)',
            filename: 'mri_patient_glioma_scan.jpg',
            description: 'Pemindaian MRI T2-Weighted menunjukkan lesi intraparenkim lobus temporal kiri dengan edema perifokal.',
            expectedPrediction: 'gmb 1',
            expectedConfidence: 96.8,
            tumorX: 38,
            tumorY: 42,
            tumorR: 16
        },
        {
            id: 2,
            name: 'Data (gmb 2)',
            filename: 'mri_patient_meningioma_scan.jpg',
            description: 'Pemindaian MRI menunjukkan massa ekstra-aksial berbatas tegas di daerah falks serebri anterior dengan dural tail sign.',
            expectedPrediction: 'gmb 2',
            expectedConfidence: 94.2,
            tumorX: 62,
            tumorY: 35,
            tumorR: 14
        },
        {
            id: 3,
            name: 'MRI Pasien C (Pituitary Tumor)',
            filename: 'mri_patient_pituitary_scan.jpg',
            description: 'Pemindaian MRI menunjukkan pembesaran kelenjar hipofisis intraselar dengan ekstensi supraselar (macroadenoma).',
            expectedPrediction: 'gmb 3',
            expectedConfidence: 98.4,
            tumorX: 50,
            tumorY: 58,
            tumorR: 12
        },
        {
            id: 4,
            name: 'Data (gmb 4)',
            filename: 'mri_patient_normal_scan.jpg',
            description: 'Pemindaian MRI menunjukkan struktur anatomi otak normal tanpa tanda-tanda massa, lesi, atau edema abnormal.',
            expectedPrediction: 'gmb 4',
            expectedConfidence: 99.1,
            tumorX: 0,
            tumorY: 0,
            tumorR: 0
        }
    ];

    const analysisSteps = [
        'Mengunggah citra scan ke server...',
        'Inisialisasi arsitektur jaringan saraf tiruan...',
        'Melakukan segmentasi wilayah ROI (Region of Interest) otak...',
        'Mengekstrak fitur spasial (Convolutional layers)...',
        'Klasifikasi probabilitas (Softmax output)...'
    ];

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isAnalyzing) {
            // Increment progress bar and steps
            interval = setInterval(() => {
                setAnalysisProgress((prev) => {
                    const next = prev + 1.25;
                    if (next >= 100) {
                        clearInterval(interval);
                        setIsAnalyzing(false);
                        generateFinalResult();
                        return 100;
                    }
                    
                    // Update current description step based on progress
                    const stepIdx = Math.min(Math.floor(next / 20), analysisSteps.length - 1);
                    setAnalysisStep(stepIdx);
                    return next;
                });
            }, 80);
        }
        return () => clearInterval(interval);
    }, [isAnalyzing]);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('image/')) {
                setSelectedFile(file);
                setSelectedPreset(null);
                setResult(null);
            } else {
                toast.error('Berkas harus berupa gambar (JPEG/PNG).');
            }
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
            setSelectedPreset(null);
            setResult(null);
        }
    };

    const handleSelectPreset = (preset: SamplePreset) => {
        setSelectedPreset(preset);
        setSelectedFile(null);
        setResult(null);
    };

    const handleStartAnalysis = () => {
        if (!selectedFile && !selectedPreset) {
            toast.error('Silakan unggah gambar atau pilih salah satu sampel MRI terlebih dahulu.');
            return;
        }
        setIsAnalyzing(true);
        setAnalysisStep(0);
        setAnalysisProgress(0);
        setResult(null);
    };

    const generateFinalResult = () => {
        if (selectedPreset) {
            setResult({
                filename: selectedPreset.filename,
                prediction: selectedPreset.expectedPrediction,
                confidence: selectedPreset.expectedConfidence,
                tumorX: selectedPreset.tumorX,
                tumorY: selectedPreset.tumorY,
                tumorR: selectedPreset.tumorR
            });
            toast.success('Analisis selesai! Hasil berhasil dihitung.');
        } else if (selectedFile) {
            // Generate a realistic simulated prediction for custom uploaded file
            // Let's make it 40% Normal, 20% Glioma, 20% Meningioma, 20% Pituitary
            const outcomes: string[] = [
                'gmb 1', 'gmb 2', 'gmb 3', 'gmb 4', 'gmb 1'
            ];
            const randomOutcome = outcomes[Math.floor(Math.random() * outcomes.length)];
            const randomConfidence = Math.round((82.5 + Math.random() * 17) * 10) / 10;
            
            // Random tumor coordinate if abnormal
            const hasTumor = randomOutcome !== 'Normal';
            
            setResult({
                filename: selectedFile.name,
                prediction: randomOutcome,
                confidence: randomConfidence,
                tumorX: hasTumor ? 30 + Math.floor(Math.random() * 40) : undefined,
                tumorY: hasTumor ? 30 + Math.floor(Math.random() * 40) : undefined,
                tumorR: hasTumor ? 10 + Math.floor(Math.random() * 8) : undefined,
            });
            toast.success('Analisis selesai! Hasil berhasil dihitung.');
        }
    };

    const handleSaveResult = () => {
        if (!result) return;
        
        router.post(
            classifications.predict.store().url,
            {
                filename: result.filename,
                prediction: result.prediction,
                confidence: result.confidence
            },
            {
                onSuccess: () => {
                    toast.success('Hasil klasifikasi berhasil disimpan ke riwayat.');
                },
                onError: (errors) => {
                    console.error(errors);
                    toast.error('Gagal menyimpan hasil klasifikasi.');
                }
            }
        );
    };

    const handleReset = () => {
        setSelectedFile(null);
        setSelectedPreset(null);
        setResult(null);
        setAnalysisProgress(0);
        setAnalysisStep(0);
    };


    return (
        <>
            <Head title="Klasifikasi Mandiri CNS" />
            <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full animate-in fade-in duration-500">
                
                {/* Header Welcome */}
                <div className="flex justify-between items-center gap-4 pb-2">
                    <div>
                        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">
                            Laboratorium AI
                        </span>
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
                            Klasifikasi Mandiri
                        </h1>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-5">
                    {/* Left: Input Selection (Col 2) */}
                    <div className="lg:col-span-2 flex flex-col gap-6">
                        
                        {/* File Upload Zone */}
                        <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
                            <CardHeader className="p-5 pb-3">
                                <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100">Unggah Citra Pemindaian</CardTitle>
                                <CardDescription className="text-xs">Unggah berkas foto MRI kepala format PNG/JPEG</CardDescription>
                            </CardHeader>
                            <CardContent className="p-5 pt-0 flex flex-col gap-4">
                                <div 
                                    className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
                                        dragActive 
                                            ? 'border-[#1a56db] bg-blue-50/20 dark:bg-blue-950/10' 
                                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                    }`}
                                    onDragEnter={handleDrag}
                                    onDragOver={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDrop={handleDrop}
                                    onClick={() => document.getElementById('file-upload')?.click()}
                                >
                                    <input 
                                        type="file" 
                                        id="file-upload" 
                                        className="hidden" 
                                        accept="image/jpeg,image/jpg,image/png" 
                                        onChange={handleFileChange}
                                        disabled={isAnalyzing}
                                    />
                                    
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-[#1a56db] rounded-full border border-blue-100 dark:border-blue-900/30">
                                            <UploadCloud className="h-6 w-6" />
                                        </div>
                                        {selectedFile ? (
                                            <div className="mt-2 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 justify-center">
                                                <FileImage className="h-4 w-4 text-[#1a56db]" />
                                                <span className="truncate max-w-[200px]">{selectedFile.name}</span>
                                            </div>
                                        ) : (
                                            <>
                                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                                                    Tarik & Lepaskan berkas di sini
                                                </span>
                                                <span className="text-[10px] text-slate-400 block mt-0.5">
                                                    atau klik untuk menjelajah file lokal
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Presets Selection */}
                        <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden flex-1">
                            <CardHeader className="p-5 pb-3">
                                <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100">Gunakan Sampel Medis (Preset)</CardTitle>
                                <CardDescription className="text-xs">Uji performa model AI langsung menggunakan data siap pakai</CardDescription>
                            </CardHeader>
                            <CardContent className="p-5 pt-0 flex flex-col gap-3">
                                {presets.map((preset) => {
                                    const isSelected = selectedPreset?.id === preset.id;
                                    return (
                                        <div 
                                            key={preset.id}
                                            onClick={() => !isAnalyzing && handleSelectPreset(preset)}
                                            className={`p-3 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                                                isSelected 
                                                    ? 'border-[#1a56db] bg-blue-50/20 dark:bg-blue-950/10' 
                                                    : 'border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/30'
                                            } ${isAnalyzing ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <div className="flex flex-col gap-0.5">
                                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{preset.name}</span>
                                                <span className="text-[10px] text-slate-400 max-w-[220px] truncate block">{preset.description}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {isSelected && <Badge className="bg-[#1a56db] text-[9px] rounded-md px-1.5 font-bold h-5">Pilihan</Badge>}
                                                <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-700" />
                                            </div>
                                        </div>
                                    );
                                })}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Scan Visualization & Result (Col 3) */}
                    <div className="lg:col-span-3 flex flex-col gap-6">
                        <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden flex-1 flex flex-col">
                            <CardHeader className="p-5 pb-3 border-b border-slate-50 dark:border-slate-800/80">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <Activity className="h-4 w-4 text-[#1a56db]" />
                                        <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100">Layar Monitor & Analisis Citra</CardTitle>
                                    </div>
                                    <div className="flex gap-2">
                                        {(selectedFile || selectedPreset) && !isAnalyzing && (
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                className="h-7 text-[10px] font-semibold px-2.5 rounded-lg border-slate-200"
                                                onClick={handleReset}
                                            >
                                                Bersihkan
                                            </Button>
                                        )}
                                        <Button 
                                            size="sm" 
                                            className="h-7 bg-[#1a56db] hover:bg-[#1a56db]/90 text-white text-[10px] font-bold px-3 rounded-lg flex items-center gap-1"
                                            disabled={isAnalyzing || (!selectedFile && !selectedPreset)}
                                            onClick={handleStartAnalysis}
                                        >
                                            {isAnalyzing ? (
                                                <>
                                                    <RefreshCw className="h-3 w-3 animate-spin" /> Menganalisis...
                                                </>
                                            ) : result ? (
                                                <>
                                                    <Play className="h-3 w-3" /> Analisis Ulang
                                                </>
                                            ) : (
                                                <>
                                                    <Play className="h-3 w-3" /> Jalankan Model AI
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-5 flex-1 flex flex-col items-center justify-center min-h-[350px] relative">
                                
                                {/* Idle State */}
                                {!selectedFile && !selectedPreset && !isAnalyzing && !result && (
                                    <div className="text-center py-12 flex flex-col items-center justify-center gap-3">
                                        <div className="w-16 h-16 bg-slate-50 dark:bg-slate-850 text-slate-400 rounded-full flex items-center justify-center border border-slate-100 dark:border-slate-800">
                                            <Brain className="h-6 w-6" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-800 dark:text-slate-300 block">Monitor Siap</span>
                                        <p className="text-[10px] text-slate-400 max-w-[280px] leading-relaxed">
                                            Silakan pilih sampel preset medis di kolom kiri atau unggah citra scan MRI buatan Anda sendiri untuk melihat visualisasi deteksi.
                                        </p>
                                    </div>
                                )}

                                {/* Selected & Ready State / Analyzing State / Result State */}
                                {(selectedFile || selectedPreset || isAnalyzing || result) && (
                                    <div className="w-full flex flex-col md:flex-row gap-6 items-center">
                                        
                                        {/* Image Display Panel */}
                                        <div className="w-full max-w-[260px] aspect-square bg-slate-950 rounded-2xl border border-slate-800 p-4 flex items-center justify-center relative overflow-hidden flex-shrink-0">
                                            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:10px_10px] opacity-40"></div>
                                            
                                            {/* Diagnostic SVG Frame */}
                                            <svg className="w-40 h-40 text-slate-800" viewBox="0 0 100 100" fill="none">
                                                <path d="M50,15 C25,15 20,35 20,55 C20,75 35,85 50,85 C65,85 80,75 80,55 C80,35 75,15 50,15 Z" stroke="currentColor" strokeWidth="1.2" />
                                                <path d="M50,20 C35,22 28,35 32,50 C35,62 42,70 50,80 C58,70 65,62 68,50 C72,35 65,22 50,20 Z" stroke="currentColor" strokeWidth="1.8" opacity="0.4" />
                                                <line x1="50" y1="20" x2="50" y2="80" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2,2" opacity="0.3" />
                                                
                                                {/* Simulated Tumor Area Highlighted on Complete */}
                                                {result && result.prediction !== 'Normal' && result.tumorX && result.tumorY && result.tumorR && (
                                                    <g>
                                                        {/* Outer blinking target */}
                                                        <circle 
                                                            cx={result.tumorX} 
                                                            cy={result.tumorY} 
                                                            r={result.tumorR + 6} 
                                                            stroke={CATEGORY_STROKE_COLORS[result.prediction] || '#1a56db'} 
                                                            strokeWidth="0.75" 
                                                            strokeDasharray="2,2"
                                                            className="animate-[spin_6s_linear_infinite]"
                                                        />
                                                        {/* Bounding shape */}
                                                        <circle 
                                                            cx={result.tumorX} 
                                                            cy={result.tumorY} 
                                                            r={result.tumorR} 
                                                            fill={CATEGORY_STROKE_COLORS[result.prediction] || '#1a56db'} 
                                                            fillOpacity="0.25"
                                                            className="animate-pulse"
                                                        />
                                                        <circle 
                                                            cx={result.tumorX} 
                                                            cy={result.tumorY} 
                                                            r="4" 
                                                            fill={CATEGORY_STROKE_COLORS[result.prediction] || '#1a56db'} 
                                                        />
                                                        {/* Coordinates info text */}
                                                        <text 
                                                            x={result.tumorX + result.tumorR + 4} 
                                                            y={result.tumorY + 3} 
                                                            fill="#ffffff" 
                                                            fontSize="5" 
                                                            fontFamily="monospace"
                                                            fontWeight="bold"
                                                        >
                                                            {result.prediction.substring(0,3).toUpperCase()} ({result.tumorX},{result.tumorY})
                                                        </text>
                                                    </g>
                                                )}
                                            </svg>
                                            
                                            {/* Scanlines HUD Overlay */}
                                            <div className="absolute top-2.5 left-2.5 font-mono text-[7px] text-slate-500 uppercase tracking-tighter flex flex-col gap-0.5">
                                                <span>SCAN_MONITOR_ACTIVE</span>
                                                <span>SOURCE: {selectedPreset ? 'MOCKED_PRESET' : 'LOCAL_UPLOADER'}</span>
                                            </div>

                                            {isAnalyzing && (
                                                <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center p-4">
                                                    <div className="font-mono text-[8px] text-blue-400 font-bold mb-2">PROSES ANALYSIS...</div>
                                                    <div className="w-full bg-slate-900 border border-slate-800 rounded-full h-1.5 overflow-hidden max-w-[120px]">
                                                        <div className="bg-[#1a56db] h-full" style={{ width: `${analysisProgress}%` }}></div>
                                                    </div>
                                                    <div className="font-mono text-[7px] text-slate-500 mt-1">{Math.round(analysisProgress)}%</div>
                                                </div>
                                            )}

                                            {/* Laser line slider */}
                                            {isAnalyzing && (
                                                <div className="absolute left-0 w-full h-[1.5px] bg-[#1a56db] shadow-[0_0_10px_#2563eb] animate-[scan_2s_ease-in-out_infinite]"></div>
                                            )}
                                        </div>

                                        {/* HUD Log details on right of MRI */}
                                        <div className="flex-1 w-full flex flex-col gap-4 self-stretch justify-between">
                                            
                                            {/* State: Preparing / Simulating Upload */}
                                            {isAnalyzing && (
                                                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl p-4 flex-1 flex flex-col justify-center gap-3">
                                                    <div className="flex items-center gap-2">
                                                        <RefreshCw className="h-4 w-4 text-[#1a56db] animate-spin" />
                                                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Menjalankan Jaringan Saraf Tiruan</span>
                                                    </div>
                                                    <div className="flex flex-col gap-1.5 font-mono text-[10px] text-slate-400">
                                                        {analysisSteps.map((step, idx) => (
                                                            <div 
                                                                key={idx} 
                                                                className={`flex items-center gap-1.5 ${
                                                                    idx < analysisStep 
                                                                        ? 'text-emerald-500 font-bold' 
                                                                        : idx === analysisStep 
                                                                            ? 'text-blue-400 font-bold animate-pulse' 
                                                                            : 'text-slate-600 dark:text-slate-800'
                                                                }`}
                                                            >
                                                                {idx < analysisStep ? <Check className="h-3 w-3" /> : <div className="h-1.5 w-1.5 rounded-full bg-current"></div>}
                                                                <span>{step}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* State: Ready but not analyzed yet */}
                                            {!isAnalyzing && !result && (
                                                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl p-5 flex-1 flex flex-col justify-center gap-3">
                                                    <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                                                        <Sliders className="h-4 w-4 text-[#1a56db]" />
                                                        <span className="text-xs font-bold">Metadata Citra</span>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-3 text-[10px]">
                                                        <div>
                                                            <span className="text-slate-400 block uppercase font-semibold">Nama File</span>
                                                            <span className="text-slate-700 dark:text-slate-200 font-bold block truncate max-w-[120px]">
                                                                {selectedPreset ? selectedPreset.filename : selectedFile?.name}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-slate-400 block uppercase font-semibold">Sumber Data</span>
                                                            <span className="text-slate-700 dark:text-slate-200 font-bold block">
                                                                {selectedPreset ? 'MRI Contoh Medis' : 'File Unggahan'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="mt-2 text-[10px] text-slate-400 bg-blue-50/40 dark:bg-blue-950/10 p-2.5 rounded-xl border border-blue-100/50 dark:border-blue-900/10">
                                                        *Klik tombol <strong>"Jalankan Model AI"</strong> di sudut kanan atas untuk mengumpankan citra ini ke jaringan model AI.
                                                    </div>
                                                </div>
                                            )}

                                            {/* State: Result Completed */}
                                            {!isAnalyzing && result && (
                                                <div className="flex flex-col gap-4 flex-1 justify-between">
                                                    <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl p-4 flex flex-col gap-3">
                                                        <div>
                                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Prediksi Model</span>
                                                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-block mt-1 ${CATEGORY_TEXT_COLORS[result.prediction]}`}>
                                                                {result.prediction}
                                                            </span>
                                                        </div>
                                                        
                                                        <div>
                                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Tingkat Keyakinan (Confidence)</span>
                                                            <div className="flex justify-between items-center text-xs font-bold font-mono text-slate-800 dark:text-slate-100 mt-1">
                                                                <span>{result.confidence}%</span>
                                                            </div>
                                                            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-1.5">
                                                                <div 
                                                                    className={`h-full rounded-full ${
                                                                        CATEGORY_COLORS[result.prediction] || 'bg-slate-500'
                                                                    }`}
                                                                    style={{ width: `${result.confidence}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Actions for results */}
                                                    <div className="flex gap-2">
                                                        <Button 
                                                            variant="outline" 
                                                            className="w-1/3 rounded-xl text-xs font-semibold"
                                                            onClick={handleReset}
                                                        >
                                                            Coba Lagi
                                                        </Button>
                                                        <Button 
                                                            className="w-2/3 bg-[#1a56db] hover:bg-[#1a56db]/90 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border-none"
                                                            onClick={handleSaveResult}
                                                        >
                                                            <Save className="h-4 w-4" /> Simpan ke Riwayat
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}

                                        </div>

                                    </div>
                                )}

                            </CardContent>
                        </Card>
                    </div>
                </div>

            </div>
        </>
    );
}

Predict.layout = (page: React.ReactNode) => {
    return page;
};

Predict.layoutConfig = {
    breadcrumbs: [
        {
            title: 'Klasifikasi Mandiri',
            href: '/predict',
        },
    ],
};
