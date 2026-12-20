"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Plays a narration MP3 with its WebVTT captions and reports where it is:
 * play/pause/stop/seek, the current time, and the caption being spoken.
 *
 * The audio is fetched as a blob so seeking works on static hosts that
 * don't support HTTP range requests (Cloudflare Pages).
 */

export interface Cue {
  index: number;
  start: number;
  end: number;
  text: string;
}

/** "00:01:23,456" or "01:23.456" → seconds. */
const parseTimestamp = (raw: string) => {
  const parts = raw.trim().replace(",", ".").split(":").map(Number);
  return parts.reduce((total, part) => total * 60 + part, 0);
};

export function parseVtt(text: string): Cue[] {
  const cues: Cue[] = [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].includes("-->")) continue;
    const [start, end] = lines[i].split("-->");
    const textLines: string[] = [];
    while (i + 1 < lines.length && lines[i + 1].trim() !== "") textLines.push(lines[++i].trim());
    cues.push({ index: cues.length, start: parseTimestamp(start), end: parseTimestamp(end), text: textLines.join(" ") });
  }
  return cues;
}

export function useNarration(
  audioUrl: string,
  captionsUrl: string,
  { onEnded }: { onEnded?: () => void } = {},
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [cues, setCues] = useState<Cue[]>([]);
  const [src, setSrc] = useState(audioUrl);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRateState] = useState(1);

  useEffect(() => {
    let cancelled = false;
    let objectUrl = "";
    fetch(captionsUrl)
      .then((res) => res.text())
      .then((text) => !cancelled && setCues(parseVtt(text)))
      .catch((err) => console.error("Failed to load captions:", err));
    fetch(audioUrl)
      .then((res) => res.blob())
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      })
      .catch((err) => console.error("Failed to load narration:", err));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [audioUrl, captionsUrl]);

  // The caption being spoken; between captions, the last one started.
  let activeCue: Cue | null = null;
  if (currentTime > 0) {
    for (const cue of cues) {
      if (cue.start <= currentTime) activeCue = cue;
      else break;
    }
  }

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setPlaying(false);
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setPlaying(false);
    setCurrentTime(0);
  }, []);

  /** Playback speed, e.g. 1.5 for 1.5×. */
  const setRate = useCallback((next: number) => {
    const audio = audioRef.current;
    if (audio) {
      // Both, since loading a new source resets playbackRate to the default.
      audio.defaultPlaybackRate = next;
      audio.playbackRate = next;
    }
    setRateState(next);
  }, []);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setCurrentTime(time);
  }, []);

  /** Props for the <audio> element that drives everything. */
  const audioProps = {
    ref: audioRef,
    src,
    preload: "metadata" as const,
    onTimeUpdate: () => setCurrentTime(audioRef.current?.currentTime ?? 0),
    onLoadedMetadata: () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (isFinite(audio.duration)) setDuration(audio.duration);
      // Keep the chosen speed when the blob source replaces the initial URL.
      audio.defaultPlaybackRate = rate;
      audio.playbackRate = rate;
    },
    onEnded: () => {
      setPlaying(false);
      setCurrentTime(0);
      onEnded?.();
    },
  };

  return { audioProps, cues, activeCue, playing, currentTime, duration, rate, setRate, play, pause, stop, seek };
}

export default useNarration;
