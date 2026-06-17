import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  User,
  Phone,
  QrCode,
  CheckCircle2,
  Share2,
  Download,
  FileText,
  AlertTriangle,
  Shield,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

const mockTicket = {
  id: "ART2026061500001",
  exhibitionId: 1,
  exhibition: "永恒的光影：印象派大师特展",
  subtitle: "全国首次大规模印象派真迹展",
  ticketType: "VIP尊享票",
  date: "2026-06-20",
  weekday: "周六",
  timeSlot: "14:30 - 16:00",
  venue: "中国国家美术馆 1-4号展厅",
  address: "北京市东城区五四大街一号",
  city: "北京",
  visitor: "张三",
  visitorId: "110101********1234",
  phone: "138****8000",
  status: "unused",
  price: 388,
  quantity: 2,
  total: 776,
  orderTime: "2026-06-10 15:42:18",
  image:
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=impressionist%20art%20monet%20waterlilies%20elegant&image_size=landscape_4_3",
  features: [
    "展览全场通票",
    "VIP专属快速通道",
    "专业讲解员带队(14:00)",
    "限定周边礼品套装",
    "专属休息区使用",
  ],
};

export default function TicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleVerify = async () => {
    setVerifying(true);
    await new Promise((r) => setTimeout(r, 2000));
    setVerifying(false);
    setVerified(true);
  };

  return (
    <div className="min-h-screen animate-fade-in py-12 bg-gradient-to-b from-ivory-100 via-ivory-50 to-ivory-100">
      <div className="container max-w-3xl">
        <button
          onClick={() => navigate("/my-tickets")}
          className="text-sm text-ink-500 hover:text-gold-600 flex items-center gap-1 mb-6 transition-colors animate-fade-up"
        >
          <ChevronLeft className="w-4 h-4" />
          返回我的票夹
        </button>

        <div className="card-frame overflow-hidden animate-fade-up mb-8">
          <div className="relative h-48 overflow-hidden">
            <img
              src={mockTicket.image}
              alt={mockTicket.exhibition}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <span className="tag bg-status-available/90 text-ivory-50 border-transparent mb-3 inline-flex">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                未使用
              </span>
              <h1 className="font-serif text-2xl md:text-3xl text-ivory-50 mb-1">
                {mockTicket.exhibition}
              </h1>
              <p className="text-ivory-100/70 text-sm">{mockTicket.subtitle}</p>
            </div>
          </div>

          <div className="p-8 md:p-10 relative">
            <div className="ticket-perforation absolute -left-px right-0 top-0 h-5" style={{ backgroundPosition: 'top center', backgroundRepeat: 'repeat-x', backgroundImage: 'radial-gradient(circle, #F5F1E8 50%, transparent 52%)', backgroundSize: '20px 20px' }} />

            <div className="flex flex-col md:flex-row items-center gap-8 mb-10 pt-4">
              <div className="relative">
                <div className="absolute -inset-3 bg-gradient-to-br from-gold-500/10 to-gold-500/5 rounded-2xl animate-pulse-gold" />
                <div className="relative bg-ivory-50 p-6 rounded-xl shadow-art">
                  <QRCodeSVG
                    value={`ART-TICKET://${mockTicket.id}`}
                    size={200}
                    level="H"
                    includeMargin={false}
                    bgColor="#FBF9F3"
                    fgColor="#1A1A1A"
                  />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-gold-500 flex items-center justify-center shadow-gold">
                    <Ticket className="w-5 h-5 text-ivory-50" />
                  </div>
                </div>
              </div>

              <div className="flex-1 w-full">
                <div className="text-center md:text-left mb-6">
                  <p className="text-xs text-ink-500 tracking-widest uppercase mb-2">
                    票号
                  </p>
                  <p className="font-mono text-xl text-ink-900 font-semibold">
                    {mockTicket.id}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-ink-500 text-xs">观展日期</p>
                      <p className="font-medium text-ink-900">
                        {mockTicket.date} {mockTicket.weekday}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-ink-500 text-xs">入场时段</p>
                      <p className="font-medium text-ink-900">{mockTicket.timeSlot}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Ticket className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-ink-500 text-xs">票种</p>
                      <p className="font-medium text-ink-900">{mockTicket.ticketType}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <User className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-ink-500 text-xs">观众</p>
                      <p className="font-medium text-ink-900">{mockTicket.visitor}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3 p-4 bg-ivory-100/50 rounded-lg">
                <MapPin className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-ink-900 mb-0.5">{mockTicket.venue}</p>
                  <p className="text-sm text-ink-500">{mockTicket.address}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gold-50 rounded-lg border border-gold-500/20">
                <div className="w-10 h-10 rounded-full bg-gold-500/15 flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-gold-600" />
                </div>
                <div className="flex-1 text-sm text-ink-700">
                  <p className="font-medium text-ink-900 mb-0.5">VIP尊享权益</p>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 mt-1">
                    {mockTicket.features.map((f) => (
                      <span key={f} className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold-500" />
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {verified ? (
              <div className="p-8 rounded-xl bg-gradient-to-br from-status-available/10 via-status-available/5 to-transparent border-2 border-status-available/30 text-center">
                <div className="w-16 h-16 rounded-full bg-status-available flex items-center justify-center mx-auto mb-4 animate-pulse-gold">
                  <CheckCircle2 className="w-10 h-10 text-ivory-50" />
                </div>
                <h3 className="font-serif text-2xl text-status-available mb-2">
                  核验成功
                </h3>
                <p className="text-ink-600">欢迎参观，请从VIP通道进入展厅</p>
                <p className="text-xs text-ink-400 mt-2">
                  核验时间：{new Date().toLocaleString("zh-CN")}
                </p>
              </div>
            ) : (
              <button
                onClick={handleVerify}
                disabled={verifying}
                className="w-full btn-gold text-lg py-4 disabled:opacity-70"
              >
                {verifying ? (
                  <>
                    <div className="w-5 h-5 border-2 border-ivory-50/30 border-t-ivory-50 rounded-full animate-spin" />
                    核验中...
                  </>
                ) : (
                  <>
                    <QrCode className="w-5 h-5" />
                    出示二维码入场核验
                  </>
                )}
              </button>
            )}

            <div className="flex gap-3 mt-4">
              <button className="flex-1 btn-outline">
                <Download className="w-4 h-4" />
                下载凭证
              </button>
              <button className="flex-1 btn-outline">
                <Share2 className="w-4 h-4" />
                分享给好友
              </button>
            </div>
          </div>
        </div>

        <div className="card p-8 animate-fade-up mb-8">
          <h2 className="font-serif text-2xl text-ink-900 mb-6 flex items-center gap-2">
            <FileText className="w-6 h-6 text-gold-500" />
            使用说明
          </h2>
          <div className="space-y-5 text-sm text-ink-700">
            <div className="flex gap-4">
              <span className="w-7 h-7 rounded-full bg-gold-500 text-ivory-50 flex items-center justify-center text-sm font-serif font-semibold shrink-0">
                1
              </span>
              <div>
                <p className="font-medium text-ink-900 mb-1">入场核验</p>
                <p className="leading-relaxed">
                  请在预约时段前30分钟到达场馆，在入口闸机处出示此二维码进行核验，或向工作人员出示。VIP票可从专属快速通道进入。
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="w-7 h-7 rounded-full bg-gold-500 text-ivory-50 flex items-center justify-center text-sm font-serif font-semibold shrink-0">
                2
              </span>
              <div>
                <p className="font-medium text-ink-900 mb-1">身份证件</p>
                <p className="leading-relaxed">
                  请携带购票时使用的有效身份证件原件，入场时可能需要核验人票一致性。
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="w-7 h-7 rounded-full bg-gold-500 text-ivory-50 flex items-center justify-center text-sm font-serif font-semibold shrink-0">
                3
              </span>
              <div>
                <p className="font-medium text-ink-900 mb-1">退改规则</p>
                <p className="leading-relaxed">
                  展览开始前48小时可申请全额退款；24-48小时内退款收取20%手续费；24小时内不支持退款，但可申请一次日期变更。
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="w-7 h-7 rounded-full bg-gold-500 text-ivory-50 flex items-center justify-center text-sm font-serif font-semibold shrink-0">
                4
              </span>
              <div>
                <p className="font-medium text-ink-900 mb-1">观展礼仪</p>
                <p className="leading-relaxed">
                  展厅内请勿触摸展品、请勿使用闪光灯拍照、请勿大声喧哗。食品饮料请在指定区域食用。大件行李请寄存。
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6 border-status-limited/30 animate-fade-up bg-gradient-to-r from-status-limited/5 to-transparent">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-status-limited/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-status-limited" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-ink-900 mb-1">温馨提示</h3>
              <p className="text-sm text-ink-600 leading-relaxed">
                本次展览展品为珍贵文物真迹，展厅内严格恒温恒湿。建议穿着舒适，展厅温度约22°C。
                如需导览服务可扫码租借AI讲解器，VIP票含专业人工导览。
              </p>
              <div className="flex flex-wrap gap-3 mt-4">
                <button
                  onClick={() => navigate(`/exhibition/${mockTicket.exhibitionId}`)}
                  className="text-xs px-4 py-2 rounded-lg bg-ink-900/5 text-ink-700 hover:bg-gold-50 hover:text-gold-700 transition-colors"
                >
                  查看展览详情
                </button>
                <button
                  onClick={() => navigate(`/virtual-tour/${mockTicket.exhibitionId}`)}
                  className="text-xs px-4 py-2 rounded-lg bg-ink-900/5 text-ink-700 hover:bg-gold-50 hover:text-gold-700 transition-colors"
                >
                  提前虚拟漫游
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
