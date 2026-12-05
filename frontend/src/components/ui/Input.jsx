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
          className="text-body-2 leading-[18px] font-primary font-bold text-black"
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
          className={`w-full h-10 px-3 text-[15px] font-primary text-black bg-neutral-100 border border-neutral-200 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white disabled:opacity-60 transition ${
            isPassword ? 'pr-10' : ''
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={disabled}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 focus:outline-none cursor-pointer disabled:cursor-not-allowed"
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
