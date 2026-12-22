"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Mic, Sparkles, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ParsedListing } from "@/lib/ai/listing-parser-schema";

interface AiListingParserProps { onParsed: (data: ParsedListing) => void; }
type RecordingStatus = "idle" | "recording" | "processing";

const MAX_AUDIO_BYTES = 3.5 * 1024 * 1024;
const MAX_RECORDING_MS = 120_000;
const PREFERRED_MIME_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"];

function duration(seconds: number) {
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, "0")}`;
}

function extensionFor(mimeType: string) {
  const type = mimeType.split(";", 1)[0]?.toLowerCase() ?? "";
  if (type.includes("m4a") || type === "audio/mp4") return "m4a";
  if (type.includes("ogg")) return "ogg";
  if (type.includes("mpeg") || type.includes("mp3")) return "mp3";
  if (type.includes("wav")) return "wav";
  if (type.includes("flac")) return "flac";
  if (type.includes("aac")) return "aac";
  return "webm";
}

export function AiListingParser({ onParsed }: AiListingParserProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [recordingStatus, setRecordingStatus] = useState<RecordingStatus>("idle");
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const selectedMimeTypeRef = useRef("audio/webm");
  const submitOnStopRef = useRef(false);
  const finishRecordingRef = useRef<(submit: boolean) => void>(() => undefined);
  const isBusy = loading || recordingStatus !== "idle";

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  async function uploadAudio(blob: Blob, mimeType: string) {
    if (blob.size === 0) {
      setError("No audio was captured. Please try again.");
      setRecordingStatus("idle");
      return;
    }
    if (blob.size > MAX_AUDIO_BYTES) {
      setError("Recording is too large. Please make a shorter recording and try again.");
      setRecordingStatus("idle");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("audio", blob, `listing-note.${extensionFor(mimeType)}`);
      const response = await fetch("/api/admin/parse-listing-audio", { method: "POST", body: formData });
      let payload: { transcript?: string; data?: ParsedListing; error?: string };
      try {
        payload = (await response.json()) as { transcript?: string; data?: ParsedListing; error?: string };
      } catch {
        throw new Error("The server returned an unexpected response. Please sign in again and retry.");
      }
      if (!response.ok || !payload.data || typeof payload.transcript !== "string") {
        throw new Error(payload.error ?? "Unable to process this recording. Please try again.");
      }
      setText(payload.transcript);
      onParsed(payload.data);
      setSuccess("Voice captured and fields filled below—review the values, attach photos, and click Save.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to process this recording. Please try again.");
    } finally {
      setRecordingStatus("idle");
    }
  }

  const finishRecording = useCallback((submit: boolean) => {
    const recorder = recorderRef.current;
    submitOnStopRef.current = submit;
    setSecondsElapsed(0);
    if (!recorder || recorder.state === "inactive") {
      stopTracks();
      setRecordingStatus("idle");
      return;
    }
    setRecordingStatus(submit ? "processing" : "idle");
    recorder.stop();
  }, [stopTracks]);
  useEffect(() => {
    finishRecordingRef.current = finishRecording;
  }, [finishRecording]);

  useEffect(() => {
    if (recordingStatus !== "recording") return;
    const intervalId = window.setInterval(() => setSecondsElapsed((current) => Math.min(current + 1, 120)), 1000);
    const maxDurationId = window.setTimeout(() => finishRecordingRef.current(true), MAX_RECORDING_MS);
    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(maxDurationId);
    };
  }, [recordingStatus]);

  useEffect(() => () => {
    submitOnStopRef.current = false;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null;
      recorder.stop();
    }
    stopTracks();
  }, [stopTracks]);

  async function startRecording() {
    setError(null);
    setSuccess(null);
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Voice dictation is unavailable in this browser. Please type or paste the listing instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const preferred = PREFERRED_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
      selectedMimeTypeRef.current = preferred ?? "audio/webm";
      const recorder = preferred ? new MediaRecorder(stream, { mimeType: preferred }) : new MediaRecorder(stream);
      chunksRef.current = [];
      submitOnStopRef.current = false;
      recorder.ondataavailable = (event) => { if (event.data.size > 0) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        const mimeType = recorder.mimeType || selectedMimeTypeRef.current || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const shouldSubmit = submitOnStopRef.current;
        recorderRef.current = null;
        stopTracks();
        if (shouldSubmit) void uploadAudio(blob, mimeType);
        else setRecordingStatus("idle");
      };
      recorder.onerror = () => {
        stopTracks();
        recorderRef.current = null;
        setRecordingStatus("idle");
        setError("Recording stopped unexpectedly. Please try again or paste the listing.");
      };
      recorderRef.current = recorder;
      setSecondsElapsed(0);
      setRecordingStatus("recording");
      recorder.start();
    } catch (recordingError) {
      stopTracks();
      const name = recordingError instanceof DOMException ? recordingError.name : "";
      if (name === "NotAllowedError") setError("Microphone permission was denied. Allow microphone access or paste the listing instead.");
      else if (name === "NotFoundError") setError("No microphone was found. Connect one or paste the listing instead.");
      else setError("Unable to start voice dictation. Please type or paste the listing instead.");
    }
  }

  async function handleParse() {
    const trimmed = text.trim();
    setError(null);
    setSuccess(null);
    if (trimmed.length < 10) {
      setError("Paste at least 10 characters of listing details first.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/admin/parse-listing", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: trimmed }),
      });
      let payload: { data?: ParsedListing; error?: string };
      try { payload = (await response.json()) as { data?: ParsedListing; error?: string }; }
      catch { throw new Error("The server returned an unexpected response. Please sign in again and retry."); }
      if (!response.ok || !payload.data) throw new Error(payload.error ?? "Unable to auto-fill this listing. Please try again.");
      onParsed(payload.data);
      setSuccess("Fields filled below—review the values, attach photos, and click Save.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to auto-fill this listing. Please try again.");
    } finally { setLoading(false); }
  }

  return <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-xs sm:p-6">
    <div className="flex items-start gap-3"><span className="rounded-xl bg-emerald-700 p-2 text-white"><Sparkles className="size-4" /></span><div><h2 className="text-base font-bold text-slate-900">Paste or dictate to auto-fill</h2><p className="mt-0.5 text-sm text-slate-600">Turn a broker message or voice note into editable listing details. Review every field before saving.</p></div></div>
    <label htmlFor="ai-listing-text" className="sr-only">Listing details to auto-fill</label>
    <textarea id="ai-listing-text" value={text} onChange={(event) => { setText(event.target.value); setError(null); setSuccess(null); }} maxLength={4000} disabled={isBusy} placeholder="10 Marla kothi, Sector 82 Mohali. 4 BHK, north facing, 40 ft road, GMADA approved. Demand 2.35 Cr. Airport 15 min." className="mt-4 min-h-32 w-full rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100 disabled:bg-slate-50" />
    <p className="mt-2 text-xs text-slate-500">Please remove or skip seller phone numbers and personal contact details before pasting or dictating.</p>
    {recordingStatus === "recording" ? <p className="mt-3 flex items-center gap-2 text-sm font-medium text-red-700"><span className="size-2 animate-pulse rounded-full bg-red-600" />Recording {duration(secondsElapsed)} / 2:00</p> : null}
    {recordingStatus === "processing" ? <p className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-800"><Loader2 className="size-4 animate-spin" />Processing voice note…</p> : null}
    {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
    {success ? <p className="mt-3 text-sm font-medium text-emerald-800">{success}</p> : null}
    <div className="mt-4 flex flex-wrap gap-2">
      {recordingStatus === "recording" ? <><Button type="button" onClick={() => finishRecording(true)} className="h-10 rounded-xl bg-red-700 px-4 text-white hover:bg-red-800"><Square className="size-4" />Stop &amp; Auto-Fill</Button><Button type="button" variant="outline" onClick={() => finishRecording(false)} className="h-10 rounded-xl border-slate-300">Cancel</Button></> : <><Button type="button" onClick={handleParse} disabled={isBusy || text.trim().length < 10} className="h-10 rounded-xl bg-emerald-700 px-4 text-white hover:bg-emerald-800">{loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}{loading ? "Filling details..." : "Auto-Fill Details"}</Button><Button type="button" variant="outline" onClick={startRecording} disabled={isBusy} className="h-10 rounded-xl border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100"><Mic className="size-4" />Dictate Listing</Button>{text && !isBusy ? <Button type="button" variant="outline" onClick={() => { setText(""); setError(null); setSuccess(null); }} className="h-10 rounded-xl border-slate-300">Clear</Button> : null}</>}
    </div>
  </section>;
}
