
"use client";
import React, { useState } from 'react';
import { UploadCloud, CheckCircle, FileText, Loader2, Files } from 'lucide-react';
import axios from 'axios';
import { cn } from '@/lib/utils';
import { API_URL } from '@/lib/api';

interface FileUploadProps {
    onComplete: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onComplete }) => {
    const [enrolFiles, setEnrolFiles] = useState<FileList | null>(null);
    const [demoFiles, setDemoFiles] = useState<FileList | null>(null);
    const [uploading, setUploading] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'enrol' | 'demo') => {
        if (e.target.files && e.target.files.length > 0) {
            if (type === 'enrol') setEnrolFiles(e.target.files);
            else setDemoFiles(e.target.files);
        }
    };

    const processUploads = async () => {
        if (!enrolFiles || enrolFiles.length === 0) return alert("Select at least one Enrolment file!");

        setUploading(true);
        try {
            // Upload Enrolment Files (Batch)
            const enrolFormData = new FormData();
            Array.from(enrolFiles).forEach((file) => {
                enrolFormData.append('files', file); // Use same key 'files' for all
            });
            await axios.post(`${API_URL}/upload/enrolment`, enrolFormData);

            // Upload Demographic Files (Optional)
            if (demoFiles && demoFiles.length > 0) {
                const demoFormData = new FormData();
                Array.from(demoFiles).forEach((file) => {
                    demoFormData.append('files', file);
                });
                await axios.post(`${API_URL}/upload/demographic`, demoFormData);
            }

            onComplete();
        } catch (error) {
            console.error(error);
            alert("Upload Failed. Ensure files are valid CSVs.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
            <div className="text-center space-y-3">
                <div className="inline-block p-4 rounded-full bg-blue-500/10 mb-4">
                    <UploadCloud size={48} className="text-blue-400" />
                </div>
                <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-white">
                    Batch Dataset Loader
                </h2>
                <p className="text-gray-400 max-w-md mx-auto">
                    Select <strong>multiple files</strong> at once. The system will auto-merge and detect patterns across your entire split dataset.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                {/* Enrolment Upload Card */}
                <div className={cn(
                    "relative group border border-dashed rounded-2xl p-8 transition-all duration-300",
                    enrolFiles ? "border-green-500/50 bg-green-500/5" : "border-gray-700 hover:border-blue-500 hover:bg-blue-500/5"
                )}>
                    <input
                        type="file"
                        accept=".csv"
                        multiple // ENABLE MULTIPLE FILES
                        onChange={(e) => handleFileChange(e, 'enrol')}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="flex flex-col items-center space-y-4">
                        {enrolFiles ? (
                            <CheckCircle className="text-green-400 h-10 w-10" />
                        ) : (
                            <Files className="text-gray-500 group-hover:text-blue-400 h-10 w-10 transition-colors" />
                        )}
                        <div className="text-center">
                            <p className="font-semibold text-lg text-white">
                                {enrolFiles ? `${enrolFiles.length} File(s) Selected` : "Enrolment CSVs"}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                                {enrolFiles ? "Ready to Merge" : "Select multiple files"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Demographic Upload Card */}
                <div className={cn(
                    "relative group border border-dashed rounded-2xl p-8 transition-all duration-300",
                    demoFiles ? "border-green-500/50 bg-green-500/5" : "border-gray-700 hover:border-purple-500 hover:bg-purple-500/5"
                )}>
                    <input
                        type="file"
                        accept=".csv"
                        multiple // ENABLE MULTIPLE FILES
                        onChange={(e) => handleFileChange(e, 'demo')}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="flex flex-col items-center space-y-4">
                        {demoFiles ? (
                            <CheckCircle className="text-green-400 h-10 w-10" />
                        ) : (
                            <Files className="text-gray-500 group-hover:text-purple-400 h-10 w-10 transition-colors" />
                        )}
                        <div className="text-center">
                            <p className="font-semibold text-lg text-white">
                                {demoFiles ? `${demoFiles.length} File(s) Selected` : "Demographic CSVs"}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                                {demoFiles ? "Ready to Merge" : "Select multiple files"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <button
                onClick={processUploads}
                disabled={!enrolFiles || uploading}
                className={cn(
                    "flex items-center space-x-2 px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg",
                    uploading
                        ? "bg-gray-700 cursor-not-allowed text-gray-400"
                        : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-blue-500/25"
                )}
            >
                {uploading ? (
                    <>
                        <Loader2 className="animate-spin" />
                        <span>Merging & Analyzing...</span>
                    </>
                ) : (
                    <span>Process Batch Data 🚀</span>
                )}
            </button>
        </div>
    );
};
