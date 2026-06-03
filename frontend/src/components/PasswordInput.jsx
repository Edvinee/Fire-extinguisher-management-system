import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordInput({
  value,
  onChange,
  name,
  placeholder,
  required = false,
  minLength,
  className = '',
  inputClassName = '',
  showIcon = false,
  id,
  disabled = false,
}) {
  const [visible, setVisible] = useState(false);

  const baseInput = showIcon
    ? 'w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-11 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20'
    : `w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-11 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 ${inputClassName}`;

  return (
    <div className={`relative ${className}`}>
      {showIcon && (
        <Lock className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
      )}
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        disabled={disabled}
        className={`${baseInput} ${disabled ? 'bg-slate-50 opacity-80' : ''}`}
        autoComplete={name === 'password' ? 'current-password' : name?.includes('confirm') ? 'new-password' : 'new-password'}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500/30"
        aria-label={visible ? 'Hide password' : 'Show password'}
        tabIndex={-1}
      >
        {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}
