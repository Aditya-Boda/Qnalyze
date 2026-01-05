import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, query, where, orderBy, onSnapshot, limit } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";

export default function Dashboard() {
    const { currentUser } = useAuth();
    const [stats, setStats] = useState({
        total: 0,
        defects: 0,
        avgKernel: 0,
        avgCoherence: 0
    });
    const [recentLogs, setRecentLogs] = useState([]);

    useEffect(() => {
        if (!currentUser) return;

        const q = query(
            collection(db, "users", currentUser.uid, "analyses"),
            orderBy("analysisDate", "desc"),
            limit(20)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const docs = snapshot.docs.map(doc => doc.data());
            if (docs.length === 0) return;

            const totalCount = docs.length;
            const defectCount = docs.filter(d => d.result?.isDefect).length;
            const avgKernel = docs.reduce((acc, d) => acc + (d.result?.qsvm?.kernelOverlap || 0), 0) / totalCount;
            const avgCoherence = docs.reduce((acc, d) => acc + (d.result?.qsvm?.coherence || 0), 0) / totalCount;

            setStats({
                total: totalCount,
                defects: defectCount,
                avgKernel: avgKernel,
                avgCoherence: avgCoherence
            });

            setRecentLogs(docs.slice(0, 5).map(d => ({
                id: d.fileName,
                type: d.result.isDefect ? 'DEFECT' : 'NOMINAL',
                overlap: d.result.qsvm?.kernelOverlap || 0,
                time: d.analysisDate?.toDate?.() ? d.analysisDate.toDate().toLocaleTimeString() : 'RECENT'
            })));
        });

        return unsubscribe;
    }, [currentUser]);

    return (
        <div className="dashboard-view">
            <header className="header-section">
                <h1>Hybrid QSVM Operations</h1>
                <p>Mathematical Model: Second-Order Feature Expansion // V.2.0.4</p>
            </header>

            <div className="metrics-grid">
                <div className="metric-card">
                    <div className="metric-label">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><path d="M12 8v8m-4-4h8"></path></svg>
                        Total Samples
                    </div>
                    <div className="metric-value">{stats.total}</div>
                    <div className="metric-trend">active hilbert workspace</div>
                </div>

                <div className="metric-card">
                    <div className="metric-label">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
                        Avg Kernel Overlap
                    </div>
                    <div className="metric-value" style={{ color: 'var(--primary)' }}>{stats.avgKernel.toFixed(4)}</div>
                    <div className="metric-trend up">Similarity sensitivity high</div>
                </div>

                <div className="metric-card">
                    <div className="metric-label">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        Quantum Coherence
                    </div>
                    <div className="metric-value" style={{ color: 'var(--warning)' }}>{(stats.avgCoherence * 100).toFixed(1)}%</div>
                    <div className="metric-trend">Decoherence protection active</div>
                </div>

                <div className="metric-card">
                    <div className="metric-label">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>
                        Defect Detection
                    </div>
                    <div className="metric-value" style={{ color: 'var(--danger)' }}>{stats.defects}</div>
                    <div className="metric-trend">Triggered circuit collapse</div>
                </div>
            </div>

            <div className="content-grid">
                <div className="card-panel">
                    <h3 className="section-title">Quantum State Inference Log</h3>
                    <div className="quantum-terminal" style={{ height: '240px' }}>
                        {recentLogs.length === 0 ? (
                            <div className="terminal-line">AWAITING SYSTEM DATA...</div>
                        ) : (
                            recentLogs.map((log, i) => (
                                <div key={i} className={`terminal-line ${log.type === 'DEFECT' ? 'danger' : 'success'}`} style={{ borderBottom: '1px solid #1A232E', paddingBottom: '8px', marginBottom: '8px' }}>
                                    [{log.time}] INFERENCE_RESULT: {log.type} <br />
                                    &gt; ID: {log.id.slice(0, 16)}... <br />
                                    &gt; KERNEL_SIMILARITY: {log.overlap.toFixed(5)} <br />
                                    &gt; QSVM_CONFIDENCE: {log.type === 'DEFECT' ? 'HIGH' : 'STABLE'}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <h3 className="section-title">System Topology</h3>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, border: '1px solid var(--primary)', borderRadius: '50%', opacity: 0.3 }}></div>
                            <div style={{ position: 'absolute', top: '20px', left: '20px', right: '20px', bottom: '20px', border: '1px dashed var(--primary)', borderRadius: '50%', animation: 'spin 10s linear infinite' }}></div>
                            <div style={{ position: 'absolute', top: '50px', left: '50px', width: '20px', height: '20px', background: 'var(--primary)', borderRadius: '50%', boxShadow: '0 0 15px var(--primary)' }}></div>
                            <div style={{ position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)', width: '8px', height: '8px', background: 'var(--success)', borderRadius: '50%' }}></div>
                            <div style={{ position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)', width: '8px', height: '8px', background: 'var(--danger)', borderRadius: '50%' }}></div>
                        </div>
                    </div>
                    <div style={{ fontSize: '0.65rem', borderTop: '1px solid var(--border)', paddingTop: '1rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        WORKFLOW STATUS: OPTIMAL<br />
                        MEMORY USAGE: 12.4 GB/SEC<br />
                        HILBERT DEPTH: 1024
                    </div>
                </div>
            </div>

            <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
        </div>
    );
}
