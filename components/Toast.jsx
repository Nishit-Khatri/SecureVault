"use client"
import { useEffect } from "react";

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const getIcon = () => {
    switch (type) {
      case "success":
        return <div className="w-5 h-5 text-emerald-400">✓</div>;
      case "error":
        return <div className="w-5 h-5 text-red-400">✗</div>;
      case "warning":
        return <div className="w-5 h-5 text-amber-400">⚠</div>;
      default:
        return <div className="w-5 h-5 text-blue-400">ℹ</div>;
    }
  };

  const getBgColor = () => {
    switch (type) {
      case "success":
        return "bg-emerald-500/20 border-emerald-500/30";
      case "error":
        return "bg-red-500/20 border-red-500/30";
      case "warning":
        return "bg-amber-500/20 border-amber-500/30";
      default:
        return "bg-blue-500/20 border-blue-500/30";
    }
  };

  return (
    <div
      className={`fixed top-20 right-4 z-[60] flex items-center space-x-3 px-4 py-3 rounded-lg border backdrop-blur-lg ${getBgColor()} animate-slide-in-right`}
    >
      {getIcon()}
      <span className="text-white font-medium">{message}</span>
      <button onClick={onClose} className="text-white/60 hover:text-white">
        ✕
      </button>
    </div>
  );
};

export default Toast;
