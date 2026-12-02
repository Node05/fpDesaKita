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
          className="text-[14px] leading-18px font-bold text-black"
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
          className={`w-full h-32px px-3 text-[14px] text-black bg-#CBD2E0 border border-black/25 rounded-[5px] focus:outline-none focus:ring-2 focus:ring-#003C9C focus:bg-white transition ${
            isPassword ? 'pr-9' : ''
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-1/2 -translate-y-1/2 focus:outline-none cursor-pointer"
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