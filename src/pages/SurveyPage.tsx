import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Star,
  Check,
  Send,
  Sparkles,
  Gift,
  Calendar,
  MapPin,
  Ticket,
  CheckCircle2,
  ArrowRight,
  Home,
} from "lucide-react";

const surveyQuestions = [
  {
    id: 1,
    type: "rating",
    title: "整体满意度",
    description: "请为本次观展体验打个分",
    required: true,
  },
  {
    id: 2,
    type: "radio",
    title: "您是通过什么渠道了解到本次展览的？",
    required: true,
    options: [
      "社交媒体（微信/微博/小红书）",
      "朋友推荐",
      "线下广告/海报",
      "官方网站/公众号",
      "新闻媒体报道",
      "其他",
    ],
  },
  {
    id: 3,
    type: "checkbox",
    title: "本次展览您最喜欢的部分是？（可多选）",
    required: true,
    options: [
      "印象派大师真迹作品",
      "展厅灯光与氛围设计",
      "AI智能语音导览",
      "策展叙事与章节安排",
      "互动装置与沉浸体验",
      "周边文创商品",
    ],
  },
  {
    id: 4,
    type: "rating",
    title: "展品丰富度",
    description: "您认为展品数量和质量如何？",
    required: true,
  },
  {
    id: 5,
    type: "rating",
    title: "服务设施评价",
    description: "对导览、休息区、存包等设施的评价",
    required: true,
  },
  {
    id: 6,
    type: "radio",
    title: "您认为188元的票价是否合理？",
    required: true,
    options: [
      "非常划算，物超所值",
      "比较合理，可以接受",
      "略贵，但还能接受",
      "太贵了，不值这个价",
    ],
  },
  {
    id: 7,
    type: "checkbox",
    title: "您是否愿意参与以下活动？（可多选）",
    required: false,
    options: [
      "VIP深度导览（+200元）",
      "策展人对谈活动",
      "艺术创作工作坊（+128元）",
      "儿童艺术启蒙课",
      "虚拟展厅云看展（免费）",
      "展览主题周边购物优惠",
    ],
  },
  {
    id: 8,
    type: "text",
    title: "您的建议与反馈",
    description: "请告诉我们可以改进的地方，或您期待的未来展览主题",
    required: false,
  },
];

const exhibitionInfo = {
  title: "永恒的光影：印象派大师特展",
  date: "2026年6月20日",
  venue: "中国国家美术馆",
  ticketType: "VIP尊享票",
  image:
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=impressionist%20gallery%20exhibition%20banner%20monet%20renoir&image_size=landscape_4_3",
};

function RatingInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onMouseEnter={() => setHovered(n)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(n)}
            className="w-12 h-12 rounded-lg transition-all duration-200 flex items-center justify-center group"
          >
            <Star
              className={`w-9 h-9 transition-all duration-200 ${
                n <= (hovered || value)
                  ? "text-gold-500 fill-gold-500 scale-110 drop-shadow-[0_0_8px_rgba(184,137,78,0.4)]"
                  : "text-ink-300 group-hover:text-gold-300 group-hover:scale-105"
              }`}
            />
          </button>
        ))}
      </div>
      {value > 0 && (
        <span className="text-sm text-ink-600 ml-2 font-medium">
          {["", "非常不满意", "不太满意", "一般", "比较满意", "非常满意"][value]}
        </span>
      )}
    </div>
  );
}

function RadioInput({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-3">
      {options.map((opt, i) => (
        <label
          key={i}
          className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
            value === opt
              ? "bg-gold-50 border-gold-500"
              : "bg-ivory-50 border-ink-900/5 hover:border-gold-500/40"
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full border-2 mt-0.5 shrink-0 flex items-center justify-center transition-all ${
              value === opt ? "border-gold-500" : "border-ink-300"
            }`}
          >
            {value === opt && (
              <div className="w-2.5 h-2.5 rounded-full bg-gold-500 animate-fade-in" />
            )}
          </div>
          <span className="text-ink-800 leading-relaxed">{opt}</span>
        </label>
      ))}
    </div>
  );
}

function CheckboxInput({
  options,
  values,
  onChange,
}: {
  options: string[];
  values: string[];
  onChange: (v: string[]) => void;
}) {
  const toggle = (opt: string) => {
    if (values.includes(opt)) {
      onChange(values.filter((v) => v !== opt));
    } else {
      onChange([...values, opt]);
    }
  };
  return (
    <div className="grid md:grid-cols-2 gap-3">
      {options.map((opt, i) => (
        <label
          key={i}
          className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
            values.includes(opt)
              ? "bg-gold-50 border-gold-500"
              : "bg-ivory-50 border-ink-900/5 hover:border-gold-500/40"
          }`}
        >
          <div
            className={`w-5 h-5 rounded border-2 mt-0.5 shrink-0 flex items-center justify-center transition-all ${
              values.includes(opt)
                ? "bg-gold-500 border-gold-500"
                : "border-ink-300"
            }`}
          >
            {values.includes(opt) && (
              <Check className="w-3.5 h-3.5 text-ivory-50 animate-fade-in" />
            )}
          </div>
          <span className="text-ink-800 text-sm leading-relaxed">{opt}</span>
        </label>
      ))}
    </div>
  );
}

export default function SurveyPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [answers, setAnswers] = useState<Record<number, number | string | string[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setAnswer = (qid: number, value: number | string | string[]) => {
    setAnswers({ ...answers, [qid]: value });
  };

  const validate = () => {
    for (const q of surveyQuestions) {
      if (!q.required) continue;
      const ans = answers[q.id];
      if (ans === undefined || ans === "" || (Array.isArray(ans) && ans.length === 0)) {
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      alert("请填写所有必填项");
      return;
    }
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 1500));
    setIsSubmitting(false);
    setSubmitted(true);
  };

  const answeredCount = Object.keys(answers).filter((k) => {
    const q = surveyQuestions.find((qq) => qq.id === Number(k));
    const ans = answers[Number(k)];
    if (!q?.required) return true;
    return ans !== undefined && ans !== "" && !(Array.isArray(ans) && ans.length === 0);
  }).length;
  const requiredCount = surveyQuestions.filter((q) => q.required).length;
  const progress = Math.round((answeredCount / surveyQuestions.length) * 100);

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 animate-fade-in">
        <div className="card-frame max-w-2xl w-full p-10 md:p-14 text-center animate-fade-up">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center mx-auto mb-8 shadow-gold animate-pulse-gold">
            <CheckCircle2 className="w-14 h-14 text-ivory-50" />
          </div>

          <div className="mb-6">
            <Sparkles className="w-6 h-6 text-gold-500 mx-auto mb-3" />
            <h1 className="font-serif text-4xl text-ink-900 mb-3">
              感谢您的反馈！
            </h1>
            <p className="text-ink-600 leading-relaxed text-lg">
              您的每一条建议都是我们前进的动力。
              <br />
              期待在未来的展览中与您再次相遇。
            </p>
          </div>

          <div className="card p-6 mb-8 bg-gradient-to-br from-gold-500/5 via-transparent to-gold-500/5 border-gold-500/20">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Gift className="w-5 h-5 text-gold-500" />
              <span className="font-medium text-gold-600">专属福利已送达</span>
            </div>
            <div className="p-5 rounded-xl bg-ivory-50 border border-dashed border-gold-500/40">
              <p className="text-xs text-ink-500 mb-2">下次展览优惠券</p>
              <p className="font-serif text-4xl text-gold-600 font-bold mb-2">
                8折
              </p>
              <p className="font-mono text-sm text-ink-700 tracking-wider">
                ART-SURVEY-2026-{String(Date.now()).slice(-6)}
              </p>
            </div>
            <p className="text-xs text-ink-500 mt-4">
              有效期至 2026年12月31日 · 仅限本人使用
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate("/")}
              className="btn-outline"
            >
              <Home className="w-4 h-4" />
              返回首页
            </button>
            <button
              onClick={() => navigate("/exhibitions")}
              className="btn-gold"
            >
              发现更多展览
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animate-fade-in py-12 pb-32">
      <div className="container max-w-3xl">
        <button
          onClick={() => navigate("/my-tickets")}
          className="text-sm text-ink-500 hover:text-gold-600 flex items-center gap-1 mb-6 transition-colors animate-fade-up"
        >
          <ChevronLeft className="w-4 h-4" />
          返回我的票夹
        </button>

        <div className="card overflow-hidden mb-10 animate-fade-up">
          <div className="flex">
            <div className="w-40 md:w-56 shrink-0 bg-ink-900 relative overflow-hidden">
              <img
                src={exhibitionInfo.image}
                alt=""
                className="w-full h-full object-cover opacity-70"
              />
            </div>
            <div className="flex-1 p-6 md:p-8">
              <div className="flex items-center gap-2 mb-2">
                <span className="tag bg-status-available/10 text-status-available border-status-available/30">
                  观展后问卷
                </span>
                <span className="text-xs text-ink-500">预计用时 3 分钟</span>
              </div>
              <h1 className="font-serif text-2xl md:text-3xl text-ink-900 mb-4">
                {exhibitionInfo.title}
              </h1>
              <div className="grid sm:grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-1.5 text-ink-600">
                  <Calendar className="w-4 h-4 text-gold-500" />
                  {exhibitionInfo.date}
                </div>
                <div className="flex items-center gap-1.5 text-ink-600">
                  <MapPin className="w-4 h-4 text-gold-500" />
                  {exhibitionInfo.venue}
                </div>
                <div className="flex items-center gap-1.5 text-ink-600">
                  <Ticket className="w-4 h-4 text-gold-500" />
                  {exhibitionInfo.ticketType}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-5 mb-8 animate-fade-up bg-gradient-to-r from-gold-500/5 to-transparent border-gold-500/20">
          <div className="flex items-center justify-between gap-4 mb-2">
            <span className="text-sm font-medium text-ink-900">
              完成进度 {answeredCount}/{surveyQuestions.length}
            </span>
            <span className="text-xs text-gold-600 font-medium">
              提交即可获得 8折 观展优惠券
            </span>
          </div>
          <div className="h-2 rounded-full bg-ivory-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold-400 to-gold-600 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="space-y-6">
          {surveyQuestions.map((q, idx) => (
            <div
              key={q.id}
              className="card p-6 md:p-8 animate-fade-up"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="flex items-start gap-4 mb-5">
                <div className="w-9 h-9 rounded-full bg-ink-900 text-ivory-50 flex items-center justify-center shrink-0 font-serif font-semibold text-sm">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-serif text-xl text-ink-900">
                      {q.title}
                    </h3>
                    {q.required && (
                      <span className="text-status-soldout text-xs font-medium">
                        *必填
                      </span>
                    )}
                  </div>
                  {q.description && (
                    <p className="text-sm text-ink-500 mt-1">{q.description}</p>
                  )}
                </div>
              </div>

              <div className="pl-13 md:pl-13" style={{ marginLeft: "3.25rem" }}>
                {q.type === "rating" && (
                  <RatingInput
                    value={(answers[q.id] as number) || 0}
                    onChange={(v) => setAnswer(q.id, v)}
                  />
                )}
                {q.type === "radio" && (
                  <RadioInput
                    options={q.options!}
                    value={(answers[q.id] as string) || ""}
                    onChange={(v) => setAnswer(q.id, v)}
                  />
                )}
                {q.type === "checkbox" && (
                  <CheckboxInput
                    options={q.options!}
                    values={(answers[q.id] as string[]) || []}
                    onChange={(v) => setAnswer(q.id, v)}
                  />
                )}
                {q.type === "text" && (
                  <textarea
                    value={(answers[q.id] as string) || ""}
                    onChange={(e) => setAnswer(q.id, e.target.value)}
                    placeholder="请输入您的宝贵建议..."
                    rows={5}
                    className="input resize-none"
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-ink-900/10 bg-ivory-50/95 backdrop-blur-lg shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.15)]">
          <div className="container max-w-3xl py-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-ink-500 mb-1">
                  必填项进度 {answeredCount}/{requiredCount}
                </p>
                <p className="text-sm text-gold-600 flex items-center gap-1.5 font-medium">
                  <Gift className="w-4 h-4" />
                  完成问卷即可获得下次展览8折优惠券
                </p>
              </div>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="btn-gold !px-10 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-ivory-50/30 border-t-ivory-50 rounded-full animate-spin" />
                    提交中...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    提交问卷
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
