import { useMemo, useState } from "react";
import {
  CheckCircle2,
  KeyRound,
  RefreshCw,
  ScanFace,
  Smartphone,
  Tv,
  X,
} from "lucide-react";

export interface AppleTvAccount {
  email: string;
  name: string;
  signedInAt: string;
}

interface AppleTvSignInModalProps {
  account: AppleTvAccount | null;
  defaultName: string;
  onSignIn: (account: AppleTvAccount) => void;
  onSignOut: () => void;
  onClose: () => void;
}

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateActivationCode(): string {
  const part = () =>
    Array.from({ length: 3 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
  return `${part()}-${part()}`;
}

/** Deterministic crisp SVG QR-style matrix derived from the activation code */
function QrCodeSvg({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (ox: number, oy: number) => {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const border = x === 0 || x === 6 || y === 0 || y === 6;
          const center = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          grid[oy + y][ox + x] = border || center;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(size - 7, 0);
    drawFinder(0, size - 7);

    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const inTopLeft = x < 8 && y < 8;
        const inTopRight = x >= size - 8 && y < 8;
        const inBottomLeft = x < 8 && y >= size - 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        hash ^= (x * 31 + y * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        grid[y][x] = (hash >>> 0) % 100 < 52;
      }
    }
    return grid;
  }, [seed]);

  return (
    <div className="rounded-[20px] bg-white p-3 shadow-[0_12px_32px_rgba(0,0,0,0.38)]">
      <svg viewBox="0 0 21 21" className="h-[132px] w-[132px]" shapeRendering="crispEdges">
        {cells.map((row, y) =>
          row.map((on, x) =>
            on ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#0a0b0e" rx={0.14} /> : null
          )
        )}
      </svg>
    </div>
  );
}

export function AppleTvSignInModal({
  account,
  defaultName,
  onSignIn,
  onSignOut,
  onClose,
}: AppleTvSignInModalProps) {
  const [tab, setTab] = useState<"iphone" | "passkey">("iphone");
  const [code, setCode] = useState(generateActivationCode);
  const [email, setEmail] = useState(`${defaultName.toLowerCase().replace(/[^a-z0-9]/g, "") || "alex"}@icloud.com`);
  const [verifying, setVerifying] = useState(false);

  function finishSignIn(nextEmail: string) {
    setVerifying(true);
    window.setTimeout(() => {
      onSignIn({
        email: nextEmail.trim() || "alex@icloud.com",
        name: defaultName,
        signedInAt: new Date().toISOString(),
      });
      setVerifying(false);
    }, 750);
  }

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/58 backdrop-blur-xl p-5 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="liquid-glass relative w-full max-w-[600px] rounded-[28px] p-6 cursor-default"
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.1] text-white/80 transition hover:bg-white/[0.2]"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 pr-10">
          <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white/[0.12] border border-white/[0.2] shadow-inner">
            <Tv className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.025em] text-white">
              {account ? "Apple TV Account" : "Sign in to Apple TV"}
            </h2>
            <p className="text-[12px] text-[var(--os-secondary)]">
              {account
                ? "Synced with your Up Next queue and Apple TV+ library."
                : "Use your iPhone or Passkey for instant, password-free tvOS sign-in."}
            </p>
          </div>
        </div>

        {account ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between gap-4 rounded-[20px] border border-white/[0.14] bg-white/[0.05] px-5 py-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 text-[#30d158]" />
                <div>
                  <div className="text-[14px] font-semibold text-white">{account.email}</div>
                  <div className="text-[11px] text-[var(--os-secondary)]">
                    Active Apple TV+ session · Up Next synced
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-[#30d158]/20 px-3 py-1 text-[11px] font-semibold text-[#30d158] whitespace-nowrap">
                Signed In
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                onClick={onSignOut}
                className="apple-btn-destructive px-5 py-2 text-[12px] font-semibold"
              >
                Sign Out
              </button>
              <button
                onClick={onClose}
                className="apple-btn-prominent px-6 py-2 text-[12px] font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Segmented Switcher */}
            <div className="mt-5 inline-flex rounded-full border border-white/[0.12] bg-black/30 p-1">
              <button
                onClick={() => setTab("iphone")}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-semibold transition whitespace-nowrap"
                style={{
                  backgroundColor: tab === "iphone" ? "rgba(255,255,255,0.18)" : "transparent",
                  color: tab === "iphone" ? "#fff" : "rgba(235,235,245,0.65)",
                }}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Sign in with iPhone
              </button>
              <button
                onClick={() => setTab("passkey")}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-semibold transition whitespace-nowrap"
                style={{
                  backgroundColor: tab === "passkey" ? "rgba(255,255,255,0.18)" : "transparent",
                  color: tab === "passkey" ? "#fff" : "rgba(235,235,245,0.65)",
                }}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Apple Account &amp; Passkey
              </button>
            </div>

            {tab === "iphone" ? (
              <div className="mt-5 flex items-center gap-6 rounded-[22px] border border-white/[0.1] bg-black/24 p-5">
                <QrCodeSvg seed={code} />

                <div className="flex-1 space-y-3">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--os-muted)]">
                      Activation Code
                    </div>
                    <div className="mt-1 flex items-center gap-2.5">
                      <span className="font-mono text-[28px] font-bold tracking-[0.14em] text-white tabular-nums">
                        {code}
                      </span>
                      <button
                        onClick={() => setCode(generateActivationCode())}
                        className="rounded-full bg-white/[0.08] p-1.5 text-white/70 transition hover:bg-white/[0.16] hover:text-white"
                        title="Generate new code"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[12px] leading-relaxed text-[var(--os-secondary)]">
                    Scan the QR code with your iPhone camera or go to{" "}
                    <span className="font-semibold text-white">activate.apple.com</span> and enter this code.
                  </p>

                  <button
                    disabled={verifying}
                    onClick={() => finishSignIn(email)}
                    className="apple-btn-blue gap-2 px-5 py-2.5 text-[12px] font-semibold disabled:opacity-70"
                  >
                    <ScanFace className="h-4 w-4" />
                    {verifying ? "Confirming with Face ID…" : "Approve on iPhone (Face ID)"}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  finishSignIn(email);
                }}
                className="mt-5 space-y-4 rounded-[22px] border border-white/[0.1] bg-black/24 p-5"
              >
                <label className="block space-y-1.5">
                  <span className="text-[11px] font-semibold text-[var(--os-secondary)]">
                    Apple Account Email
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@icloud.com"
                    className="w-full rounded-2xl border border-white/[0.16] bg-white/[0.06] px-4 py-3 text-[14px] text-white outline-none focus:border-[#0a84ff]"
                  />
                </label>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-[var(--os-muted)]">
                    Simulated Passkey flow (no real Apple password required).
                  </span>
                  <button
                    type="submit"
                    disabled={verifying}
                    className="apple-btn-blue gap-2 px-5 py-2.5 text-[12px] font-semibold disabled:opacity-70"
                  >
                    <ScanFace className="h-4 w-4" />
                    {verifying ? "Verifying Passkey…" : "Continue with Passkey"}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
