import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, X, MessageCircle, Image as ImageIcon, BookOpen, GraduationCap, FileText, BarChart, Calendar, Sun, Moon, HelpCircle, UploadCloud, Play, CheckCircle, Search, Clock, List, Brain, CreditCard, Network, Sparkles } from 'lucide-react';
import MindMap from '../features/MindMap';
import Flashcards from '../features/Flashcards';

const FEATURES_LIST = [
    { name: 'AI Avatar', icon: MessageCircle },
    { name: 'Notes Generator', icon: FileText },
    { name: 'Exam Preparation', icon: GraduationCap },
    { name: 'Performance Analysis', icon: BarChart },
    { name: 'Study Planner', icon: Calendar },
];

const AIAvatarView = () => {
    const [inputMessage, setInputMessage] = useState('');
    const [messages, setMessages] = useState([
        { isAi: true, text: "Hello! I'm your AI Neural Assistant. How can I help you today?" }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = React.useRef(null);

    const handleSendMessage = async () => {
        if (!inputMessage.trim() || isLoading) return;
        const userMsg = { isAi: false, text: inputMessage };
        const question = inputMessage;
        setMessages(prev => [...prev, userMsg]);
        setInputMessage('');
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:5000/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question }),
            });
            const data = await response.json();
            const ragAnswer = data.answer || '';

            // If RAG has no context yet, fall back to GPT general answer
            if (!ragAnswer || ragAnswer === 'Not found in uploaded material.') {
                const fallback = await fetch('http://localhost:5000/generate_notes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ topic: question }),
                });
                // We only want a plain text answer, not a mind map
                // Use the generate_notes endpoint just to get flash cards summary as text
                const aiRes = await fetch('http://localhost:5000/ask_general', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ question }),
                });
                if (aiRes.ok) {
                    const aiData = await aiRes.json();
                    setMessages(prev => [...prev, { isAi: true, text: aiData.answer || "I couldn't find an answer. Please upload a relevant document first." }]);
                } else {
                    setMessages(prev => [...prev, { isAi: true, text: "No document uploaded yet. Please upload a PDF using the Upload button, then ask your question!" }]);
                }
            } else {
                setMessages(prev => [...prev, { isAi: true, text: ragAnswer }]);
            }
        } catch (error) {
            console.error('Error:', error);
            setMessages(prev => [...prev, { isAi: true, text: "Backend is offline. Please start the Flask server and try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        setMessages(prev => [...prev, { isAi: true, text: `Uploading and indexing "${file.name}"...` }]);

        try {
            const response = await fetch('http://localhost:5000/upload', {
                method: 'POST',
                body: formData,
            });
            await response.json();
            setMessages(prev => [...prev, { isAi: true, text: `Successfully indexed "${file.name}". You can now ask questions about it!` }]);
        } catch (error) {
            console.error('Upload Error:', error);
            setMessages(prev => [...prev, { isAi: true, text: "Failed to upload document. Please try again." }]);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div className="flex flex-col h-full max-w-5xl mx-auto w-full gap-4">
            {/* Top Cards Grid - Compact Version */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0">
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-row items-center justify-center p-4 bg-white border border-gray-100 rounded-[24px] shadow-sm hover:border-brand-primary/30 hover:shadow-lg transition-all duration-300 gap-4 group"
                >
                    <div className="bg-brand-primary/5 p-3 rounded-2xl text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-all duration-500">
                        <UploadCloud className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                        <h4 className="text-sm font-black text-brand-text leading-tight">Upload Notebook</h4>
                        <p className="text-[10px] text-brand-muted font-medium uppercase tracking-wider">Add Context</p>
                    </div>
                </button>

                <div className="flex flex-row items-center px-6 py-4 bg-gradient-to-r from-brand-primary/5 to-transparent rounded-[24px] border border-brand-primary/10 shadow-inner relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-brand-primary/5 rounded-bl-full -mr-4 -mt-4"></div>
                    <div className="flex items-center gap-4 relative z-10">
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-md border-2 border-white">
                            <img src="https://api.dicebear.com/7.x/bottts/svg?seed=Avatar" className={`w-7 h-7 ${isLoading ? 'animate-bounce' : 'animate-pulse'}`} alt="Avatar" />
                        </div>
                        <div>
                            <h4 className="text-sm font-black text-brand-primary tracking-tight">Neural Assistant</h4>
                            <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                <p className="text-[9px] text-brand-muted font-black uppercase tracking-[0.1em]">Active</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Chat/Output Area */}
            <div className="bg-white rounded-[40px] p-6 flex-1 border border-gray-100 shadow-2xl shadow-brand-primary/5 flex flex-col relative overflow-hidden min-h-0">
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-brand-primary/[0.03] to-transparent pointer-events-none z-0"></div>
                
                {/* Session Header Badge */}
                <div className="flex items-center justify-center mb-4 relative z-20 pt-2 shrink-0">
                    <div className="px-6 py-2 bg-white/90 backdrop-blur-md rounded-full border border-brand-primary/10 shadow-sm flex items-center gap-3">
                        <div className="flex gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-bounce"></span>
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-bounce [animation-delay:0.2s]"></span>
                        </div>
                        <span className="text-[11px] uppercase font-black tracking-[0.25em] text-brand-primary">AI Neural Link</span>
                    </div>
                </div>

                {/* Message Feed - ensure scrolling and full visibility */}
                <div className="flex-1 overflow-y-auto space-y-4 px-4 pb-2 relative z-10 scrollbar-hide flex flex-col pt-4">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex ${msg.isAi ? 'justify-start' : 'justify-end'} animate-slide-up`}>
                            <div className={`max-w-[85%] p-4 rounded-[28px] text-sm font-medium leading-relaxed shadow-sm ${
                                msg.isAi 
                                ? 'bg-gray-50 border border-gray-100 text-brand-text rounded-tl-none' 
                                : 'bg-brand-primary text-white rounded-tr-none'
                            }`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-gray-50 border border-gray-100 p-4 rounded-[24px] rounded-tl-none shadow-sm">
                                <div className="flex gap-1">
                                    <div className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                    <div className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Input Field Area */}
                <div className="mt-4 relative z-20 w-full flex items-center shadow-xl rounded-full bg-white border-2 border-brand-primary/10 p-2 focus-within:border-brand-primary/30 transition-all shrink-0">
                    <input type="file" ref={fileInputRef} className="hidden" accept=".pdf" onChange={handleFileUpload} />
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="p-3 text-brand-primary/60 hover:text-brand-primary hover:bg-brand-primary/5 rounded-full transition-colors ml-1 disabled:opacity-50"
                        title="Add Document"
                    >
                        <UploadCloud className={`w-5 h-5 ${isUploading ? 'animate-bounce' : ''}`} />
                    </button>
                    <div className="h-6 w-[1.5px] bg-brand-primary/10 mx-2"></div>
                    <input 
                        type="text" 
                        placeholder={isUploading ? "Indexing context..." : "Enter your query..."} 
                        className="flex-1 outline-none bg-transparent px-2 text-sm text-brand-text font-bold placeholder:text-brand-text/30"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        disabled={isUploading}
                    />
                    <button 
                        onClick={handleSendMessage}
                        disabled={isLoading || isUploading}
                        className="bg-brand-primary text-white px-8 py-3 rounded-full text-sm font-black shadow-lg hover:shadow-brand-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 ml-2 disabled:opacity-50"
                    >
                        ASK <Play className="w-3 h-3 fill-current ml-1" />
                    </button>
                </div>
            </div>
        </div>
    );
};

const NotesGeneratorView = () => {
    const [topic, setTopic] = useState('');
    const [format, setFormat] = useState('Mind Map');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleGenerate = async () => {
        if (!topic.trim()) return;

        setIsLoading(true);
        setResult(null);
        try {
            const response = await fetch('http://localhost:5000/generate_notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, format })
            });
            const data = await response.json();
            setResult(data);
        } catch (error) {
            console.error('Error generating notes:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full max-w-4xl mx-auto w-full gap-8">
            {!result ? (
                <div className="flex flex-col gap-8">
                    <div className="bg-white rounded-[24px] border border-gray-100 p-6 shadow-sm">
                        <label className="text-sm font-bold text-brand-text mb-2 block tracking-tight">What topic do you want to master?</label>
                        <div className="flex gap-4">
                            <input 
                                type="text" 
                                placeholder="e.g. Quantum Physics, French Revolution, Human Heart..." 
                                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 text-sm focus:outline-none focus:border-brand-primary transition-all text-brand-text font-black placeholder:font-medium placeholder:text-gray-300" 
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                            />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-[11px] font-black text-brand-muted uppercase tracking-[0.2em] mb-4 text-center">Select Intelligence Format</h3>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { name: 'Mind Map', icon: Network, color: 'text-purple-500', desc: 'Visual tree' },
                                { name: 'Flash Cards', icon: CreditCard, color: 'text-amber-500', desc: 'Active recall' },
                            ].map((fmt, i) => (
                                <button 
                                    key={i} 
                                    onClick={() => setFormat(fmt.name)}
                                    className={`flex flex-col items-center justify-center p-5 rounded-3xl transition-all gap-2 border-2 ${
                                        format === fmt.name 
                                        ? 'bg-brand-primary/5 border-brand-primary shadow-xl shadow-brand-primary/10' 
                                        : 'bg-white border-gray-100 hover:border-gray-200'
                                    }`}
                                >
                                    <fmt.icon className={`w-8 h-8 ${fmt.color}`} />
                                    <span className={`text-[11px] font-black uppercase tracking-wider mt-1 ${format === fmt.name ? 'text-brand-primary' : 'text-gray-500'}`}>{fmt.name}</span>
                                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{fmt.desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                    <button 
                        onClick={handleGenerate}
                        disabled={isLoading || !topic.trim()}
                        className="w-full bg-brand-primary text-white py-5 rounded-2xl font-black text-lg shadow-xl hover:shadow-2xl hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-4"
                    >
                        {isLoading ? (
                            <>
                                <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                                <span className="uppercase tracking-[0.2em]">Synthesizing...</span>
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-5 h-5 fill-current" />
                                <span className="uppercase tracking-[0.2em]">Generate Intelligence</span>
                            </>
                        )}
                    </button>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl flex items-center gap-3">
                            <Brain className="w-5 h-5 text-blue-500" />
                            <p className="text-[11px] text-blue-800 font-bold leading-tight">AI-powered structuring for deep conceptual mastery</p>
                        </div>
                        <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl flex items-center gap-3">
                            <Clock className="w-5 h-5 text-amber-500" />
                            <p className="text-[11px] text-amber-800 font-bold leading-tight">Optimized for rapid recall and exam preparation</p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col gap-6 animate-slide-up">
                    <div className="flex items-center justify-between bg-white p-4 rounded-[24px] border border-gray-100 shadow-sm mb-4">
                        <button onClick={() => setResult(null)} className="text-xs font-black text-brand-primary hover:bg-brand-primary/5 px-4 py-2 rounded-full border border-brand-primary/20 transition-all flex items-center gap-2">
                            <ChevronLeft className="w-4 h-4" /> RE-GENERATE
                        </button>
                        <h2 className="text-sm font-black text-brand-text tracking-tighter uppercase mr-4">
                            Topic: <span className="text-brand-primary">{result.topic}</span>
                        </h2>
                    </div>
                    
                    <div className="min-h-[400px]">
                        {format === 'Mind Map' && <MindMap data={result.mind_map} />}
                        {format === 'Flash Cards' && <Flashcards cards={result.flashcards} />}
                        {(format !== 'Mind Map' && format !== 'Flash Cards') && (
                            <div className="bg-white rounded-[40px] p-20 border border-gray-100 shadow-lg text-center flex flex-col items-center justify-center">
                                <div className="p-8 bg-brand-primary/5 rounded-full mb-8">
                                    <FileText className="w-20 h-20 text-brand-primary opacity-40" />
                                </div>
                                <h3 className="text-2xl font-black text-brand-text mb-4 tracking-tight">{format} Ready</h3>
                                <p className="text-brand-muted max-w-sm mb-10 font-medium">Your academic {format} has been synthezied and is ready for offline study.</p>
                                <button className="bg-brand-primary text-white px-12 py-4 rounded-2xl font-black shadow-xl hover:scale-105 transition-transform flex items-center gap-3">
                                    <UploadCloud className="w-5 h-5" /> DOWNLOAD {format}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const ExamPreparationView = ({ onExamComplete, onGoToAnalysis }) => {
    const [difficulty, setDifficulty] = useState('Normal');
    const [numQ, setNumQ] = useState(10);
    const [pdfFile, setPdfFile] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [mcqs, setMcqs] = useState(null);
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');
    const fileRef = useRef(null);

    const handleGenerate = async () => {
        if (!pdfFile) { setError('Please upload a PDF first.'); return; }
        setError('');
        setIsLoading(true);
        setMcqs(null);
        setAnswers({});
        setSubmitted(false);
        try {
            const fd = new FormData();
            fd.append('file', pdfFile);
            fd.append('num_questions', numQ);
            fd.append('difficulty', difficulty);
            const res = await fetch('http://localhost:5000/generate_mcqs', { method: 'POST', body: fd });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setMcqs(data.mcqs);
        } catch (e) {
            setError(e.message);
        } finally {
            setIsLoading(false);
        }
    };

    const score = mcqs ? mcqs.filter((q, i) => answers[i] === q.answer).length : 0;

    // When submitted, save result and show option to go to performance
    useEffect(() => {
        if (submitted && mcqs) {
            onExamComplete && onExamComplete({
                score,
                total: mcqs.length,
                difficulty,
                mcqs,
                answers,
                date: new Date().toLocaleDateString()
            });
        }
    }, [submitted]);
    if (mcqs && submitted) {
        return (
            <div className="flex flex-col max-w-3xl mx-auto w-full gap-6 animate-slide-up">
                <div className="bg-white rounded-[30px] p-8 border border-gray-100 shadow-lg text-center">
                    <div className={`text-6xl font-black mb-2 ${score >= mcqs.length * 0.7 ? 'text-green-500' : score >= mcqs.length * 0.4 ? 'text-amber-500' : 'text-red-500'}`}>
                        {score}/{mcqs.length}
                    </div>
                    <p className="text-brand-muted font-bold text-sm mb-6">{score >= mcqs.length * 0.7 ? 'Excellent work!' : score >= mcqs.length * 0.4 ? 'Good effort!' : 'Keep studying!'}</p>
                    <div className="flex gap-3 justify-center flex-wrap">
                        <button onClick={() => { setMcqs(null); setSubmitted(false); setPdfFile(null); }} className="bg-white border-2 border-brand-primary text-brand-primary px-8 py-3 rounded-2xl font-black text-sm hover:scale-105 transition-transform">New Test</button>
                        <button onClick={onGoToAnalysis} className="bg-brand-primary text-white px-8 py-3 rounded-2xl font-black text-sm hover:scale-105 transition-transform flex items-center gap-2">
                            <BarChart className="w-4 h-4" /> View Performance Analysis
                        </button>
                    </div>
                </div>
                <div className="flex flex-col gap-4">
                    {mcqs.map((q, i) => {
                        const isRight = answers[i] === q.answer;
                        return (
                            <div key={i} className={`bg-white rounded-2xl border-2 p-5 ${isRight ? 'border-green-200' : 'border-red-200'}`}>
                                <p className="text-sm font-black text-brand-text mb-3">Q{i+1}. {q.question}</p>
                                <div className="grid grid-cols-2 gap-2">
                                    {q.options.map((opt, j) => (
                                        <div key={j} className={`text-xs font-bold px-3 py-2 rounded-xl ${
                                            opt === q.answer ? 'bg-green-100 text-green-700 border border-green-300' :
                                            opt === answers[i] && !isRight ? 'bg-red-100 text-red-600 border border-red-300' :
                                            'bg-gray-50 text-gray-500'
                                        }`}>{opt}</div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    if (mcqs) {
        return (
            <div className="flex flex-col max-w-3xl mx-auto w-full gap-5 animate-slide-up">
                <div className="flex items-center justify-between bg-white p-4 rounded-[24px] border border-gray-100 shadow-sm">
                    <button onClick={() => setMcqs(null)} className="text-xs font-black text-brand-primary hover:bg-brand-primary/5 px-4 py-2 rounded-full border border-brand-primary/20 transition-all flex items-center gap-2">
                        <ChevronLeft className="w-4 h-4" /> Back
                    </button>
                    <span className="text-xs font-black text-brand-muted uppercase tracking-widest">{mcqs.length} Questions · {difficulty}</span>
                </div>
                {mcqs.map((q, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                        <p className="text-sm font-black text-brand-text mb-4">Q{i+1}. {q.question}</p>
                        <div className="grid grid-cols-1 gap-2">
                            {q.options.map((opt, j) => (
                                <button key={j} onClick={() => setAnswers(prev => ({...prev, [i]: opt}))}
                                    className={`text-left text-xs font-bold px-4 py-3 rounded-xl border-2 transition-all ${
                                        answers[i] === opt ? 'border-brand-primary bg-brand-primary/5 text-brand-primary' : 'border-gray-100 text-gray-600 hover:border-gray-300'
                                    }`}>
                                    <span className="font-black mr-2 text-gray-400">{String.fromCharCode(65+j)}.</span> {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
                <button
                    onClick={() => setSubmitted(true)}
                    disabled={Object.keys(answers).length < mcqs.length}
                    className="w-full bg-brand-primary text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl hover:scale-[1.01] transition-all disabled:opacity-40"
                >
                    Submit Answers ({Object.keys(answers).length}/{mcqs.length} answered)
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col max-w-3xl mx-auto w-full gap-8">
            <input type="file" ref={fileRef} accept=".pdf" className="hidden" onChange={(e) => { setPdfFile(e.target.files[0]); setError(''); }} />
            
            {/* Upload PDF */}
            <button onClick={() => fileRef.current?.click()}
                className={`w-full flex flex-col items-center justify-center p-10 rounded-[32px] border-2 border-dashed transition-all ${
                    pdfFile ? 'border-green-400 bg-green-50' : 'border-gray-200 hover:border-brand-primary/40 bg-white'
                }`}>
                {pdfFile ? (
                    <>
                        <CheckCircle className="w-10 h-10 text-green-500 mb-3" />
                        <p className="font-black text-green-700 text-sm">{pdfFile.name}</p>
                        <p className="text-[10px] text-green-500 mt-1 font-bold uppercase tracking-widest">PDF ready · Click to change</p>
                    </>
                ) : (
                    <>
                        <UploadCloud className="w-10 h-10 text-gray-300 mb-3" />
                        <p className="font-black text-gray-500 text-sm">Upload your study PDF</p>
                        <p className="text-[10px] text-gray-400 mt-1 font-bold uppercase tracking-widest">MCQs will be generated from it</p>
                    </>
                )}
            </button>

            {/* Difficulty */}
            <div>
                <h3 className="text-[11px] font-black text-brand-muted uppercase tracking-[0.2em] mb-4 text-center">Difficulty Level</h3>
                <div className="grid grid-cols-3 gap-4">
                    {[{l:'Easy', c:'text-green-600'}, {l:'Normal', c:'text-amber-600'}, {l:'Hard', c:'text-red-600'}].map(({l, c}) => (
                        <button key={l} onClick={() => setDifficulty(l)}
                            className={`p-5 rounded-3xl border-2 font-black text-sm transition-all ${
                                difficulty === l ? 'border-brand-primary bg-brand-primary/5 text-brand-primary' : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200'
                            }`}>
                            <span className={difficulty === l ? '' : c}>{l}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Num Questions */}
            <div className="bg-white rounded-[24px] border border-gray-100 p-5 shadow-sm">
                <label className="text-[11px] font-black text-brand-muted uppercase tracking-widest block mb-3">Number of Questions: <span className="text-brand-primary text-lg">{numQ}</span></label>
                <input type="range" min="5" max="30" step="5" value={numQ} onChange={(e) => setNumQ(Number(e.target.value))}
                    className="w-full accent-brand-primary" />
                <div className="flex justify-between text-[10px] text-gray-400 font-bold mt-1">
                    <span>5</span><span>10</span><span>15</span><span>20</span><span>25</span><span>30</span>
                </div>
            </div>

            {error && <p className="text-red-500 font-bold text-xs text-center">{error}</p>}

            <button onClick={handleGenerate} disabled={isLoading || !pdfFile}
                className="w-full bg-brand-primary text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl hover:scale-[1.01] transition-all disabled:opacity-50 flex items-center justify-center gap-3">
                {isLoading ? (
                    <><div className="w-5 h-5 border-4 border-white/20 border-t-white rounded-full animate-spin"></div> Generating Exam...</>
                ) : (
                    <><GraduationCap className="w-5 h-5" /> Generate & Start Exam</>
                )}
            </button>
        </div>
    );
};

const PerformanceAnalysisView = ({ examResult }) => {
    const hasResult = examResult && examResult.total > 0;
    const pct = hasResult ? Math.round((examResult.score / examResult.total) * 100) : null;

    return (
        <div className="flex flex-col w-full gap-8">
            {hasResult ? (
                <>
                    {/* Score Banner */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className={`p-6 rounded-[24px] border-2 shadow-sm flex flex-col justify-center ${
                            pct >= 70 ? 'bg-green-50 border-green-200' : pct >= 40 ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200'
                        }`}>
                            <p className="text-xs font-black text-brand-muted mb-1 uppercase tracking-widest">Score</p>
                            <h2 className={`text-5xl font-black ${
                                pct >= 70 ? 'text-green-600' : pct >= 40 ? 'text-amber-600' : 'text-red-600'
                            }`}>{pct}%</h2>
                            <p className="text-xs font-bold text-brand-muted mt-1">{examResult.score}/{examResult.total} correct</p>
                        </div>
                        <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm flex flex-col justify-center">
                            <p className="text-xs font-black text-brand-muted mb-1 uppercase tracking-widest">Difficulty</p>
                            <h2 className="text-2xl font-black text-brand-text">{examResult.difficulty}</h2>
                            <p className="text-xs font-bold text-brand-muted mt-1">{examResult.date}</p>
                        </div>
                        <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm flex flex-col justify-center">
                            <p className="text-xs font-black text-brand-muted mb-1 uppercase tracking-widest">Result</p>
                            <h2 className={`text-xl font-black ${
                                pct >= 70 ? 'text-green-600' : pct >= 40 ? 'text-amber-600' : 'text-red-600'
                            }`}>{pct >= 70 ? 'Excellent!' : pct >= 40 ? 'Good Effort' : 'Needs Work'}</h2>
                            <p className="text-xs font-bold text-brand-muted mt-1">{examResult.total} questions attempted</p>
                        </div>
                    </div>

                    {/* Per-question breakdown */}
                    <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-6">
                        <h3 className="text-sm font-black text-brand-text mb-5 uppercase tracking-wider">Question Breakdown</h3>
                        <div className="flex flex-col gap-3">
                            {examResult.mcqs.map((q, i) => {
                                const isRight = examResult.answers[i] === q.answer;
                                return (
                                    <div key={i} className={`flex items-start gap-4 p-4 rounded-2xl border ${
                                        isRight ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'
                                    }`}>
                                        <div className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                                            isRight ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                                        }`}>{isRight ? '✓' : '✗'}</div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-black text-brand-text mb-1 leading-snug">Q{i+1}. {q.question}</p>
                                            <p className="text-[10px] font-bold text-green-700">Correct: {q.answer}</p>
                                            {!isRight && <p className="text-[10px] font-bold text-red-600">Your answer: {examResult.answers[i] || 'Not answered'}</p>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </>
            ) : (
                /* No exam taken yet */
                <div className="flex flex-col items-center justify-center h-full py-20 gap-6">
                    <div className="p-8 bg-brand-primary/5 rounded-full">
                        <BarChart className="w-16 h-16 text-brand-primary opacity-40" />
                    </div>
                    <h3 className="text-2xl font-black text-brand-text tracking-tight">No Results Yet</h3>
                    <p className="text-brand-muted font-medium text-sm max-w-sm text-center">Complete an exam in the Exam Preparation section to see your detailed performance analysis here.</p>
                </div>
            )}
        </div>
    );
};

const StudyPlannerView = () => {
    const now = new Date();
    const [currentDate, setCurrentDate] = useState(now);
    const [selectedDay, setSelectedDay] = useState(now.getDate());
    const [taskInput, setTaskInput] = useState('');
    const [taskTime, setTaskTime] = useState('12:00');
    const [tasks, setTasks] = useState([
        { id: 1, task: 'Review Thermodynamics formulas', time: '10:00', done: true, day: now.getDate() },
        { id: 2, task: 'Complete Practice Quiz', time: '14:00', done: false, day: now.getDate() },
        { id: 3, task: 'Read Chapter Notes', time: '17:30', done: false, day: now.getDate() },
    ]);

    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayDay = now.getDate();
    const isCurrentMonth = now.getMonth() === month && now.getFullYear() === year;

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const addTask = () => {
        if (!taskInput.trim()) return;
        setTasks(prev => [...prev, {
            id: Date.now(),
            task: taskInput.trim(),
            time: taskTime,
            done: false,
            day: selectedDay
        }]);
        setTaskInput('');
        setTaskTime('12:00');
    };

    const toggleTask = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
    const deleteTask = (id) => setTasks(prev => prev.filter(t => t.id !== id));

    const dayTasks = tasks.filter(t => t.day === selectedDay).sort((a, b) => a.time.localeCompare(b.time));
    const taskDays = new Set(tasks.map(t => t.day));

    const fmt12 = (t) => {
        const [h, m] = t.split(':').map(Number);
        const ampm = h >= 12 ? 'PM' : 'AM';
        return `${h % 12 || 12}:${m.toString().padStart(2,'0')} ${ampm}`;
    };

    return (
        <div className="flex flex-col md:flex-row h-full w-full gap-6">
            {/* Left: Tasks */}
            <div className="flex-1 flex flex-col gap-4 min-w-0">
                {/* Add Task */}
                <div className="bg-white p-5 rounded-[24px] border border-gray-100 shadow-sm">
                    <h3 className="text-[11px] font-black text-brand-muted uppercase tracking-widest mb-3">
                        Add Task — <span className="text-brand-primary">{monthNames[month]} {selectedDay}</span>
                    </h3>
                    <div className="flex gap-2 flex-wrap">
                        <input
                            type="text"
                            value={taskInput}
                            onChange={(e) => setTaskInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addTask()}
                            placeholder="e.g. Finish Chapter 4 Physics"
                            className="flex-1 min-w-[180px] bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-bold focus:outline-none focus:border-brand-primary text-brand-text placeholder:font-medium placeholder:text-gray-300"
                        />
                        <input
                            type="time"
                            value={taskTime}
                            onChange={(e) => setTaskTime(e.target.value)}
                            className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-brand-primary text-brand-text"
                        />
                        <button onClick={addTask} className="bg-brand-primary text-white px-5 py-2.5 rounded-xl text-sm font-black hover:scale-105 transition-transform shadow-md">Add</button>
                    </div>
                </div>

                {/* Task List */}
                <div className="bg-white p-5 rounded-[24px] border border-gray-100 shadow-sm flex-1">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[11px] font-black text-brand-muted uppercase tracking-widest">
                            {monthNames[month]} {selectedDay} &bull; {dayTasks.length} tasks
                        </h3>
                        {dayTasks.some(t => t.done) && (
                            <button onClick={() => setTasks(prev => prev.filter(t => !(t.day === selectedDay && t.done)))}
                                className="text-[10px] font-black text-red-400 hover:text-red-600 uppercase tracking-wider">
                                Clear done
                            </button>
                        )}
                    </div>
                    {dayTasks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
                            <Calendar className="w-10 h-10 text-gray-200" />
                            <p className="text-xs font-black text-gray-300 uppercase tracking-widest">No tasks for this day</p>
                            <p className="text-[10px] text-gray-300 font-medium">Add a task above to get started</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {dayTasks.map(t => (
                                <div key={t.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                                    t.done ? 'bg-gray-50 border-gray-100 opacity-70' : 'bg-white border-brand-primary/15 shadow-sm'
                                }`}>
                                    <button onClick={() => toggleTask(t.id)}
                                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                                            t.done ? 'border-green-500 bg-green-500' : 'border-gray-300 hover:border-brand-primary'
                                        }`}>
                                        {t.done && <CheckCircle className="w-3 h-3 text-white" />}
                                    </button>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm font-bold truncate ${
                                            t.done ? 'line-through text-gray-400' : 'text-brand-text'
                                        }`}>{t.task}</p>
                                        <p className="text-[10px] font-black text-brand-muted">{fmt12(t.time)}</p>
                                    </div>
                                    <button onClick={() => deleteTask(t.id)}
                                        className="text-gray-300 hover:text-red-400 transition-colors ml-1 shrink-0">
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Progress */}
                {dayTasks.length > 0 && (
                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                        <div className="flex justify-between text-[10px] font-black text-brand-muted uppercase tracking-widest mb-2">
                            <span>Day Progress</span>
                            <span className="text-brand-primary">{dayTasks.filter(t=>t.done).length}/{dayTasks.length}</span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-brand-primary rounded-full transition-all duration-500"
                                style={{ width: `${(dayTasks.filter(t=>t.done).length / dayTasks.length) * 100}%` }} />
                        </div>
                    </div>
                )}
            </div>

            {/* Right: Calendar */}
            <div className="w-full md:w-[300px] bg-white rounded-[24px] border border-gray-100 shadow-sm p-5 flex flex-col shrink-0">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-base font-black text-brand-text">{monthNames[month]} {year}</h3>
                    <div className="flex gap-1">
                        <button onClick={prevMonth} className="p-1.5 hover:bg-gray-100 rounded-lg text-brand-text transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                        <button onClick={nextMonth} className="p-1.5 hover:bg-gray-100 rounded-lg text-brand-text transition-colors rotate-180"><ChevronLeft className="w-4 h-4" /></button>
                    </div>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center mb-1">
                    {['Su','Mo','Tu','We','Th','Fr','Sa'].map((d,i) => <span key={i} className="text-[9px] font-black text-gray-400 uppercase">{d}</span>)}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center">
                    {[...Array(firstDay)].map((_, i) => <div key={`e${i}`} />)}
                    {[...Array(daysInMonth)].map((_, i) => {
                        const day = i + 1;
                        const isToday = isCurrentMonth && day === todayDay;
                        const isSelected = day === selectedDay && month === currentDate.getMonth();
                        const hasTasks = taskDays.has(day);
                        return (
                            <div key={day} onClick={() => setSelectedDay(day)}
                                className={`aspect-square flex flex-col items-center justify-center text-xs font-black rounded-xl cursor-pointer select-none transition-all relative ${
                                    isSelected ? 'bg-brand-primary text-white shadow-md scale-110' :
                                    isToday ? 'bg-brand-primary/10 text-brand-primary border border-brand-primary/30' :
                                    'text-brand-text hover:bg-gray-50'
                                }`}>
                                {day}
                                {hasTasks && !isSelected && <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-brand-primary" />}
                            </div>
                        );
                    })}
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex gap-4 text-[10px] font-black text-brand-muted uppercase tracking-widest">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-brand-primary inline-block"/>Tasks</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-brand-primary/20 border border-brand-primary/30 inline-block"/>Today</span>
                </div>
            </div>
        </div>
    );
};

const Layout = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const [activePage, setActivePage] = useState('dashboard');
    const [selectedFeature, setSelectedFeature] = useState(FEATURES_LIST[0].name);
    const [examResult, setExamResult] = useState(null);

    // Settings state
    const [explanationMode, setExplanationMode] = useState(true);
    const [settingsDifficulty, setSettingsDifficulty] = useState('Easy');
    const [darkMode, setDarkMode] = useState(false);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
    }, [darkMode]);

    useEffect(() => {
        if (location.pathname === '/app') {
            setActivePage('dashboard');
        }
    }, [location.pathname]);

    return (
        <div className="flex h-screen w-full bg-brand-bg text-brand-text font-sans antialiased overflow-hidden p-4 gap-4 relative">
            <div className="flex-1 flex flex-col h-full overflow-hidden relative">
                {/* Top Header */}
                <header className="flex items-center justify-between px-6 py-4 text-white shrink-0 z-30">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 hover:bg-white/20 px-3 py-1.5 rounded-full transition-all duration-300 hover:scale-105 font-medium text-sm"
                    >
                        <div className="bg-white text-brand-bg rounded-full p-1 border border-white shadow-sm">
                            <ChevronLeft className="w-3 h-3" strokeWidth={3} />
                        </div>
                        Back
                    </button>

                    <nav className="flex items-center gap-8 justify-center absolute left-1/2 -translate-x-1/2">
                        {['Dashboard', 'Features', 'Settings'].map((item) => {
                            const pageKey = item.toLowerCase();
                            return (
                                <button
                                    key={item}
                                    onClick={() => {
                                        setActivePage(pageKey);
                                        if (pageKey === 'dashboard' && location.pathname !== '/app') {
                                            navigate('/app');
                                        }
                                    }}
                                    className={`text-sm font-bold tracking-wide transition-all duration-300 hover:scale-105 ${activePage === pageKey ? 'text-white border-b-2 border-brand-accent pb-1' : 'text-white/60 hover:text-white'}`}
                                >
                                    {item}
                                </button>
                            );
                        })}
                    </nav>

                </header>

                {/* Main Content Area - White Box */}
                <div className="flex-1 flex overflow-hidden relative">

                    {/* Left Features Sidebar Panel */}
                    <div
                        className={`bg-brand-surface rounded-[40px] shadow-2xl overflow-hidden shrink-0 flex flex-col border border-gray-100 transition-all duration-500 ease-in-out ${activePage === 'features'
                            ? 'w-[280px] opacity-100 mr-4'
                            : 'w-0 opacity-0 mr-0 border-none'
                            }`}
                    >
                        <div className="p-6 w-[280px] h-full overflow-y-auto">
                            <h2 className="text-xl font-bold mb-6 text-brand-text px-2">Features</h2>
                            <div className="flex flex-col gap-2">
                                {FEATURES_LIST.map((feat) => (
                                    <button
                                        key={feat.name}
                                        onClick={() => setSelectedFeature(feat.name)}
                                        className={`flex items-center gap-3 p-3 text-left rounded-2xl transition-all duration-300 hover:scale-[1.02] min-w-[200px] ${selectedFeature === feat.name ? 'bg-brand-primary text-white shadow-md' : 'text-brand-text/70 hover:bg-gray-100 font-medium'}`}
                                    >
                                        <feat.icon className="w-5 h-5 shrink-0" />
                                        <span className="text-sm truncate">{feat.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <main className="flex-1 overflow-y-auto w-full bg-brand-surface rounded-[40px] shadow-2xl relative scroll-smooth p-8 border border-gray-100 flex flex-col transition-all duration-300">
                        {activePage === 'features' ? (
                            <div className="w-full h-full flex flex-col animate-fade-in">
                                <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100 shrink-0">
                                    <div className="bg-brand-primary/10 p-4 rounded-2xl text-brand-primary shadow-sm">
                                        {React.createElement(FEATURES_LIST.find(f => f.name === selectedFeature)?.icon || MessageCircle, { className: "w-8 h-8 animate-slide-up" })}
                                    </div>
                                    <div className="animate-slide-in-left">
                                        <h1 className="text-3xl font-bold text-brand-text mb-1">{selectedFeature}</h1>
                                        <p className="text-sm font-medium text-brand-text/50">Explore capabilities of the {selectedFeature} module.</p>
                                    </div>
                                </div>
                                <div className="flex-1 overflow-y-auto w-full pb-10">
                                    {selectedFeature === 'AI Avatar' && <AIAvatarView />}
                                    {selectedFeature === 'Notes Generator' && <NotesGeneratorView />}
                                    {selectedFeature === 'Exam Preparation' && <ExamPreparationView 
                                        onExamComplete={setExamResult}
                                        onGoToAnalysis={() => setSelectedFeature('Performance Analysis')}
                                    />}
                                    {selectedFeature === 'Performance Analysis' && <PerformanceAnalysisView examResult={examResult} />}
                                    {selectedFeature === 'Study Planner' && <StudyPlannerView />}
                                </div>
                            </div>
                        ) : activePage === 'settings' ? (
                            <div className="w-full h-full overflow-y-auto flex flex-col bg-brand-surface animate-fade-in">
                                <div className="w-full max-w-3xl mx-auto flex flex-col gap-8 animate-fade-in py-8 px-4">
                                    <div>
                                        <h1 className="text-3xl font-bold text-brand-text mb-2">Settings</h1>
                                        <p className="text-brand-muted text-sm">Manage your account preferences and app configurations.</p>
                                    </div>

                                    <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-8 flex flex-col gap-8">
                                        {/* Explanation Mode */}
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <label className="text-base font-bold text-brand-text">Explanation Mode</label>
                                                <button
                                                    onClick={() => setExplanationMode(v => !v)}
                                                    className={`w-12 h-6 rounded-full relative cursor-pointer shadow-inner transition-colors duration-300 ${
                                                        explanationMode ? 'bg-brand-primary' : 'bg-gray-200'
                                                    }`}
                                                >
                                                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-300 ${
                                                        explanationMode ? 'right-1' : 'left-1'
                                                    }`} />
                                                </button>
                                            </div>
                                            <p className="text-xs text-brand-muted font-medium">Toggle detailed step-by-step explanations. Currently: <span className={`font-black ${explanationMode ? 'text-green-600' : 'text-gray-400'}`}>{explanationMode ? 'ON' : 'OFF'}</span></p>
                                        </div>

                                        <hr className="border-gray-100" />

                                        {/* Knowledge Difficulty */}
                                        <div>
                                            <label className="text-base font-bold text-brand-text block mb-4">Default Exam Difficulty</label>
                                            <div className="flex items-center bg-gray-50 p-1.5 rounded-2xl w-full border border-gray-200 shadow-inner">
                                                {['Easy', 'Medium', 'Hard'].map(lvl => (
                                                    <button key={lvl}
                                                        onClick={() => setSettingsDifficulty(lvl)}
                                                        className={`flex-1 py-3 text-sm font-black rounded-xl transition-all duration-300 ${
                                                            settingsDifficulty === lvl
                                                            ? 'bg-white shadow-md text-brand-primary scale-105'
                                                            : 'text-brand-muted hover:text-brand-text'
                                                        }`}>{lvl}</button>
                                                ))}
                                            </div>
                                            <p className="text-xs text-brand-muted font-medium mt-2">Currently: <span className="font-black text-brand-primary">{settingsDifficulty}</span></p>
                                        </div>

                                        <hr className="border-gray-100" />

                                        {/* Appearance */}
                                        <div>
                                            <label className="text-base font-bold text-brand-text block mb-4">Appearance</label>
                                            <div className="flex gap-4">
                                                <button
                                                    onClick={() => setDarkMode(false)}
                                                    className={`flex-1 flex flex-col items-center justify-center p-6 rounded-2xl border-2 font-bold text-sm gap-3 transition-all duration-300 hover:scale-105 hover:shadow-md ${
                                                        !darkMode ? 'border-brand-primary bg-brand-primary/5 text-brand-primary' : 'border-gray-100 text-gray-400 hover:bg-gray-50'
                                                    }`}>
                                                    <div className={`p-3 rounded-full ${ !darkMode ? 'bg-white' : 'bg-gray-100'}`}><Sun className={`w-6 h-6 ${ !darkMode ? 'text-brand-primary' : 'text-brand-muted'}`} /></div>
                                                    Light Mode
                                                </button>
                                                <button
                                                    onClick={() => setDarkMode(true)}
                                                    className={`flex-1 flex flex-col items-center justify-center p-6 rounded-2xl border-2 font-bold text-sm gap-3 transition-all duration-300 hover:scale-105 hover:shadow-md ${
                                                        darkMode ? 'border-brand-primary bg-brand-primary/5 text-brand-primary' : 'border-gray-100 text-gray-400 hover:bg-gray-50'
                                                    }`}>
                                                    <div className={`p-3 rounded-full ${ darkMode ? 'bg-white' : 'bg-gray-100'}`}><Moon className={`w-6 h-6 ${ darkMode ? 'text-brand-primary' : 'text-brand-muted'}`} /></div>
                                                    Dark Mode
                                                </button>
                                            </div>
                                        </div>

                                        <hr className="border-gray-100" />

                                        {/* Save confirmation */}
                                        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-100 rounded-2xl">
                                            <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                                            <p className="text-xs font-black text-green-700">Settings are saved automatically as you change them.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            children
                        )}
                    </main>

                </div>
            </div>
        </div>
    );
};

export default Layout;
