import React, { useEffect, useRef, useState } from 'react';
import { loginWithGoogle, saveAuthSession } from '../../services/api';

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }
    const existing = document.querySelector(`script[src="${GIS_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', reject, { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export default function GoogleAuthButton({
  text = 'continue_with',
  onSuccess,
  onError,
  disabled = false,
}) {
  const clientId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  const btnContainerRef = useRef(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!clientId || !btnContainerRef.current) return;
    let cancelled = false;

    loadGoogleScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id || !btnContainerRef.current) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response?.credential) {
              onError?.('Gagal menerima kredensial dari Google.');
              return;
            }
            setBusy(true);
            try {
              const data = await loginWithGoogle(response.credential);
              saveAuthSession({ token: data.token, user: data.user });
              onSuccess?.(data);
            } catch (err) {
              onError?.(err.message || 'Gagal masuk dengan Google.', err);
            } finally {
              setBusy(false);
            }
          },
        });

        btnContainerRef.current.innerHTML = '';
        const width = Math.min(400, btnContainerRef.current.offsetWidth || 360);
        window.google.accounts.id.renderButton(btnContainerRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text,
          width,
          locale: 'id',
        });
      })
      .catch(() => {
        // Abaikan jika script Google gagal dimuat sementara
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, text, onSuccess, onError]);

  if (!clientId) return null;

  return (
    <div className="w-full space-y-3">
      <div className="relative flex items-center justify-center">
        <div className="h-px flex-1 bg-neutral-200" />
        <span className="px-3 text-[12px] font-medium text-neutral-400">atau</span>
        <div className="h-px flex-1 bg-neutral-200" />
      </div>

      <div
        className={`flex justify-center transition-opacity ${
          disabled || busy ? 'pointer-events-none opacity-60' : ''
        }`}
      >
        <div ref={btnContainerRef} className="w-full flex justify-center min-h-[44px]" />
      </div>
    </div>
  );
}
