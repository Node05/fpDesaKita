import React, { useState } from 'react';
import eyeopen from '../../assets/icons/eyeopen.svg';
import eyeclosed from '../../assets/icons/eyeclosed.svg';

export default function Input({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder = '',
  required = false,
  disabled = false,
  autoComplete,
  minLength,
  className = '',
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className="text-body-2 leading-[18px] font-primary font-semibold text-neutral-500"
        >
          {label}
        </label>
      )}

      <div className="relative w-full">
        <input
          id={name}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          minLength={minLength}
          className={`w-full h-11 px-3.5 text-body-2 font-primary text-neutral-500 placeholder:text-neutral-300 bg-white border border-neutral-200 rounded-lg hover:border-neutral-300 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 disabled:bg-neutral-100 disabled:opacity-70 transition ${
            isPassword ? 'pr-11' : ''
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={disabled}
            className="absolute right-3 top-1/2 -translate-y-1/2 opacity-65 hover:opacity-100 focus:outline-none cursor-pointer disabled:cursor-not-allowed transition"
            aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
          >
            <img
              src={showPassword ? eyeclosed : eyeopen}
              alt={showPassword ? 'Sembunyikan password' : 'Lihat password'}
              className="w-5 h-5 object-contain"
            />
          </button>
        )}
      </div>
    </div>
  );
}
