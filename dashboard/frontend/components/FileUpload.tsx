
"use client";
import React, { useState } from 'react';
import { UploadCloud, CheckCircle, FileText, Loader2, Files, User, GraduationCap } from 'lucide-react';
import axios from 'axios';
import { cn } from '@/lib/utils';
import { API_URL, getAuthHeaders } from '@/lib/api';

interface FileUploadProps {
    onComplete: () => void;
}

const TeamMember = ({ name, role, gender }: { name: string, role?: string, gender: 'boy' | 'girl' | 'female' }) => (
    <div className="flex flex-col items-center space-y-2 p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-all hover:bg-white/10">
        <div className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold",
            gender === 'girl' || gender === 'female' ? "bg-pink-500/20 text-pink-300" : "bg-blue-500/20 text-blue-300"
        )}>
            {name.charAt(0)}
        </div>
        <div className="text-center">
            <p className="font-medium text-sm text-gray-200">{name}</p>
            {role && <p className="text-xs text-brand-400 font-semibold uppercase tracking-wider mt-1 text-purple-400">{role}</p>}
        </div>
    </div>
);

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
            const enrolFormData = new FormData();
            Array.from(enrolFiles).forEach((file) => {
                enrolFormData.append('files', file);
            });
            await axios.post(`${API_URL}/upload/enrolment`, enrolFormData, { headers: getAuthHeaders() });

            if (demoFiles && demoFiles.length > 0) {
                const demoFormData = new FormData();
                Array.from(demoFiles).forEach((file) => {
                    demoFormData.append('files', file);
                });
                await axios.post(`${API_URL}/upload/demographic`, demoFormData, { headers: getAuthHeaders() });
            }

            onComplete();
        } catch (error) {
            console.error(error);
            alert("Upload Failed. Ensure files are valid CSVs and Backend is Live.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] w-full max-w-5xl mx-auto space-y-12 animate-in fade-in duration-700">

            {/* Main Upload Section */}
            <div className="w-full max-w-4xl mx-auto space-y-8">
                <div className="text-center space-y-3">
                    <div className="inline-block p-4 rounded-full bg-blue-500/10 mb-4">
                        <UploadCloud size={48} className="text-blue-400" />
                    </div>
                    <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-white">
                        Batch Dataset Loader
                    </h2>
                    <p className="text-gray-400 max-w-md mx-auto">
                        Select <strong>multiple files</strong> at once. The system will auto-merge and detect patterns.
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
                            multiple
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
                            multiple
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
                                    {demoFiles ? "Ready to Merge" : "Optionally select files"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center">
                    <button
                        onClick={processUploads}
                        disabled={!enrolFiles || uploading}
                        className={cn(
                            "flex items-center space-x-2 px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg w-full md:w-auto md:min-w-[200px] justify-center",
                            uploading
                                ? "bg-gray-700 cursor-not-allowed text-gray-400"
                                : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-blue-500/25"
                        )}
                    >
                        {uploading ? (
                            <>
                                <Loader2 className="animate-spin" />
                                <span>Processing AI Models...</span>
                            </>
                        ) : (
                            <span>Process Batch Data 🚀</span>
                        )}
                    </button>
                </div>
            </div>

            {/* Meet Our Team Section */}
            <div className="w-full pt-10 border-t border-white/5">
                <div className="text-center mb-8">
                    <h3 className="text-lg uppercase tracking-widest text-gray-500 font-bold mb-2">Developed By</h3>
                </div>

                {/* Students Grid */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8 max-w-4xl mx-auto">
                    <TeamMember name="Aarif Khan" gender="boy" />
                    <TeamMember name="Azhan Ali" gender="boy" />
                    <TeamMember name="Samriddhi Bansal" gender="girl" />
                    <TeamMember name="Mohit Sharma" gender="boy" />
                    <TeamMember name="Ankit Jaiswal" gender="boy" />
                </div>

                {/* Mentor Section */}
                <div className="flex justify-center">
                    <div className="bg-gradient-to-b from-purple-900/20 to-transparent p-1 rounded-2xl">
                        <div className="px-8 py-4 flex flex-col items-center">
                            <GraduationCap className="text-purple-400 mb-2" size={24} />
                            <p className="text-xs uppercase text-purple-400 font-bold tracking-widest mb-2">Project Mentor</p>
                            <TeamMember name="Sadaf Sagheer" gender="female" />
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
};
