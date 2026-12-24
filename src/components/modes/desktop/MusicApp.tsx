import { Pause, Play } from "lucide-react";
import PixelAvatar from "@/components/modes/normal/components/PixelAvatar";
import { Button } from "@/components/ui/button";
import journey from "@/data/journey";
import { useNarration } from "@/hooks/use-narration";

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;

/** Plays the recorded narration of the journey, with its captions. */
const MusicApp = () => {
  const narration = useNarration("/audio/intro.mp3", "/audio/intro.vvt");
  const { playing, currentTime, duration, activeCue } = narration;
  // Swapping in the downloaded audio stops playback, so wait for it.
  const ready = narration.audioProps.src.startsWith("blob:") && duration > 0;
  const milestone = journey.milestones.findLast(({ audioStart = 0 }) => audioStart <= currentTime);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 overflow-y-auto p-5 text-center">
      <audio {...narration.audioProps} />
      <div className="journey-avatar" data-talking={playing ? "" : undefined}>
        <div className="sprite">
          <PixelAvatar />
        </div>
      </div>
      <div>
        <p className="text-lg font-semibold">My journey</p>
        {milestone && (
          <p className="text-sm text-muted-foreground">
            {milestone.year}: {milestone.title}
          </p>
        )}
      </div>
      <p className="flex min-h-[3.5rem] max-w-sm items-center leading-relaxed">
        {activeCue?.text ?? "Press play to hear how I got into software."}
      </p>
      <div className="flex w-full max-w-sm items-center gap-3">
        <Button
          size="icon"
          className="shrink-0 rounded-full"
          disabled={!ready}
          onClick={playing ? narration.pause : narration.play}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </Button>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={currentTime}
          disabled={!ready}
          onChange={(event) => narration.seek(Number(event.target.value))}
          aria-label="Position"
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          className="min-w-0 flex-1 cursor-pointer accent-primary"
        />
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {ready ? `${formatTime(currentTime)} / ${formatTime(duration)}` : "Loading"}
        </span>
      </div>
    </div>
  );
};

export default MusicApp;
