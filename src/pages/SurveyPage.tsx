import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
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
  XCircle,
  Phone,
  Ticket as TicketIcon,
  Loader2,
} from "lucide-react";
import { get, post } from "@/api/client";
import { useAuthStore, useSurveyStore, useExhibitionStore } from "@/store";
import type { Survey, SurveyQuestion } from "@/store";

const SUBMITTED_ORDERS_KEY = "survey_submitted_orders";

interface CheckAccessResult {
  allowed: boolean;
  orderId?: string;
  order?: {
    id: string;
    orderNo: string;
    exhibitionId: string;
    visitorName: string;
    visitorPhone: string;
    visitDate: string;
    ticketTypeId: string;
    status: string;
    exhibitionTitle?: string;
    ticketTypeName?: string;
  };
  reason?: string;
}

type PageState =
  | "loading"
  | "need-verify"
  | "verifying"
  | "denied"
  | "loading-survey"
  | "survey"
  | "submitting"
  | "submitted";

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
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlOrderId = searchParams.get("orderId");
  const authStore = useAuthStore();
  const surveyStore = useSurveyStore();
  const exhibitionStore = useExhibitionStore();

  const [pageState, setPageState] = useState<PageState>("loading");
  const [denyReason, setDenyReason] = useState<string>("");
  const [verifiedOrderId, setVerifiedOrderId] = useState<string | null>(null);
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | string[] | number>>({});

  const [verifyPhone, setVerifyPhone] = useState<string>(authStore.userPhone || "");
  const [verifyOrderId, setVerifyOrderId] = useState<string>(urlOrderId || "");
  const [verifyError, setVerifyError] = useState<string>("");

  const getSubmittedOrders = (): string[] => {
    try {
      const raw = localStorage.getItem(SUBMITTED_ORDERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const markOrderSubmitted = (orderId: string) => {
    const orders = getSubmittedOrders();
    if (!orders.includes(orderId)) {
      orders.push(orderId);
      localStorage.setItem(SUBMITTED_ORDERS_KEY, JSON.stringify(orders));
    }
  };

  const checkAccess = async (
    exhibitionId: string,
    phone?: string,
    orderId?: string,
  ): Promise<CheckAccessResult> => {
    const params: Record<string, unknown> = { exhibitionId };
    if (phone) params.phone = phone;
    if (orderId) params.orderId = orderId;
    return await get<CheckAccessResult>("/surveys/check-access", params);
  };

  const handleAccessGranted = async (orderId: string) => {
    setVerifiedOrderId(orderId);
    setPageState("loading-survey");
    try {
      await surveyStore.fetchSurvey(id!);
      if (surveyStore.currentSurvey) {
        setSurvey(surveyStore.currentSurvey);
        if (!exhibitionStore.currentExhibition || exhibitionStore.currentExhibition.id !== id) {
          await exhibitionStore.fetchDetail(id!);
        }
        setPageState("survey");
      } else {
        setDenyReason("该展览暂无问卷");
        setPageState("denied");
      }
    } catch (err) {
      setDenyReason(err instanceof Error ? err.message : "加载问卷失败");
      setPageState("denied");
    }
  };

  const init = async () => {
    if (!id) return;

    const submittedOrders = getSubmittedOrders();
    if (urlOrderId && submittedOrders.includes(urlOrderId)) {
      setPageState("submitted");
      return;
    }

    if (urlOrderId || authStore.userPhone) {
      setPageState("verifying");
      try {
        const result = await checkAccess(id, authStore.userPhone || undefined, urlOrderId || undefined);
        if (result.allowed) {
          handleAccessGranted(result.orderId!);
        } else {
          setDenyReason(result.reason || "无法验证资格");
          setPageState("denied");
        }
      } catch {
        setPageState("need-verify");
      }
    } else {
      setPageState("need-verify");
    }
  };

  useEffect(() => {
    init();
  }, [id]);

  const handleVerify = async () => {
    if (verifyPhone.trim() === "" && verifyOrderId.trim() === "") {
      setVerifyError("请输入手机号或订单号");
      return;
    }
    setVerifyError("");
    setPageState("verifying");
    try {
      const result = await checkAccess(
        id!,
        verifyPhone.trim() || undefined,
        verifyOrderId.trim() || undefined,
      );
      if (result.allowed) {
        if (verifyPhone.trim()) {
          authStore.setPhone(verifyPhone.trim());
        }
        handleAccessGranted(result.orderId!);
      } else {
        setDenyReason(result.reason || "验证失败");
        setPageState("denied");
      }
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : "验证失败");
      setPageState("need-verify");
    }
  };

  const setAnswer = (qid: string, value: string | string[] | number) => {
    setAnswers({ ...answers, [qid]: value });
  };

  const validate = (): boolean => {
    if (!survey) return false;
    for (const q of survey.questions) {
      if (!q.required) continue;
      const ans = answers[q.id];
      if (
        ans === undefined ||
        ans === "" ||
        (Array.isArray(ans) && ans.length === 0)
      ) {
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
    if (!survey) return;

    setPageState("submitting");
    try {
      await post("/surveys/submit", {
        surveyId: survey.id,
        orderId: verifiedOrderId || undefined,
        exhibitionId: id,
        answers,
      });
      if (verifiedOrderId) {
        markOrderSubmitted(verifiedOrderId);
      }
      setPageState("submitted");
    } catch (err) {
      alert(err instanceof Error ? err.message : "提交失败，请重试");
      setPageState("survey");
    }
  };

  const answeredCount = survey
    ? Object.keys(answers).filter((k) => {
        const q = survey.questions.find((qq) => qq.id === k);
        const ans = answers[k];
        if (!q?.required) return true;
        return (
          ans !== undefined &&
          ans !== "" &&
          !(Array.isArray(ans) && ans.length === 0)
        );
      }).length
    : 0;

  const requiredCount = survey
    ? survey.questions.filter((q) => q.required).length
    : 0;

  const progress = survey
    ? Math.round((answeredCount / survey.questions.length) * 100)
    : 0;

  const exhibition = exhibitionStore.currentExhibition;

  if (pageState === "loading" || pageState === "verifying" || pageState === "loading-survey") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-gold-500 animate-spin mx-auto mb-4" />
          <p className="text-ink-500">
            {pageState === "verifying" ? "正在验证资格..." : "加载中..."}
          </p>
        </div>
      </div>
    );
  }

  if (pageState === "denied") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 animate-fade-in">
        <div className="card-frame max-w-lg w-full p-10 md:p-12 text-center animate-fade-up">
          <div className="w-20 h-20 rounded-full bg-status-soldout/10 flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-12 h-12 text-status-soldout" />
          </div>
          <h1 className="font-serif text-3xl text-ink-900 mb-3">
            暂无填写资格
          </h1>
          <p className="text-ink-600 leading-relaxed mb-8">
            {denyReason}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate("/my-tickets")}
              className="btn-outline"
            >
              <TicketIcon className="w-4 h-4" />
              返回我的票夹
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

  if (pageState === "need-verify") {
    return (
      <div className="min-h-screen animate-fade-in py-12 pb-32">
        <div className="container max-w-2xl">
          <button
            onClick={() => navigate("/my-tickets")}
            className="text-sm text-ink-500 hover:text-gold-600 flex items-center gap-1 mb-6 transition-colors animate-fade-up"
          >
            <ChevronLeft className="w-4 h-4" />
            返回我的票夹
          </button>

          <div className="card p-8 md:p-10 animate-fade-up">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-gold-500/10 flex items-center justify-center mx-auto mb-4">
                <TicketIcon className="w-8 h-8 text-gold-500" />
              </div>
              <h1 className="font-serif text-3xl text-ink-900 mb-2">
                验证观展资格
              </h1>
              <p className="text-ink-500">
                请输入购票信息以验证问卷填写资格
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-2">
                  购票手机号 <span className="text-status-soldout">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
                  <input
                    type="tel"
                    placeholder="请输入购票时使用的手机号"
                    value={verifyPhone}
                    onChange={(e) => setVerifyPhone(e.target.value.replace(/\D/g, ""))}
                    maxLength={11}
                    className="input pl-12"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-700 mb-2">
                  订单号（可选）
                </label>
                <div className="relative">
                  <Ticket className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
                  <input
                    type="text"
                    placeholder="如已知订单号可加快验证"
                    value={verifyOrderId}
                    onChange={(e) => setVerifyOrderId(e.target.value)}
                    className="input pl-12"
                  />
                </div>
                <p className="text-xs text-ink-400 mt-2">
                  提示：从我的票夹点击填写问卷会自动带上订单号
                </p>
              </div>

              {verifyError && (
                <div className="p-3 rounded-lg bg-status-soldout/10 text-status-soldout text-sm">
                  {verifyError}
                </div>
              )}
            </div>

            <button
              onClick={handleVerify}
              disabled={verifyPhone.trim() === "" && verifyOrderId.trim() === ""}
              className="btn-gold w-full mt-8 justify-center disabled:opacity-50"
            >
              验证资格
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (pageState === "submitted") {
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
              onClick={() => navigate("/my-tickets")}
              className="btn-gold"
            >
              <TicketIcon className="w-4 h-4" />
              返回我的票夹
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!survey) return null;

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

        {exhibition && (
          <div className="card overflow-hidden mb-10 animate-fade-up">
            <div className="flex">
              <div className="w-40 md:w-56 shrink-0 bg-ink-900 relative overflow-hidden">
                {exhibition.coverImage && (
                  <img
                    src={exhibition.coverImage}
                    alt=""
                    className="w-full h-full object-cover opacity-70"
                  />
                )}
              </div>
              <div className="flex-1 p-6 md:p-8">
                <div className="flex items-center gap-2 mb-2">
                  <span className="tag bg-status-available/10 text-status-available border-status-available/30">
                    观展后问卷
                  </span>
                  <span className="text-xs text-ink-500">预计用时 3 分钟</span>
                </div>
                <h1 className="font-serif text-2xl md:text-3xl text-ink-900 mb-4">
                  {survey.title}
                </h1>
                {survey.description && (
                  <p className="text-ink-600 mb-4">{survey.description}</p>
                )}
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-1.5 text-ink-600">
                    <Calendar className="w-4 h-4 text-gold-500" />
                    {exhibition.title}
                  </div>
                  {exhibition.startDate && (
                    <div className="flex items-center gap-1.5 text-ink-600">
                      <MapPin className="w-4 h-4 text-gold-500" />
                      {(exhibition as any).location || (exhibition as any).venue || ""}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="card p-5 mb-8 animate-fade-up bg-gradient-to-r from-gold-500/5 to-transparent border-gold-500/20">
          <div className="flex items-center justify-between gap-4 mb-2">
            <span className="text-sm font-medium text-ink-900">
              完成进度 {answeredCount}/{survey.questions.length}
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
          {survey.questions.map((q: SurveyQuestion, idx: number) => (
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
                </div>
              </div>

              <div className="pl-13 md:pl-13" style={{ marginLeft: "3.25rem" }}>
                {q.type === "rating" && (
                  <RatingInput
                    value={(answers[q.id] as number) || 0}
                    onChange={(v) => setAnswer(q.id, v)}
                  />
                )}
                {q.type === "single" && (
                  <RadioInput
                    options={q.options || []}
                    value={(answers[q.id] as string) || ""}
                    onChange={(v) => setAnswer(q.id, v)}
                  />
                )}
                {q.type === "multiple" && (
                  <CheckboxInput
                    options={q.options || []}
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
                disabled={pageState === "submitting"}
                className="btn-gold !px-10 disabled:opacity-70"
              >
                {pageState === "submitting" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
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
