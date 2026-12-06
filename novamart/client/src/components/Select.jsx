import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

/**
 * Fully styled custom select dropdown — replaces every native <select> in the app.
 *
 * Props:
 *   value       – current selected value
 *   onChange    – (value) => void
 *   options     – [{ value, label }]
 *   placeholder – string shown when nothing selected
 *   className   – extra classes on the trigger button
 *   size        – 'sm' | 'md' (default 'md')
 *   disabled    – boolean
 */
export default function Select({
  value,
  onChange,
  options = [],
  placeholder = 'Select…',
  className = '',
  size = 'md',
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-3.5 py-2.5 text-sm',
  };

  const handleSelect = (optValue) => {
    onChange(optValue);
    setOpen(false);
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        className={`
          w-full flex items-center justify-between gap-2
          bg-white border rounded-lg font-medium text-left
          transition-all duration-150 outline-none
          ${sizeClasses[size]}
          ${open
            ? 'border-brand-500 ring-2 ring-brand-500/20 text-gray-900'
            : 'border-border text-gray-700 hover:border-gray-300'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'cursor-pointer'}
        `}
      >
        <span className={selected ? 'text-gray-900' : 'text-gray-400'}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={14}
          className={`flex-shrink-0 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="
          absolute z-50 mt-1 w-full min-w-[160px]
          bg-white border border-border rounded-xl shadow-modal
          overflow-hidden animate-fade-in
        ">
          <div className="max-h-56 overflow-y-auto p-1">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={`
                    w-full flex items-center justify-between gap-3
                    px-3 py-2 rounded-lg text-sm text-left transition-colors
                    ${isSelected
                      ? 'bg-brand-50 text-brand-600 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                    }
                  `}
                >
                  <span>{opt.label}</span>
                  {isSelected && <Check size={13} className="flex-shrink-0 text-brand-500" />}
                </button>
              );
            })}
            {options.length === 0 && (
              <p className="px-3 py-4 text-sm text-muted text-center">No options</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
