import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";

const ConfirmDialog = ({ open, title = "Are you sure?", text, confirmLabel = "Confirm", danger = true, onConfirm, onCancel }) => (
  <AnimatePresence>
    {open && (
      <motion.div className="fixed inset-0 z-[9999] grid place-items-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="absolute inset-0 bg-[#16132e]/45" onClick={onCancel} />
        <motion.div role="alertdialog" aria-modal="true" initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full max-w-sm rounded-[28px] border border-[#ececf3] bg-white p-7 text-center shadow-[0_40px_100px_-30px_rgba(22,19,46,.45)]">
          <div className={`mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl ${danger ? "bg-[#fff1f1] text-[#e5484d]" : "bg-[#fff1ee] text-[#f67963]"}`}><AlertTriangle className="h-7 w-7" /></div>
          <h3 className="text-xl font-extrabold text-[#16132e]">{title}</h3>
          {text && <p className="mt-1.5 text-sm leading-relaxed text-[#4b4b66]">{text}</p>}
          <div className="mt-6 flex gap-3">
            <button onClick={onCancel} className="flex-1 rounded-2xl border border-[#ececf3] py-3 text-sm font-bold text-[#4b4b66] hover:border-[#dcdcea]">Cancel</button>
            <button onClick={onConfirm} className={`flex-1 rounded-2xl py-3 text-sm font-bold text-white ${danger ? "bg-[#e5484d] hover:bg-[#c43a3f]" : "bg-[#16132e] hover:bg-[#2b2850]"}`}>{confirmLabel}</button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);
export default ConfirmDialog;
