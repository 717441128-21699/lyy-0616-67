import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Headphones,
  User,
  Calendar,
  Palette,
  Sparkles,
  Award,
  ArrowLeft,
  ArrowRight,
  ImageOff,
} from "lucide-react";
import { useExhibitionStore, type Exhibit } from "@/store";
import EmptyState from "@/components/EmptyState";

const formatTime = (s: number) => {
  if (!isFinite(s) || s < 0) return "0:00";
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

export default function DigitalGuide() {
  const { id, exhibitId } = useParams<{ id: string; exhibitId: string }>();
  const navigate = useNavigate();
  const { currentExhibition, exhibits, loading, fetchDetail, fetchExhibits } =
    useExhibitionStore();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [audioError, setAudioError] = useState<string | null>(null);

  const currentExhibit: Exhibit | undefined = exhibits.find(
    (e) => e.id === exhibitId
  );
  const hasAudio = !!currentExhibit?.audioUrl;
  const exhibitionId = id || "";

  useEffect(() => {
    if (id) {
      fetchDetail(id);
      fetchExhibits(id);
    }
  }, [id, fetchDetail, fetchExhibits]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || currentExhibit?.audioDuration || 0);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
    };
  }, [currentExhibit?.audioDuration]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setCurrentTime(0);
      setAudioError(null);
      setDuration(currentExhibit?.audioDuration || 0);
    }
  }, [exhibitId]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = muted;
      audioRef.current.volume = volume / 100;
    }
  }, [muted, volume]);

  const handlePlayPause = async () => {
    if (!hasAudio || !audioRef.current) return;
    try {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        setAudioError(null);
        await audioRef.current.play();
      }
    } catch {
      setAudioError("音频加载失败，请稍后再试");
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current || !duration) return;
    const newTime = (Number(e.target.value) / 100) * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const newTime = ratio * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleExhibitClick = (otherExhibitId: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    navigate(`/digital-guide/${exhibitionId}/${otherExhibitId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse text-ink-500">加载中...</div>
    </div>
    );
  }

  if (!currentExhibit) {
    return (
      <div className="min-h-screen">
        <div className="container py-8">
          <button
            onClick={() => navigate(-1)}
            className="btn-ghost mb-8"
          >
            <ChevronLeft className="w-4 h-4" />
            返回
          </button>
        </div>
        <EmptyState
          type="custom"
          icon={<ImageOff className="w-12 h-12" />}
          title="展品不存在或已下架"
          description="您访问的展品可能已被移除，或链接有误。"
          actionLabel="返回展览详情"
          actionHref={`/exhibition/${exhibitionId}`}
        />
      </div>
    );
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="min-h-screen animate-fade-in pb-20">
      <audio ref={audioRef} src={hasAudio ? currentExhibit.audioUrl : undefined} preload="metadata" />

      <div className="relative h-80 md:h-[45vh] overflow-hidden bg-ink-950">
        <img
          src={currentExhibit.image}
          alt={currentExhibit.name}
          className="w-full h-full object-contain py-8 md:py-12 animate-fade-in"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ivory-100 via-transparent to-transparent" />
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-ink-950/30 to-transparent" />

        <div className="absolute top-6 left-0 right-0 z-20">
          <div className="container flex items-center justify-between">
            <button
              onClick={() => navigate(`/exhibition/${exhibitionId}`)}
              className="w-10 h-10 rounded-full bg-ivory-50/20 backdrop-blur-sm border border-ivory-50/30 flex items-center justify-center hover:bg-ivory-50/30 transition-colors text-ivory-50"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="container max-w-5xl -mt-16 relative z-10">
        <div className="card-frame p-8 md:p-10 mb-8 animate-fade-up">
          <div className="flex items-center gap-2 mb-3">
            <Headphones className="w-4 h-4 text-gold-500" />
            <span className="text-xs text-gold-600 tracking-wider uppercase font-medium">
              Digital Audio Guide · {formatTime(duration || currentExhibit.audioDuration)}
            </span>
          </div>
          <h1 className="font-serif text-3xl md:text-4xl text-ink-900 mb-2">
            {currentExhibit.name}
          </h1>
          <p className="text-lg text-ink-600 mb-8">
            {currentExhibit.artist} · {currentExhibit.year}
          </p>

          <div
            className={`card p-6 md:p-8 rounded-2xl overflow-hidden relative ${
              hasAudio
                ? "bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 text-ivory-50"
                : "bg-ivory-100 text-ink-500 border-ink-900/10"
            }`}
          >
            {hasAudio ? (
              <>
                <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
                  <div className="w-full h-full bg-gradient-to-l from-gold-500 to-transparent" />
                </div>

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center">
                        <Headphones className="w-7 h-7 text-gold-300" />
                      </div>
                      <div>
                        <p className="font-medium text-ivory-50">专业语音导览</p>
                        <p className="text-xs text-ivory-100/60">策展人深度解读</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-ivory-100/60">
                      {isPlaying && (
                        <div className="flex items-end gap-0.5 h-4">
                          <span className="w-1 bg-gold-400 animate-pulse" style={{ height: "60%" }} />
                          <span className="w-1 bg-gold-400 animate-pulse" style={{ height: "100%", animationDelay: "0.1s" }} />
                          <span className="w-1 bg-gold-400 animate-pulse" style={{ height: "40%", animationDelay: "0.2s" }} />
                          <span className="w-1 bg-gold-400 animate-pulse" style={{ height: "80%", animationDelay: "0.3s" }} />
                        </div>
                      )}
                      {formatTime(currentTime)} / {formatTime(duration || currentExhibit.audioDuration)}
                    </div>
                  </div>

                  {audioError && (
                    <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/40 text-red-300 text-sm">
                      {audioError}
                    </div>
                  )}

                  <div className="mb-6">
                    <div
                      className="relative h-1.5 rounded-full bg-ivory-50/10 cursor-pointer"
                      onClick={handleProgressClick}
                    >
                      <div
                        className="absolute left-0 top-0 h-full rounded-full bg-gold-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={progressPercent}
                        onChange={handleSeek}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setMuted(!muted)}
                        className="w-9 h-9 rounded-full hover:bg-ivory-50/10 flex items-center justify-center transition-colors"
                      >
                        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={muted ? 0 : volume}
                        onChange={(e) => {
                          setVolume(Number(e.target.value));
                          if (muted && Number(e.target.value) > 0) setMuted(false);
                        }}
                        className="w-20 h-1 rounded-full appearance-none cursor-pointer accent-gold-500"
                      />
                    </div>

                    <button
                      onClick={handlePlayPause}
                      className="w-16 h-16 rounded-full bg-gold-500 hover:bg-gold-600 flex items-center justify-center transition-colors shadow-gold"
                    >
                      {isPlaying ? (
                        <Pause className="w-7 h-7" />
                      ) : (
                        <Play className="w-7 h-7 ml-1" />
                      )}
                    </button>

                    <div className="w-[120px]" />
                  </div>
                </div>
              </>
            ) : (
              <div className="relative z-10 flex flex-col items-center justify-center py-4">
                <div className="w-20 h-20 rounded-full bg-ink-900/5 border border-ink-900/10 flex items-center justify-center mb-4">
                  <VolumeX className="w-10 h-10 text-ink-400" />
                </div>
                <p className="font-medium text-ink-700 mb-1">该展品暂无语音导览</p>
                <p className="text-sm text-ink-500">请欣赏展品图文介绍</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="p-4 rounded-xl bg-ivory-100/50 text-center">
              <Calendar className="w-5 h-5 text-gold-500 mx-auto mb-2" />
              <p className="text-xs text-ink-500 mb-1">创作年代</p>
              <p className="font-medium text-ink-900">{currentExhibit.year}</p>
            </div>
            <div className="p-4 rounded-xl bg-ivory-100/50 text-center">
              <Palette className="w-5 h-5 text-gold-500 mx-auto mb-2" />
              <p className="text-xs text-ink-500 mb-1">材质技法</p>
              <p className="font-medium text-ink-900">{currentExhibit.material}</p>
            </div>
            <div className="p-4 rounded-xl bg-ivory-100/50 text-center">
              <Sparkles className="w-5 h-5 text-gold-500 mx-auto mb-2" />
              <p className="text-xs text-ink-500 mb-1">艺术家</p>
              <p className="font-medium text-ink-900">{currentExhibit.artist}</p>
            </div>
            <div className="p-4 rounded-xl bg-ivory-100/50 text-center">
              <Award className="w-5 h-5 text-gold-500 mx-auto mb-2" />
              <p className="text-xs text-ink-500 mb-1">市场估值</p>
              <p className="font-medium text-gold-600">{currentExhibit.valuation}</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-10">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="font-serif text-2xl text-ink-900 animate-fade-up">
              <span className="gold-line">作品导览</span>
            </h2>
            {currentExhibit.guideText && (
              <div className="card p-6 md:p-8 animate-fade-up">
                <p className="text-ink-700 leading-loose whitespace-pre-wrap">
                  {currentExhibit.guideText}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="card p-6 md:p-8 animate-fade-up sticky top-6">
              <div className="flex items-center gap-3 mb-6">
              <div className="w-16 h-16 rounded-full bg-gold-500/10 flex items-center justify-center shrink-0">
                <User className="w-8 h-8 text-gold-600" />
              </div>
              <div>
                <h3 className="font-serif text-xl text-ink-900">
                  {currentExhibit.artist}
                </h3>
              </div>
            </div>

              {currentExhibit.artistBio && (
                <p className="text-sm text-ink-700 leading-relaxed">
                  {currentExhibit.artistBio}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between card p-5 animate-fade-up mb-8">
          <button
            onClick={() => {
              const idx = exhibits.findIndex((e) => e.id === exhibitId);
              if (idx > 0) {
                handleExhibitClick(exhibits[idx - 1].id);
              }
            }}
            disabled={exhibits.findIndex((e) => e.id === exhibitId) <= 0}
            className="btn-ghost !px-4 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" />
            上一件展品
          </button>
          <span className="text-sm text-ink-500">
            {exhibits.findIndex((e) => e.id === exhibitId) + 1} / {exhibits.length} 件展品
          </span>
          <button
            onClick={() => {
              const idx = exhibits.findIndex((e) => e.id === exhibitId);
              if (idx < exhibits.length - 1) {
                handleExhibitClick(exhibits[idx + 1].id);
              }
            }}
            disabled={exhibits.findIndex((e) => e.id === exhibitId) >= exhibits.length - 1}
            className="btn-ghost !px-4 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            下一件展品
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="animate-fade-up">
          <h3 className="font-serif text-lg text-ink-900 mb-4">
            <span className="gold-line">同展览其他展品</span>
          </h3>
          <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4">
            {exhibits.map((ex) => (
              <button
                key={ex.id}
                onClick={() => handleExhibitClick(ex.id)}
                className={`shrink-0 w-32 rounded-lg overflow-hidden transition-all duration-300 ${
                  ex.id === exhibitId
                    ? "ring-2 ring-gold-500 shadow-gold"
                    : "ring-1 ring-ink-900/10 hover:ring-gold-500/40"
                }`}
              >
                <div className="relative aspect-[4/3] bg-ink-900 overflow-hidden">
                  <img
                    src={ex.image}
                    alt={ex.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2 bg-ivory-50">
                  <p className="text-xs font-medium text-ink-900 truncate">{ex.name}</p>
                  <p className="text-[10px] text-ink-500 truncate">{ex.artist}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
