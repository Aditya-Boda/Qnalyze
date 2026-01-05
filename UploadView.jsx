import React, { useState, useEffect, useRef } from "react";
import { storage, db } from "../firebase";
import { ref, uploadBytes } from "firebase/storage";
import { doc, onSnapshot } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";

export default function UploadView() {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [prediction, setPrediction] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [terminalLines, setTerminalLines] = useState([]);
    const [showHeatmap, setShowHeatmap] = useState(true);
    const { currentUser } = useAuth();
    const [activeSource, setActiveSource] = useState("upload");
    const terminalRef = useRef(null);

    // Auto-scroll terminal
    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [terminalLines]);

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFile(e.target.files[0]);
            setPrediction(null);
            setTerminalLines([]);
            setPreviewUrl(URL.createObjectURL(e.target.files[0]));
        }
    };

    const addTerminalLine = (line, type = "") => {
        setTerminalLines(prev => [...prev, { text: line, type }]);
    };

    const handleUpload = async () => {
        if (!file) return;

        try {
            setUploading(true);
            setPrediction(null);
            setTerminalLines([]);

            addTerminalLine("INITIALIZING PIXEL ANALYSIS ENGINE...", "success");

            const uniqueFileName = `${Date.now()}_${file.name}`;
            const storageRef = ref(storage, `uploads/${currentUser.uid}/${uniqueFileName}`);

            await uploadBytes(storageRef, file);
            addTerminalLine("LAYER 1: IMAGE BINARY TRANSFERRED.");
            addTerminalLine("LAYER 2: TRIGGERING SHARP FEATURE EXTRACTION...");

            const resultRef = doc(db, "users", currentUser.uid, "analyses", uniqueFileName);

            const unsubscribe = onSnapshot(resultRef, (docSnap) => {
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    if (data.status === "completed") {
                        const trace = data.result.qsvm.trace || [];
                        trace.forEach((line, i) => {
                            setTimeout(() => {
                                addTerminalLine(line, line.includes("RESULT") ? "success" : "");
                                if (i === trace.length - 1) {
                                    setPrediction(data);
                                    setUploading(false);
                                    if (data.result.heatmapUrl) {
                                        addTerminalLine("HILBERT HEATMAP GENERATED SUCCESSFULLY.", "success");
                                    }
                                }
                            }, i * 300);
                        });
                        unsubscribe();
                    }
                }
            });

        } catch (error) {
            console.error("Upload failed", error);
            addTerminalLine("SYSTEM ERROR: HILBERT SPACE COLLAPSE", "danger");
            setUploading(false);
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 400px) 1fr', gap: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="card-panel">
                    <h3 className="section-title">Acquisition Source</h3>
                    <div className="upload-dropzone" onClick={() => document.getElementById('file-input').click()}>
                        <input id="file-input" type="file" onChange={handleFileChange} accept="image/*" style={{ display: 'none' }} />
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="17 8 12 3 7 8"></polyline>
                            <line x1="12" y1="3" x2="12" y2="15"></line>
                        </svg>
                        <p style={{ fontWeight: '600', color: 'var(--text)', marginTop: '1rem' }}>
                            {file ? file.name : "Drag & drop or click to upload"}
                        </p>
                    </div>

                    <button
                        className="btn-primary"
                        style={{ width: '100%', marginTop: '1.5rem', height: '45px', justifyContent: 'center' }}
                        disabled={!file || uploading}
                        onClick={handleUpload}
                    >
                        {uploading ? "QSVM ANALYZING PIXELS..." : "START IMAGE ANALYSIS"}
                    </button>

                    <div className="quantum-terminal" ref={terminalRef}>
                        {terminalLines.length === 0 && <div className="terminal-line opacity-50">READY FOR IMAGE DATA...</div>}
                        {terminalLines.map((line, i) => (
                            <div key={i} className={`terminal-line ${line.type}`}>
                                {line.text}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card-panel">
                    <h3 className="section-title">Model Specifications</h3>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: '1.6', fontFamily: 'var(--font-mono)' }}>
                        TYPE: Hybrid QSVM v2.1<br />
                        EXTRACTION: Sharp Pixel Engine<br />
                        MAPPING: Second-Order Expansion<br />
                        DATASET: Real-time Feature Array
                    </div>
                </div>
            </div>

            <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', background: '#080C10', position: 'relative', overflow: 'hidden' }}>
                {!prediction && !uploading && !previewUrl && (
                    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.3 }}>
                        <div className="logo-icon" style={{ width: '64px', height: '64px', marginBottom: '1.5rem', background: 'transparent', border: '1px solid var(--primary)', borderRadius: '50%' }}>
                            <div style={{ width: '100%', height: '100%', borderRadius: '50%', border: '2px solid var(--primary)', animation: 'pulse 2s infinite' }}></div>
                        </div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', letterSpacing: '2px' }}>AWAITING PIXEL BUFFER</div>
                    </div>
                )}

                {(uploading || previewUrl) && !prediction && (
                    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ position: 'relative', width: '300px', height: '300px' }}>
                            <img src={previewUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px', filter: uploading ? 'grayscale(0.8) brightness(0.4)' : 'none' }} />
                            {uploading && (
                                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <div className="quantum-spinner"></div>
                                </div>
                            )}
                        </div>
                        {uploading && <div style={{ marginTop: '2rem', fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: 'var(--primary)', letterSpacing: '4px' }}>EXTRACTING CLASSICAL FEATURES...</div>}
                    </div>
                )}

                {prediction && (
                    <div style={{ width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>QSVM INFERENCE COMPLETE // ID_{prediction.fileName.slice(0, 8)}</div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {prediction.result.heatmapUrl && (
                                    <button
                                        onClick={() => setShowHeatmap(!showHeatmap)}
                                        style={{ fontSize: '0.65rem', background: showHeatmap ? 'var(--primary)' : 'transparent', color: showHeatmap ? 'black' : 'var(--primary)', border: '1px solid var(--primary)', padding: '4px 12px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                        HEATMAP {showHeatmap ? "ON" : "OFF"}
                                    </button>
                                )}
                                <div style={{ padding: '6px 16px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '800', background: prediction.result.isDefect ? 'var(--danger)' : 'var(--success)', color: 'black' }}>
                                    {prediction.result.isDefect ? "DEFECT CONFIRMED" : "NOMINAL STATE"}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            <div style={{ position: 'relative', border: `2px solid ${prediction.result.isDefect ? 'var(--danger)' : 'var(--success)'}`, borderRadius: '4px', overflow: 'hidden' }}>
                                <img src={previewUrl} style={{ width: '100%', display: 'block' }} />
                                {prediction.result.heatmapUrl && showHeatmap && (
                                    <img
                                        src={prediction.result.heatmapUrl}
                                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'fill', mixBlendMode: 'screen', opacity: 0.9, pointerEvents: 'none' }}
                                    />
                                )}
                                <div style={{ position: 'absolute', bottom: '10px', left: '10px', background: 'rgba(0,0,0,0.7)', padding: '4px 8px', fontSize: '0.6rem', border: '1px solid var(--border)', zIndex: 10 }}>
                                    KERNEL OVERLAP: {prediction.result.qsvm.kernelOverlap.toFixed(4)}
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div className="card-panel" style={{ padding: '1rem', background: '#0C1218' }}>
                                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginBottom: '8px' }}>MEASUREMENT PROBABILITY DISTRIBUTION</div>
                                    <div className="measurement-container">
                                        <div className="measurement-row">
                                            <div className="m-label">|1111></div>
                                            <div className="m-bar-bg"><div className="m-bar-fill" style={{ width: `${(prediction.result.qsvm.measurements["|1111>"] / 10).toFixed(1)}%`, background: 'var(--danger)' }}></div></div>
                                            <div className="m-value">{prediction.result.qsvm.measurements["|1111>"]}</div>
                                        </div>
                                        <div className="measurement-row">
                                            <div className="m-label">|0000></div>
                                            <div className="m-bar-bg"><div className="m-bar-fill" style={{ width: `${(prediction.result.qsvm.measurements["|0000>"] / 10).toFixed(1)}%`, background: 'var(--success)' }}></div></div>
                                            <div className="m-value">{prediction.result.qsvm.measurements["|0000>"]}</div>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="card-panel" style={{ padding: '0.75rem', background: '#0C1218', textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>CONFIDENCE</div>
                                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>{(prediction.result.confidence * 100).toFixed(1)}%</div>
                                    </div>
                                    <div className="card-panel" style={{ padding: '0.75rem', background: '#0C1218', textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>SEVERITY</div>
                                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: prediction.result.isDefect ? 'var(--warning)' : 'var(--success)', fontFamily: 'var(--font-mono)' }}>{prediction.result.severity.toFixed(4)}</div>
                                    </div>
                                </div>

                                <div className="card-panel" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle, #0F1721 0%, #080C10 100%)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                                        {prediction.result.isDefect
                                            ? "LOCALIZED ANOMALIES DETECTED IN HILBERT SPACE. HEATMAP RENDERING COMPLETED."
                                            : "HOMOGENEOUS QUANTUM STATE DETECTED. NO CRITICAL VARIANCES FOUND."}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                .quantum-spinner {
                    width: 60px; height: 60px;
                    border: 2px solid transparent;
                    border-top-color: var(--primary);
                    border-bottom-color: var(--primary);
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                @keyframes pulse {
                    0% { transform: scale(0.9); opacity: 0.5; }
                    50% { transform: scale(1.1); opacity: 0.8; }
                    100% { transform: scale(0.9); opacity: 0.5; }
                }
            `}</style>
        </div>
    );
}
