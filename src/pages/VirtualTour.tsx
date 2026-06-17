import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Move,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Headphones,
  Info,
  X,
  ArrowRight,
  Maximize2,
} from "lucide-react";

const scenes = [
  {
    id: "hall-a",
    name: "展厅A · 印象派起源",
    desc: "莫奈、马奈、雷诺阿早期作品",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=panoramic%20360%20degree%20art%20gallery%20museum%20hall%20with%20impressionist%20paintings%20on%20walls%2C%20grand%20elegant%20space%2C%20spotlight%20lighting%2C%20parquet%20floor&image_size=landscape_16_9",
  },
  {
    id: "hall-b",
    name: "展厅B · 光影巅峰",
    desc: "莫奈睡莲系列、德加芭蕾舞者",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=panoramic%20360%20museum%20gallery%20room%20with%20monet%20water%20lily%20paintings%2C%20peaceful%20pond%20reflection%20atmosphere%2C%20soft%20natural%20lighting&image_size=landscape_16_9",
  },
  {
    id: "sculpture",
    name: "雕塑区 · 罗丹殿堂",
    desc: "思想者、吻、青铜时代雕塑",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=panoramic%20360%20degree%20dark%20museum%20sculpture%20hall%20with%20bronze%20marble%20statues%2C%20dramatic%20spotlight%2C%20rodin%20the%20thinker%20center&image_size=landscape_16_9",
  },
];

const hotspots = [
  {
    id: 1,
    sceneId: "hall-a",
    x: 28,
    y: 42,
    title: "日出·印象",
    artist: "克劳德·莫奈",
    year: "1872",
    desc: "印象派命名之作，描绘勒阿弗尔港的日出景色。",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=monet%20impression%20sunrise%20painting%20detail%20thumbnai&image_size=square",
  },
  {
    id: 2,
    sceneId: "hall-a",
    x: 62,
    y: 55,
    title: "草地上的午餐",
    artist: "爱德华·马奈",
    year: "1863",
    desc: "打破传统的革新之作，引发艺术界巨大争议。",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=manet%20luncheon%20on%20the%20grass%20painting%20thumbnail&image_size=square",
  },
  {
    id: 3,
    sceneId: "hall-a",
    x: 85,
    y: 38,
    title: "煎饼磨坊的舞会",
    artist: "皮埃尔·雷诺阿",
    year: "1876",
    desc: "描绘巴黎蒙马特高地轻松愉快的周末舞会场景。",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=renoir%20moulin%20de%20la%20galette%20painting%20thumbnail&image_size=square",
  },
  {
    id: 4,
    sceneId: "hall-b",
    x: 20,
    y: 48,
    title: "睡莲·绿色倒影",
    artist: "克劳德·莫奈",
    year: "1916",
    desc: "莫奈晚年吉维尼花园系列巅峰作品。",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=monet%20water%20lilies%20green%20reflections%20painting&image_size=square",
  },
  {
    id: 5,
    sceneId: "hall-b",
    x: 50,
    y: 35,
    title: "舞蹈课",
    artist: "埃德加·德加",
    year: "1874",
    desc: "德加描绘芭蕾舞者系列最具代表性的作品。",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=degas%20ballet%20dance%20class%20painting%20thumbnail&image_size=square",
  },
  {
    id: 6,
    sceneId: "hall-b",
    x: 78,
    y: 52,
    title: "撑阳伞的女人",
    artist: "克劳德·莫奈",
    year: "1875",
    desc: "莫奈妻子卡米尔和儿子让在花园中的肖像。",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=monet%20woman%20with%20a%20parasol%20painting%20thumbnail&image_size=square",
  },
  {
    id: 7,
    sceneId: "sculpture",
    x: 35,
    y: 55,
    title: "思想者",
    artist: "奥古斯特·罗丹",
    year: "1880",
    desc: "罗丹最著名的雕塑，象征着对人类命运的深沉思考。",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rodin%20the%20thinker%20bronze%20sculpture%20thumbnail&image_size=square",
  },
  {
    id: 8,
    sceneId: "sculpture",
    x: 60,
    y: 40,
    title: "吻",
    artist: "奥古斯特·罗丹",
    year: "1889",
    desc: "大理石雕塑，展现爱侣相拥的永恒瞬间。",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rodin%20the%20kiss%20marble%20sculpture%20thumbnail&image_size=square",
  },
  {
    id: 9,
    sceneId: "sculpture",
    x: 82,
    y: 50,
    title: "青铜时代",
    artist: "奥古斯特·罗丹",
    year: "1877",
    desc: "罗丹成名之作，以极致写实引发是否铸自真人的争议。",
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rodin%20age%20of%20bronze%20sculpture%20thumbnail&image_size=square",
  },
];

export default function VirtualTour() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentScene, setCurrentScene] = useState(0);
  const [selectedHotspot, setSelectedHotspot] = useState<typeof hotspots[0] | null>(null);
  const [muted, setMuted] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const startPos = useRef({ x: 0, y: 0 });
  const dragRef = useRef<HTMLDivElement>(null);

  const currentSceneData = scenes[currentScene];
  const sceneHotspots = hotspots.filter((h) => h.sceneId === currentSceneData.id);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startPos.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: Math.max(-300, Math.min(300, e.clientX - startPos.current.x)),
      y: Math.max(-100, Math.min(100, e.clientY - startPos.current.y)),
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    const touch = e.touches[0];
    startPos.current = { x: touch.clientX - position.x, y: touch.clientY - position.y };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    setPosition({
      x: Math.max(-300, Math.min(300, touch.clientX - startPos.current.x)),
      y: Math.max(-100, Math.min(100, touch.clientY - startPos.current.y)),
    });
  };

  useEffect(() => {
    setPosition({ x: 0, y: 0 });
    setZoom(1);
  }, [currentScene]);

  return (
    <div className="min-h-screen bg-ink-950 text-ivory-50 animate-fade-in overflow-hidden">
      <div className="relative h-20 border-b border-ivory-50/10 bg-ink-950/80 backdrop-blur-sm z-30">
        <div className="container h-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-lg border border-ivory-50/20 flex items-center justify-center hover:bg-ivory-50/10 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <Sparkles className="w-4 h-4 text-gold-400" />
                <span className="text-xs text-gold-400 tracking-wider uppercase">
                  Virtual Tour
                </span>
              </div>
              <h1 className="font-serif text-lg text-ivory-50">
                永恒的光影：印象派大师特展
              </h1>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm">
            <div className="text-center">
              <p className="text-ivory-100/50 text-xs mb-0.5">当前展厅</p>
              <p className="text-ivory-50 font-medium">{currentSceneData.name}</p>
            </div>
            <div className="h-8 w-px bg-ivory-50/10" />
            <div className="text-center">
              <p className="text-ivory-100/50 text-xs mb-0.5">展品热点</p>
              <p className="text-ivory-50 font-medium">{sceneHotspots.length} 件</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMuted(!muted)}
              className="w-10 h-10 rounded-lg border border-ivory-50/20 flex items-center justify-center hover:bg-ivory-50/10 transition-colors"
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <button className="w-10 h-10 rounded-lg border border-ivory-50/20 flex items-center justify-center hover:bg-ivory-50/10 transition-colors">
              <Maximize2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative h-[calc(100vh-16rem)] overflow-hidden">
        <div
          ref={dragRef}
          className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleMouseUp}
        >
          <div
            className="absolute inset-0 w-[180%] h-full -left-[40%] transition-transform duration-100 ease-out"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
            }}
          >
            <img
              src={currentSceneData.image}
              alt={currentSceneData.name}
              className="w-full h-full object-cover"
              draggable={false}
            />
          </div>

          <div
            className="absolute inset-0 w-[180%] h-full -left-[40%] pointer-events-none"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
            }}
          >
            {sceneHotspots.map((hs) => (
              <button
                key={hs.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedHotspot(hs);
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto group"
                style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
              >
                <div className="relative">
                  <div className="absolute inset-0 w-10 h-10 -m-1 rounded-full bg-gold-500 animate-pulse-gold" />
                  <div className="relative w-8 h-8 rounded-full bg-gold-500 flex items-center justify-center shadow-gold border-2 border-ivory-50/30 transition-transform group-hover:scale-110">
                    <Sparkles className="w-4 h-4 text-ivory-50" />
                  </div>
                </div>
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <div className="bg-ink-900/90 backdrop-blur-sm text-ivory-50 text-xs px-3 py-1.5 rounded-lg border border-gold-500/30">
                    <p className="font-medium text-gold-300">{hs.title}</p>
                    <p className="text-ivory-100/70">{hs.artist}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-ink-950/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-ink-950/80 to-transparent" />
            <div className="absolute top-0 bottom-0 left-0 w-32 bg-gradient-to-r from-ink-950/40 to-transparent" />
            <div className="absolute top-0 bottom-0 right-0 w-32 bg-gradient-to-l from-ink-950/40 to-transparent" />
          </div>
        </div>

        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-4 py-2 rounded-full bg-ink-900/60 backdrop-blur-sm border border-ivory-50/10 text-xs text-ivory-100/80">
          <Move className="w-4 h-4 text-gold-400" />
          拖动画面查看360°全景 · 点击金色圆点查看展品
        </div>

        <div className="absolute right-6 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
          <button
            onClick={() => setZoom((z) => Math.min(2, z + 0.2))}
            className="w-11 h-11 rounded-lg bg-ink-900/60 backdrop-blur-sm border border-ivory-50/15 flex items-center justify-center hover:bg-ink-900/80 transition-colors"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.8, z - 0.2))}
            className="w-11 h-11 rounded-lg bg-ink-900/60 backdrop-blur-sm border border-ivory-50/15 flex items-center justify-center hover:bg-ink-900/80 transition-colors"
          >
            <ZoomOut className="w-5 h-5" />
          </button>
          <button
            onClick={() => {
              setPosition({ x: 0, y: 0 });
              setZoom(1);
            }}
            className="w-11 h-11 rounded-lg bg-ink-900/60 backdrop-blur-sm border border-ivory-50/15 flex items-center justify-center hover:bg-ink-900/80 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="h-44 border-t border-ivory-50/10 bg-ink-950/90 backdrop-blur-sm relative z-20">
        <div className="container h-full flex items-center justify-between gap-6">
          <button
            onClick={() =>
              setCurrentScene((s) => (s - 1 + scenes.length) % scenes.length)
            }
            className="hidden md:flex w-12 h-12 rounded-full border border-ivory-50/20 items-center justify-center hover:bg-ivory-50/10 transition-colors shrink-0"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="flex-1 overflow-x-auto scrollbar-hide">
            <div className="flex gap-4 min-w-max py-2">
              {scenes.map((scene, idx) => (
                <button
                  key={scene.id}
                  onClick={() => setCurrentScene(idx)}
                  className={`group relative shrink-0 w-56 h-28 rounded-xl overflow-hidden border-2 transition-all ${
                    currentScene === idx
                      ? "border-gold-500 shadow-gold"
                      : "border-ivory-50/10 hover:border-ivory-50/30"
                  }`}
                >
                  <img
                    src={scene.image}
                    alt={scene.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-left">
                    <p className="text-xs font-medium text-ivory-50 mb-0.5">
                      {scene.name}
                    </p>
                    <p className="text-[10px] text-ivory-100/60">{scene.desc}</p>
                  </div>
                  {currentScene === idx && (
                    <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-gold-500 animate-pulse" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setCurrentScene((s) => (s + 1) % scenes.length)}
            className="hidden md:flex w-12 h-12 rounded-full border border-ivory-50/20 items-center justify-center hover:bg-ivory-50/10 transition-colors shrink-0"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      {selectedHotspot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/85 backdrop-blur-sm animate-fade-in"
          onClick={() => setSelectedHotspot(null)}
        >
          <div
            className="card-frame max-w-xl w-full overflow-hidden animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedHotspot(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-ivory-50/90 backdrop-blur flex items-center justify-center hover:bg-ivory-50 transition-colors text-ink-900"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid md:grid-cols-5 gap-0 bg-ivory-50 text-ink-900">
              <div className="md:col-span-2 relative h-64 md:h-auto bg-ink-900">
                <img
                  src={selectedHotspot.image}
                  alt={selectedHotspot.title}
                  className="w-full h-full object-contain p-6"
                />
              </div>
              <div className="md:col-span-3 p-7">
                <div className="flex items-center gap-2 mb-3">
                  <Info className="w-4 h-4 text-gold-500" />
                  <span className="text-xs text-gold-600 tracking-wider uppercase">
                    展品详情
                  </span>
                </div>
                <h2 className="font-serif text-2xl text-ink-900 mb-1">
                  {selectedHotspot.title}
                </h2>
                <p className="text-ink-600 mb-5">
                  {selectedHotspot.artist} · {selectedHotspot.year}
                </p>
                <p className="text-ink-700 leading-relaxed mb-7">
                  {selectedHotspot.desc}
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      setSelectedHotspot(null);
                      navigate(`/digital-guide/${id}/${selectedHotspot.id}`);
                    }}
                    className="btn-gold flex-1"
                  >
                    <Headphones className="w-4 h-4" />
                    数字导览
                  </button>
                  <button
                    onClick={() => setSelectedHotspot(null)}
                    className="btn-outline flex-1"
                  >
                    继续漫游
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
