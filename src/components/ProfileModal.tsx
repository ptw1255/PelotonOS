import { useState } from "react";
import { X } from "lucide-react";
import { POWER_ZONES, zoneWattBounds } from "../lib/bikePhysics";
import type { RiderProfile } from "../lib/profiles";

interface ProfileModalProps {
  rider: RiderProfile;
  onSave: (updated: RiderProfile) => void;
  onClose: () => void;
}

export function ProfileModal({ rider, onSave, onClose }: ProfileModalProps) {
  const [name, setName] = useState(rider.name);
  const [ftp, setFtp] = useState(rider.ftp);
  const [maxHr, setMaxHr] = useState(rider.maxHr);
  const [weeklyGoal, setWeeklyGoal] = useState(rider.weeklyGoalMinutes);

  function handleSave() {
    const cleanName = name.trim() || rider.name;
    const initials = cleanName
      .split(/\s+/)
      .map((s) => s[0]?.toUpperCase() ?? "")
      .join("")
      .slice(0, 2) || rider.initials;
    onSave({
      ...rider,
      name: cleanName,
      initials,
      ftp: Math.max(60, Math.min(500, Math.round(ftp))),
      maxHr: Math.max(120, Math.min(220, Math.round(maxHr))),
      weeklyGoalMinutes: Math.max(30, Math.min(900, Math.round(weeklyGoal))),
    });
    onClose();
  }

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/58 backdrop-blur-xl p-6 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="liquid-glass w-full max-w-[540px] rounded-[28px] p-6 cursor-default"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-bold text-white"
              style={{ backgroundColor: rider.accentColor }}
            >
              {rider.initials}
            </span>
            <div>
              <h2 className="text-[17px] font-bold text-white">Edit Rider Profile</h2>
              <p className="text-[12px] text-[#a1a1aa]">
                All 7 power zones update automatically from FTP.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-[#d4d4d8] hover:bg-white/[0.15]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-[#a1a1aa]">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/[0.12] bg-[#0e1016] px-3 py-2 text-[13px] text-white outline-none focus:border-[#0a84ff]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-[#a1a1aa]">FTP (Watts)</span>
            <input
              type="number"
              value={ftp}
              onChange={(e) => setFtp(Number(e.target.value) || 60)}
              className="w-full rounded-xl border border-white/[0.12] bg-[#0e1016] px-3 py-2 text-[13px] text-white tabular-nums outline-none focus:border-[#0a84ff]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-[#a1a1aa]">Max Heart Rate</span>
            <input
              type="number"
              value={maxHr}
              onChange={(e) => setMaxHr(Number(e.target.value) || 120)}
              className="w-full rounded-xl border border-white/[0.12] bg-[#0e1016] px-3 py-2 text-[13px] text-white tabular-nums outline-none focus:border-[#0a84ff]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-[#a1a1aa]">Weekly Goal (min)</span>
            <input
              type="number"
              value={weeklyGoal}
              onChange={(e) => setWeeklyGoal(Number(e.target.value) || 30)}
              className="w-full rounded-xl border border-white/[0.12] bg-[#0e1016] px-3 py-2 text-[13px] text-white tabular-nums outline-none focus:border-[#0a84ff]"
            />
          </label>
        </div>

        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#0e1016] p-3.5">
          <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
            Calculated Power Zones
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {POWER_ZONES.map((z) => {
              const b = zoneWattBounds(z.zone, ftp);
              return (
                <div
                  key={z.zone}
                  className="rounded-lg px-1.5 py-2 text-center"
                  style={{ backgroundColor: z.softBg }}
                >
                  <div className="text-[11px] font-bold" style={{ color: z.color }}>
                    {z.short}
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#e4e4e7] tabular-nums whitespace-nowrap">
                    {b.max === null ? `${b.min}+` : `${b.min}–${b.max}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="apple-btn-glass px-5 py-2 text-[13px] font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="apple-btn-blue px-6 py-2 text-[13px] font-semibold"
          >
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
}
