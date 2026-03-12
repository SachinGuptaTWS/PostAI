"use client";

import { useState, useRef, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { AiIdentifyResult, AiSuggestion } from "@/types";
import {
  ArrowUpTrayIcon,
  DocumentMagnifyingGlassIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  UserIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

type ScanState = "idle" | "uploading" | "result" | "done";

const panel: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: "10px",
  boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
};

const panelHeader: React.CSSProperties = {
  padding: "14px 20px",
  borderBottom: "1px solid #f3f4f6",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
};

const fieldRow: React.CSSProperties = {
  display: "flex",
  padding: "10px 0",
  borderBottom: "1px solid #f9fafb",
  gap: "12px",
};

const confidenceCfg = {
  high:   { label: "High confidence match",               bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0" },
  medium: { label: "Medium confidence — review suggested", bg: "#fffbeb", color: "#92400e", border: "#fde68a" },
  low:    { label: "Low confidence — manual review needed", bg: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
  none:   { label: "No match found — assign manually",     bg: "#f9fafb", color: "#6b7280", border: "#e5e7eb" },
};

export default function ScanInterface() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [state, setState] = useState<ScanState>("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<AiIdentifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  function loadFile(f: File) {
    setError(null); setResult(null); setState("idle"); setSelectedUserId(null);
    setPreview(URL.createObjectURL(f));
    setFile(f);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) loadFile(f);
  }

  function clearImage() {
    setPreview(null); setFile(null); setResult(null);
    setError(null); setState("idle"); setSelectedUserId(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function handleIdentify() {
    if (!file) return;
    setError(null); setState("uploading");
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch("/api/ai/identify", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Identification failed."); setState("idle"); return; }
      setResult(data);
      setState("result");
      if (data.matchedUser) setSelectedUserId(data.matchedUser.id);
    } catch {
      setError("An unexpected error occurred during identification.");
      setState("idle");
    }
  }

  async function handleConfirm() {
    if (!result) return;
    setConfirming(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverName: result.extractedName || "Unknown",
          department: result.extractedDepartment || "Unknown",
          address: result.extractedAddress ?? result.resolvedAddressFromPincode ?? undefined,
          pincode: result.extractedPincode ?? result.resolvedPincodeFromAddress ?? undefined,
          userId: selectedUserId,
          fromScan: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed to register post."); return; }
      setState("done");
    } catch {
      setError("Failed to register post.");
    } finally { setConfirming(false); }
  }

  function reset() { clearImage(); }

  const conf = result ? (confidenceCfg[result.confidence] ?? confidenceCfg.none) : null;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", alignItems: "start" }}>

      {/* ── Left: Upload ── */}
      <div style={panel}>
        <div style={panelHeader}>
          <div>
            <p style={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>Parcel Image</p>
            <p style={{ fontSize: "12px", color: "#9ca3af", marginTop: "2px" }}>JPG, PNG, WEBP — max 10 MB</p>
          </div>
        </div>

        <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Drop zone / Preview */}
          {!preview ? (
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) loadFile(f); }}
              style={{
                border: `2px dashed ${dragOver ? "#2563eb" : "#d1d5db"}`,
                borderRadius: "10px",
                background: dragOver ? "#eff6ff" : "#fafafa",
                padding: "48px 24px",
                display: "flex", flexDirection: "column", alignItems: "center", gap: "10px",
                cursor: "pointer", transition: "border-color 0.15s, background 0.15s",
              }}
            >
              <div style={{ width: "44px", height: "44px", borderRadius: "10px", background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ArrowUpTrayIcon style={{ width: "22px", height: "22px", color: "#2563eb" }} />
              </div>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: "14px", fontWeight: 500, color: "#374151" }}>Click to upload</p>
                <p style={{ fontSize: "12px", color: "#9ca3af", marginTop: "3px" }}>or drag and drop</p>
              </div>
            </div>
          ) : (
            <div style={{ position: "relative" }}>
              <Image
                src={preview} alt="Parcel preview" width={500} height={400}
                style={{ width: "100%", borderRadius: "8px", border: "1px solid #e5e7eb", objectFit: "contain", maxHeight: "280px" }}
                unoptimized
              />
              <button
                onClick={clearImage}
                style={{
                  position: "absolute", top: "8px", right: "8px",
                  background: "#fff", border: "1px solid #e5e7eb",
                  borderRadius: "50%", width: "28px", height: "28px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                }}
              >
                <XMarkIcon style={{ width: "14px", height: "14px", color: "#6b7280" }} />
              </button>
            </div>
          )}

          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} style={{ display: "none" }} />

          {/* Identify button */}
          {file && state !== "done" && (
            <button
              onClick={handleIdentify}
              disabled={state === "uploading" || state === "result"}
              style={{
                width: "100%", padding: "10px 16px", borderRadius: "7px",
                background: state === "uploading" ? "#93c5fd" : state === "result" ? "#e5e7eb" : "#2563eb",
                color: state === "result" ? "#9ca3af" : "#fff",
                border: "none", fontSize: "14px", fontWeight: 600,
                cursor: (state === "uploading" || state === "result") ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                fontFamily: "inherit",
              }}
            >
              {state === "uploading" ? (
                <>
                  <svg style={{ animation: "spin 1s linear infinite", width: "16px", height: "16px" }} viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
                    <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                  Identifying...
                </>
              ) : (
                <>
                  <DocumentMagnifyingGlassIcon style={{ width: "16px", height: "16px" }} />
                  {state === "result" ? "Identified" : "Identify Recipient"}
                </>
              )}
            </button>
          )}

          {/* Error */}
          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "12px 14px", display: "flex", gap: "10px" }}>
              <ExclamationCircleIcon style={{ width: "16px", height: "16px", color: "#ef4444", flexShrink: 0, marginTop: "1px" }} />
              <p style={{ fontSize: "13px", color: "#b91c1c" }}>{error}</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Right: Result ── */}
      <div style={panel}>
        <div style={panelHeader}>
          <div>
            <p style={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>Identification Result</p>
            <p style={{ fontSize: "12px", color: "#9ca3af", marginTop: "2px" }}>
              {state === "idle" && "Awaiting image"}
              {state === "uploading" && "Processing..."}
              {state === "result" && "Review and confirm"}
              {state === "done" && "Post registered"}
            </p>
          </div>
        </div>

        <div style={{ padding: "20px", flex: 1 }}>

          {/* Idle */}
          {state === "idle" && (
            <div style={{ padding: "60px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "10px", background: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <DocumentMagnifyingGlassIcon style={{ width: "24px", height: "24px", color: "#d1d5db" }} />
              </div>
              <p style={{ fontSize: "13.5px", color: "#9ca3af", textAlign: "center" }}>Upload an image and click Identify to see results</p>
            </div>
          )}

          {/* Uploading */}
          {state === "uploading" && (
            <div style={{ padding: "60px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "36px", height: "36px", border: "3px solid #bfdbfe", borderTopColor: "#2563eb", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              <p style={{ fontSize: "13.5px", color: "#6b7280" }}>Analysing with AI...</p>
            </div>
          )}

          {/* Done */}
          {state === "done" && (
            <div style={{ padding: "48px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: "14px" }}>
              <CheckCircleIcon style={{ width: "44px", height: "44px", color: "#16a34a" }} />
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: "15px", fontWeight: 600, color: "#111827" }}>Post registered</p>
                <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>Recipient has been notified by email.</p>
              </div>
              <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                <button onClick={() => router.push("/admin/posts")} style={{ padding: "8px 16px", borderRadius: "7px", background: "#fff", color: "#374151", border: "1px solid #d1d5db", fontSize: "13.5px", fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
                  View Posts
                </button>
                <button onClick={reset} style={{ padding: "8px 16px", borderRadius: "7px", background: "#2563eb", color: "#fff", border: "none", fontSize: "13.5px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  Scan Another
                </button>
              </div>
            </div>
          )}

          {/* Result */}
          {state === "result" && result && (
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>

              {/* Extracted fields */}
              <div>
                <p style={{ fontSize: "11px", fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "10px" }}>Extracted from image</p>
                <div style={{ border: "1px solid #e5e7eb", borderRadius: "8px", overflow: "hidden" }}>
                  {[
                    { label: "Recipient name", value: result.extractedName },
                    { label: "Department", value: result.extractedDepartment },
                    { label: "Address", value: result.extractedAddress },
                    { label: "PIN code", value: result.extractedPincode },
                    ...(result.resolvedAddressFromPincode ? [{ label: "Address for PIN (Postal API)", value: result.resolvedAddressFromPincode }] : []),
                    ...(result.resolvedPincodeFromAddress ? [{ label: "PIN for address (Postal API)", value: result.resolvedPincodeFromAddress }] : []),
                  ].map(({ label, value }, i, arr) => (
                    <div key={label} style={{ display: "flex", gap: "12px", padding: "9px 14px", borderBottom: i < arr.length - 1 ? "1px solid #f3f4f6" : "none", background: "#fafafa" }}>
                      <span style={{ fontSize: "12px", color: "#9ca3af", width: "110px", flexShrink: 0, paddingTop: "1px" }}>{label}</span>
                      <span style={{ fontSize: "13.5px", color: value ? "#111827" : "#d1d5db", fontWeight: value ? 500 : 400 }}>{value || "Not detected"}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Confidence */}
              {conf && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 14px", borderRadius: "8px", background: conf.bg, border: `1px solid ${conf.border}` }}>
                  <CheckCircleIcon style={{ width: "15px", height: "15px", color: conf.color, flexShrink: 0 }} />
                  <p style={{ fontSize: "13px", fontWeight: 500, color: conf.color }}>{conf.label}</p>
                </div>
              )}

              {/* Matched user */}
              {result.matchedUser && (
                <div>
                  <p style={{ fontSize: "11px", fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "10px" }}>Matched user</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 14px", borderRadius: "8px", background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <UserIcon style={{ width: "18px", height: "18px", color: "#16a34a" }} />
                    </div>
                    <div>
                      <p style={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>{result.matchedUser.name}</p>
                      <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>{result.matchedUser.rollNumber} · {result.matchedUser.department}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {result.suggestions.length > 0 && (
                <div>
                  <p style={{ fontSize: "11px", fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "10px" }}>
                    {result.matchedUser ? "Other suggestions" : "Select probable recipient"}
                  </p>
                  <div style={{ border: "1px solid #e5e7eb", borderRadius: "8px", overflow: "hidden" }}>
                    {result.suggestions.map((s: AiSuggestion, i: number, arr: AiSuggestion[]) => {
                      const isSelected = selectedUserId === s.userId;
                      return (
                        <button
                          key={s.userId}
                          onClick={() => setSelectedUserId(s.userId)}
                          style={{
                            width: "100%", display: "flex", alignItems: "flex-start", gap: "12px",
                            padding: "12px 14px", textAlign: "left", cursor: "pointer",
                            background: isSelected ? "#eff6ff" : "#fff",
                            border: "none", borderBottom: i < arr.length - 1 ? "1px solid #f3f4f6" : "none",
                            fontFamily: "inherit", transition: "background 0.1s",
                          }}
                        >
                          <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: isSelected ? "#dbeafe" : "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "1px" }}>
                            <UserIcon style={{ width: "15px", height: "15px", color: isSelected ? "#2563eb" : "#9ca3af" }} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: "13.5px", fontWeight: 500, color: "#111827" }}>{s.name}</p>
                            <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>{s.rollNumber} · {s.department}</p>
                            <p style={{ fontSize: "11.5px", color: "#9ca3af", marginTop: "3px" }}>{s.reason}</p>
                          </div>
                          {isSelected && <CheckCircleIcon style={{ width: "16px", height: "16px", color: "#2563eb", flexShrink: 0, marginTop: "2px" }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Confirm / Cancel */}
              <div style={{ display: "flex", gap: "10px", paddingTop: "2px" }}>
                <button
                  onClick={handleConfirm}
                  disabled={confirming}
                  style={{
                    flex: 1, padding: "10px 16px", borderRadius: "7px",
                    background: confirming ? "#93c5fd" : "#2563eb", color: "#fff",
                    border: "none", fontSize: "13.5px", fontWeight: 600,
                    cursor: confirming ? "not-allowed" : "pointer", fontFamily: "inherit",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                  }}
                >
                  {confirming ? "Registering..." : "Confirm & Register Post"}
                </button>
                <button
                  onClick={reset}
                  style={{
                    padding: "10px 16px", borderRadius: "7px",
                    background: "#fff", color: "#374151",
                    border: "1px solid #d1d5db", fontSize: "13.5px", fontWeight: 500,
                    cursor: "pointer", fontFamily: "inherit",
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Keyframe for spinner */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
