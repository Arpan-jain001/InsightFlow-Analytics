import { motion } from "framer-motion";
import { RobotFace } from "../../components/ChatBot";

/* Friendly empty state with the Flo robot */
const EmptyRobot = ({ title, text, action, className = "py-16" }) => (
  <div className={`flex flex-col items-center text-center ${className}`}>
    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }} className="relative">
      <span className="absolute inset-x-2 -bottom-3 h-3 rounded-full bg-[#16132e]/10 blur-md" />
      <div className="grid h-24 w-24 place-items-center rounded-[28px] bg-[#fff1ee] p-4 shadow-[0_18px_40px_-20px_rgba(246,121,99,.8)]"><RobotFace className="h-full w-full" /></div>
    </motion.div>
    <p className="mt-6 text-[17px] font-extrabold text-[#16132e]">{title}</p>
    {text && <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-[#4b4b66]">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
export default EmptyRobot;
