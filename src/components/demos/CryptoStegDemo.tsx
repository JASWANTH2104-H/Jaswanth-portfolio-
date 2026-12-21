import { useState, useRef, ChangeEvent } from 'react';
import { Lock, Unlock, Download, Upload, ShieldCheck, AlertCircle } from 'lucide-react';
import {
  encryptMessageAes,
  decryptMessageAes,
  embedPayloadInRgba,
  extractPayloadFromRgba,
  bytesToBase64,
} from '../../utils/securityTools';

type Mode = 'hide' | 'extract';

function createCarrierCanvas(width = 360, height = 220): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.55, '#1d4ed8');
  grad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric rings for visual depth
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(width * 0.72, height * 0.35, 76, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width * 0.72, height * 0.35, 48, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '600 15px "DM Sans", sans-serif';
  ctx.fillText('Lossless PNG Carrier', 24, height - 42);
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '400 11px "JetBrains Mono", monospace';
  ctx.fillText('AES-256-GCM · RGB LSB', 24, height - 22);

  return canvas;
}

function loadImageDataFromFile(file: File): Promise<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(32, Math.round(img.width * scale));
        canvas.height = Math.max(32, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not initialize image canvas.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({ canvas, ctx });
      };
      img.onerror = () => reject(new Error('Could not read the selected image file.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to load the selected file.'));
    reader.readAsDataURL(file);
  });
}

export function CryptoStegDemo() {
  const [mode, setMode] = useState<Mode>('hide');
  const [message, setMessage] = useState('Top-secret note: interviewed for SWE role on Friday.');
  const [hidePassword, setHidePassword] = useState('demo2026');
  const [extractPassword, setExtractPassword] = useState('demo2026');
  const [carrierFile, setCarrierFile] = useState<File | null>(null);
  const [stegoDataUrl, setStegoDataUrl] = useState<string | null>(null);
  const [cipherPreview, setCipherPreview] = useState<string>('');
  const [stats, setStats] = useState<{ usedBytes: number; capacityBytes: number } | null>(null);
  const [extractFile, setExtractFile] = useState<File | null>(null);
  const [revealedMessage, setRevealedMessage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const hideInputRef = useRef<HTMLInputElement>(null);
  const extractInputRef = useRef<HTMLInputElement>(null);

  const handleEncryptAndEmbed = async () => {
    setError('');
    setBusy(true);
    try {
      const encrypted = await encryptMessageAes(message, hidePassword);
      let canvas: HTMLCanvasElement;
      let ctx: CanvasRenderingContext2D;

      if (carrierFile) {
        const loaded = await loadImageDataFromFile(carrierFile);
        canvas = loaded.canvas;
        ctx = loaded.ctx;
      } else {
        canvas = createCarrierCanvas();
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas unavailable.');
        ctx = context;
      }

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const stegoPixels = embedPayloadInRgba(imageData.data, encrypted);
      const outImageData = new ImageData(new Uint8ClampedArray(stegoPixels), canvas.width, canvas.height);
      ctx.putImageData(outImageData, 0, 0);

      const pngUrl = canvas.toDataURL('image/png');
      const capacityBytes = Math.floor((canvas.width * canvas.height * 3) / 8);

      setStegoDataUrl(pngUrl);
      setCipherPreview(bytesToBase64(encrypted).slice(0, 92));
      setStats({ usedBytes: encrypted.length + 8, capacityBytes });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Encryption failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleExtractAndDecrypt = async (useLastGenerated = false) => {
    setError('');
    setRevealedMessage(null);
    setBusy(true);
    try {
      let canvas: HTMLCanvasElement;
      let ctx: CanvasRenderingContext2D;

      if (useLastGenerated && stegoDataUrl) {
        const res = await new Promise<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }>(
          (resolve, reject) => {
            const img = new Image();
            img.onload = () => {
              const c = document.createElement('canvas');
              c.width = img.width;
              c.height = img.height;
              const context = c.getContext('2d');
              if (!context) return reject(new Error('Canvas unavailable.'));
              context.drawImage(img, 0, 0);
              resolve({ canvas: c, ctx: context });
            };
            img.onerror = () => reject(new Error('Failed to load generated PNG.'));
            img.src = stegoDataUrl;
          }
        );
        canvas = res.canvas;
        ctx = res.ctx;
      } else if (extractFile) {
        const loaded = await loadImageDataFromFile(extractFile);
        canvas = loaded.canvas;
        ctx = loaded.ctx;
      } else {
        throw new Error('Upload a stego PNG image first, or generate one in the Hide tab.');
      }

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const extractedBytes = extractPayloadFromRgba(imageData.data);
      const plaintext = await decryptMessageAes(extractedBytes, extractPassword);
      setRevealedMessage(plaintext);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed.');
    } finally {
      setBusy(false);
    }
  };

  const onFileSelect = (e: ChangeEvent<HTMLInputElement>, target: Mode) => {
    const file = e.target.files?.[0] || null;
    if (target === 'hide') setCarrierFile(file);
    else setExtractFile(file);
    setError('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Cryptography tool mode"
          className="inline-flex p-1 bg-zinc-200/70 rounded-lg"
        >
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'hide'}
            onClick={() => {
              setMode('hide');
              setError('');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
              mode === 'hide' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Encrypt &amp; Hide
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'extract'}
            onClick={() => {
              setMode('extract');
              setError('');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
              mode === 'extract' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
            Extract &amp; Decrypt
          </button>
        </div>

        <span className="text-xs font-mono text-zinc-500">Runs 100% locally in your browser</span>
      </div>

      {mode === 'hide' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="crypto-msg" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Secret message
              </label>
              <textarea
                id="crypto-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a confidential message to encrypt and embed..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-950 focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="crypto-pw-hide" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Encryption password (min 4 chars)
              </label>
              <input
                id="crypto-pw-hide"
                type="password"
                value={hidePassword}
                onChange={(e) => setHidePassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-950 font-mono focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-zinc-700 mb-1.5">
                Carrier image (optional)
              </span>
              <input
                ref={hideInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => onFileSelect(e, 'hide')}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => hideInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium text-zinc-700 bg-zinc-50 border border-dashed border-zinc-300 rounded-lg hover:border-zinc-500 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {carrierFile ? carrierFile.name : 'Upload image (or use default PNG carrier)'}
              </button>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleEncryptAndEmbed}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-zinc-950 rounded-lg hover:bg-[#2563EB] disabled:opacity-60 transition-colors"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              {busy ? 'Encrypting...' : 'Encrypt & Embed into PNG'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 flex flex-col justify-between gap-4">
            {stegoDataUrl ? (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      Embedded in lossless PNG
                    </span>
                    {stats && (
                      <span className="font-mono text-zinc-500 tabular-nums">
                        {stats.usedBytes} / {stats.capacityBytes} B
                      </span>
                    )}
                  </div>
                  <img
                    src={stegoDataUrl}
                    alt="Generated steganography PNG containing encrypted message"
                    className="w-full rounded-lg border border-zinc-200"
                  />
                  <div className="p-2.5 rounded-lg bg-white border border-zinc-200">
                    <p className="text-[11px] font-medium text-zinc-500 mb-1">
                      AES-256-GCM Ciphertext (Base64 preview)
                    </p>
                    <p className="font-mono text-[11px] text-zinc-700 break-all">
                      {cipherPreview}…
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={stegoDataUrl}
                    download="secret-stego.png"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-100 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Download PNG
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('extract');
                      setExtractPassword(hidePassword);
                      setRevealedMessage(null);
                      setError('');
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] transition-colors"
                  >
                    Test Decrypt →
                  </button>
                </div>
              </>
            ) : (
              <div className="h-full min-h-[210px] flex flex-col items-center justify-center text-center text-sm text-zinc-500 px-4">
                <Lock className="w-6 h-6 text-zinc-400 mb-2" aria-hidden="true" />
                <p className="font-medium text-zinc-700">No stego PNG generated yet</p>
                <p className="text-xs mt-1 max-w-[28ch]">
                  Click “Encrypt &amp; Embed into PNG” to derive a PBKDF2 key, encrypt with AES-256-GCM, and hide the bits inside RGB pixels.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <span className="block text-xs font-medium text-zinc-700 mb-1.5">
                Stego PNG image
              </span>
              <input
                ref={extractInputRef}
                type="file"
                accept="image/png"
                onChange={(e) => onFileSelect(e, 'extract')}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => extractInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium text-zinc-700 bg-zinc-50 border border-dashed border-zinc-300 rounded-lg hover:border-zinc-500 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {extractFile ? extractFile.name : 'Upload a PNG created with this tool'}
              </button>
            </div>

            <div>
              <label htmlFor="crypto-pw-ext" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Decryption password
              </label>
              <input
                id="crypto-pw-ext"
                type="password"
                value={extractPassword}
                onChange={(e) => setExtractPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg text-zinc-950 font-mono focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              {stegoDataUrl && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleExtractAndDecrypt(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors"
                >
                  <Unlock className="w-4 h-4" aria-hidden="true" />
                  Decrypt Last Generated PNG
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => handleExtractAndDecrypt(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 disabled:opacity-60 transition-colors"
              >
                <Unlock className="w-4 h-4" aria-hidden="true" />
                {busy ? 'Extracting...' : 'Extract & Decrypt Uploaded PNG'}
              </button>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-zinc-50 border border-zinc-200 flex flex-col justify-center">
            {revealedMessage !== null ? (
              <div className="space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  Integrity verified &amp; decrypted
                </p>
                <div className="p-4 rounded-lg bg-white border border-zinc-200 text-sm text-zinc-900 whitespace-pre-wrap break-words">
                  {revealedMessage}
                </div>
              </div>
            ) : (
              <div className="text-center text-sm text-zinc-500">
                <Unlock className="w-6 h-6 text-zinc-400 mx-auto mb-2" aria-hidden="true" />
                <p className="font-medium text-zinc-700">Ready to extract</p>
                <p className="text-xs mt-1">
                  Try entering a wrong password to verify AES-GCM authentication catches tampering or invalid keys.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
