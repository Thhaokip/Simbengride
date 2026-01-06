import React from 'react';
import { Loader2, Moon, Sun } from 'lucide-react';

export const Button = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className = '', 
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'danger', isLoading?: boolean }) => {
  
  const baseStyle = "px-4 py-3 rounded-lg font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2";
  const variants = {
    primary: "bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/20 dark:bg-amber-500 dark:text-slate-900 dark:hover:bg-amber-400 dark:shadow-amber-500/20",
    secondary: "bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-500/20 dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600",
    outline: "border-2 border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20"
  };

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${className}`} 
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
};

export const Input = ({ label, error, className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string, error?: string }) => (
  <div className="flex flex-col gap-1 w-full group">
    {label && <label className="text-sm font-medium text-slate-600 dark:text-slate-400 group-focus-within:text-amber-600 dark:group-focus-within:text-amber-400 transition-colors">{label}</label>}
    <input 
      className={`
        px-4 py-3 rounded-lg border bg-white dark:bg-slate-800 dark:text-white 
        outline-none transition-all duration-300 ease-out
        focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 focus:scale-[1.01] focus:-translate-y-0.5
        dark:focus:ring-amber-400/10 dark:focus:border-amber-400
        disabled:bg-slate-50 dark:disabled:bg-slate-900 disabled:text-slate-400
        placeholder:text-slate-400 dark:placeholder:text-slate-500
        ${error 
          ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10 dark:border-red-500' 
          : 'border-slate-200 dark:border-slate-700'
        } 
        ${className}
      `}
      {...props}
    />
    {error && <span className="text-xs text-red-500 dark:text-red-400 animate-in slide-in-from-top-1 fade-in duration-200 font-medium ml-1">{error}</span>}
  </div>
);

export const Select = ({ label, options, className = '', ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string, options: { label: string, value: string }[] }) => (
  <div className="flex flex-col gap-1 w-full group">
    {label && <label className="text-sm font-medium text-slate-600 dark:text-slate-400 group-focus-within:text-amber-600 transition-colors">{label}</label>}
    <div className="relative">
      <select 
        className={`
          w-full px-4 py-3 rounded-lg border border-slate-200 bg-white appearance-none outline-none 
          focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all duration-200
          dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:focus:border-amber-400
          ${className}
        `}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} className="dark:bg-slate-800">{opt.label}</option>
        ))}
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 dark:text-slate-400">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
      </div>
    </div>
  </div>
);

export const Card: React.FC<{ children?: React.ReactNode, className?: string, onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <div onClick={onClick} className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 transition-colors duration-200 ${className}`}>
    {children}
  </div>
);

export const Modal: React.FC<{ isOpen: boolean, onClose: () => void, title: string, children?: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-800 dark:text-white rounded-2xl w-full max-w-md p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200 border border-slate-100 dark:border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500 dark:text-slate-400"><path d="M18 6 6 18"/><path d="m6 6 18 18"/></svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const ThemeToggle = ({ isDark, toggle }: { isDark: boolean, toggle: () => void }) => (
  <button 
    onClick={toggle}
    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-95"
    title="Toggle Theme"
  >
    {isDark ? <Sun size={20} /> : <Moon size={20} />}
  </button>
);
