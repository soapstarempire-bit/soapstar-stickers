import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { Upload, CheckCircle, AlertCircle } from "lucide-react";

interface CardUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CardUploadModal: React.FC<CardUploadModalProps> = ({ isOpen, onClose }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<{ saved: number; error?: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedTotal, setUploadedTotal] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setStatus(null);

    const valid = files.filter(f => /^(\d+)\.(png|jpg|jpeg|webp)$/i.test(f.name));

    const BATCH = 50;
    let totalSaved = 0;

    for (let i = 0; i < valid.length; i += BATCH) {
      const batch = valid.slice(i, i + BATCH);
      const formData = new FormData();
      for (const file of batch) formData.append("images", file);
      try {
        const res = await fetch("/api/cards/upload", { method: "POST", body: formData });
        const json = await res.json();
        totalSaved += json.saved ?? 0;
      } catch {
        setStatus({ saved: totalSaved, error: "Upload failed — check your connection." });
        setIsProcessing(false);
        return;
      }
    }

    setUploadedTotal(t => t + totalSaved);
    setStatus({ saved: totalSaved });
    setIsProcessing(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  }, [handleFiles]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(Array.from(e.target.files ?? []));
    e.target.value = "";
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) { setStatus(null); onClose(); } }}>
      <DialogContent className="sm:max-w-md bg-slate-900 border-slate-700 text-white p-6">
        <DialogTitle className="text-xl font-black text-white mb-1">Upload Card Images</DialogTitle>
        <DialogDescription className="text-slate-400 text-sm mb-4">
          Files must be named by card number — e.g.{" "}
          <code className="bg-slate-800 px-1 rounded text-slate-200">19.png</code>.
          Images are saved to the project and show on all devices.
        </DialogDescription>

        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors ${
            isDragging ? "border-indigo-400 bg-indigo-500/10" : "border-slate-600 hover:border-slate-400 bg-slate-800/50"
          }`}
        >
          <input ref={inputRef} type="file" accept=".png,.jpg,.jpeg,.webp" multiple className="hidden" onChange={handleChange} />
          {isProcessing ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="w-10 h-10 border-4 border-indigo-400 border-t-transparent rounded-full"
            />
          ) : (
            <>
              <Upload size={36} className="text-slate-400" />
              <p className="text-sm font-semibold text-slate-300 text-center">
                Drop all your images here<br />
                <span className="text-slate-500 font-normal">or click to browse</span>
              </p>
            </>
          )}
        </div>

        <AnimatePresence>
          {status && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 space-y-2">
              {status.error ? (
                <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                  <AlertCircle size={16} />
                  {status.error}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <CheckCircle size={16} />
                  {status.saved} image{status.saved !== 1 ? "s" : ""} saved — visible on all devices instantly!
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-4 pt-4 border-t border-slate-700 text-slate-400 text-sm">
          <span className="text-white font-bold">{uploadedTotal}</span> images uploaded this session
        </div>
      </DialogContent>
    </Dialog>
  );
};
