import { useOutletContext } from "react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Settings, ChevronRight, ShieldCheck, CreditCard, Clock, FileText, Bell, HelpCircle, ChevronLeft, Sparkles, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { apiContracts, apiProfileSummary, apiWalletLedger } from "../lib/api";

type SubPage = 'none' | 'settings' | 'trust' | 'days' | 'contracts' | 'wallet' | 'notifications' | 'support';

export function Profile() {
  const { stars, deductStars, setShowRecharge } = useOutletContext<any>();
  const [activeSubPage, setActiveSubPage] = useState<SubPage>('none');
  const [remoteProfile, setRemoteProfile] = useState<any>(null);
  const [remoteLedger, setRemoteLedger] = useState<any[]>([]);
  const [remoteContracts, setRemoteContracts] = useState<any[]>([]);

  const MOCK_USER = {
    name: "星火漫游者",
    id: "ID: 88481234",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
    trustScore: "S",
    joinedDays: 142,
    auras: [
      { domain: "代购跑腿", level: 4, count: 128 },
      { domain: "代码代写", level: 0, count: 0 },
      { domain: "摄影跟拍", level: 2, count: 15 }
    ]
  };
  const profile = remoteProfile ?? MOCK_USER;

  useEffect(() => {
    const load = async () => {
      try {
        const [summary, ledger, contracts] = await Promise.all([
          apiProfileSummary(),
          apiWalletLedger(),
          apiContracts(),
        ]);
        setRemoteProfile(summary);
        setRemoteLedger(ledger);
        setRemoteContracts(contracts);
      } catch (e) {
        console.error(e);
      }
    };
    void load();
  }, []);

  return (
    <div className="w-full min-h-full flex flex-col pb-24 relative" style={{ background: "#F2F2F7" }}>

      {/* ── Profile header ── */}
      <div className="px-5 pt-10 pb-5 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <img src={MOCK_USER.avatar} className="w-[62px] h-[62px] rounded-full object-cover" style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.12)" }} />
            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-white" style={{ background: "#34C759" }} />
          </div>
          <div>
            <h2 className="text-[20px] font-bold" style={{ color: "#1C1C1E" }}>{profile.name}</h2>
            <span className="text-[12px] font-medium" style={{ color: "#AEAEB2" }}>{profile.id ?? MOCK_USER.id}</span>
          </div>
        </div>
        <button
          onClick={() => setActiveSubPage('settings')}
          className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform"
          style={{ background: "rgba(120,120,128,0.14)" }}
        >
          <Settings size={18} style={{ color: "#636366" }} />
        </button>
      </div>

      {/* ── Star sand card ── */}
      <div className="px-5 mb-5">
        <div
          className="rounded-[20px] p-5 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #0A84FF 0%, #0055D4 100%)", boxShadow: "0 6px 24px rgba(0,122,255,0.28)" }}
        >
          {/* Decorative circles */}
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }} />
          <div className="absolute -bottom-6 -left-4 w-20 h-20 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }} />
          <div className="relative z-10">
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles size={14} color="rgba(255,255,255,0.75)" />
              <span className="text-[13px] font-medium text-white/70">我的星砂</span>
            </div>
            <div className="flex items-baseline gap-2 mb-5">
              <span className="text-[46px] font-bold text-white leading-none tracking-tight">{stars}</span>
              <span className="text-[16px] text-white/60 font-medium">粒</span>
            </div>
            <div className="flex gap-2.5">
              <button
                onClick={() => setShowRecharge(true)}
                className="flex-1 py-2.5 rounded-[12px] font-semibold text-[14px] active:scale-95 transition-transform"
                style={{ background: "rgba(255,255,255,0.18)", color: "#FFFFFF" }}
              >
                充值获取
              </button>
              <button
                onClick={() => setActiveSubPage('wallet')}
                className="flex-1 py-2.5 rounded-[12px] font-semibold text-[14px] active:scale-95 transition-transform text-white"
                style={{ background: "rgba(255,255,255,0.10)" }}
              >
                星砂账单
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Trust + Days grid ── */}
      <div className="px-5 grid grid-cols-2 gap-3 mb-5">
        <button
          onClick={() => setActiveSubPage('trust')}
          className="rounded-[18px] p-4 flex flex-col active:scale-95 transition-transform text-left relative overflow-hidden"
          style={{ background: "#FFFFFF", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", border: "0.5px solid rgba(60,60,67,0.06)" }}
        >
          <ShieldCheck size={60} className="absolute -right-3 -bottom-3 opacity-[0.06]" style={{ color: "#34C759" }} />
          <div className="flex items-center gap-1.5 mb-2">
            <ShieldCheck size={15} style={{ color: "#34C759" }} />
            <span className="text-[12px] font-semibold" style={{ color: "#34C759" }}>全局信用</span>
          </div>
          <span className="text-[26px] font-bold" style={{ color: "#1C1C1E" }}>评级 {profile.creditRating ?? MOCK_USER.trustScore}</span>
          <span className="text-[11px] mt-0.5" style={{ color: "#AEAEB2" }}>极高契约精神</span>
        </button>

        <button
          onClick={() => setActiveSubPage('days')}
          className="rounded-[18px] p-4 flex flex-col active:scale-95 transition-transform text-left"
          style={{ background: "#FFFFFF", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", border: "0.5px solid rgba(60,60,67,0.06)" }}
        >
          <div className="flex items-center gap-1.5 mb-2">
            <Clock size={15} style={{ color: "#007AFF" }} />
            <span className="text-[12px] font-semibold" style={{ color: "#007AFF" }}>登岛天数</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-[26px] font-bold" style={{ color: "#1C1C1E" }}>{profile.joinedDays ?? MOCK_USER.joinedDays}</span>
            <span className="text-[12px]" style={{ color: "#AEAEB2" }}>天</span>
          </div>
          <span className="text-[11px] mt-0.5" style={{ color: "#AEAEB2" }}>第 8,231 位原住民</span>
        </button>
      </div>

      {/* ── Domain Aura ── */}
      <div className="px-5 mb-5">
        <SectionLabel>局域技能光环</SectionLabel>
        <div
          className="rounded-[18px] overflow-hidden"
          style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.06)" }}
        >
          {(profile.auras ?? MOCK_USER.auras).map((aura: any, idx: number) => (
            <div key={idx}>
              {idx > 0 && <div className="mx-4 h-px" style={{ background: "rgba(60,60,67,0.08)" }} />}
              <div className="flex items-center px-4 py-3.5 gap-3">
                <div
                  className="w-10 h-10 rounded-[12px] flex items-center justify-center font-bold text-[13px] flex-shrink-0"
                  style={aura.level > 0
                    ? { background: "rgba(0,122,255,0.10)", color: "#007AFF" }
                    : { background: "rgba(120,120,128,0.10)", color: "#AEAEB2" }}
                >
                  Lv{aura.level}
                </div>
                <div className="flex-1">
                  <div className="text-[15px] font-medium" style={{ color: "#1C1C1E" }}>{aura.domain}</div>
                  <div className="text-[12px] mt-0.5" style={{ color: "#AEAEB2" }}>累计完成 {aura.completedCount ?? aura.count} 单</div>
                </div>
                {aura.level > 0 && (
                  <span
                    className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                    style={{ background: "#FFF3D6", color: "#B86A00" }}
                  >
                    专业光环
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Menu list ── */}
      <div className="px-5 mb-5">
        <SectionLabel>应用服务</SectionLabel>
        <div className="rounded-[18px] overflow-hidden" style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.06)" }}>
          <IosMenuRow icon={<FileText size={17} />} iconBg="#007AFF" label="我的契约" onClick={() => setActiveSubPage('contracts')} />
          <IosMenuRow icon={<CreditCard size={17} />} iconBg="#AF52DE" label="支付与绑定" onClick={() => setActiveSubPage('wallet')} />
          <IosMenuRow icon={<Bell size={17} />} iconBg="#FF3B30" label="消息通知" badge="2" onClick={() => setActiveSubPage('notifications')} />
          <IosMenuRow icon={<HelpCircle size={17} />} iconBg="#34C759" label="帮助与客服" last onClick={() => setActiveSubPage('support')} />
        </div>
      </div>

      {/* ── Sub-page slide-over ── */}
      <AnimatePresence>
        {activeSubPage !== 'none' && (
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="fixed inset-0 z-[100] flex flex-col"
            style={{ background: "#F2F2F7", maxWidth: "28rem", margin: "0 auto" }}
          >
            {/* Nav bar */}
            <div
              className="flex items-center px-4 pt-safe pb-0"
              style={{
                background: "rgba(242,242,247,0.92)",
                backdropFilter: "blur(20px)",
                borderBottom: "0.5px solid rgba(60,60,67,0.16)",
                minHeight: 52,
              }}
            >
              <button onClick={() => setActiveSubPage('none')} className="flex items-center gap-1 active:opacity-60 transition-opacity">
                <ChevronLeft size={20} style={{ color: "#007AFF" }} />
                <span className="text-[16px] font-medium" style={{ color: "#007AFF" }}>我的</span>
              </button>
              <h2 className="text-[16px] font-semibold absolute left-1/2 -translate-x-1/2" style={{ color: "#1C1C1E" }}>
                {activeSubPage === 'settings' && "账号设置"}
                {activeSubPage === 'trust' && "信誉档案"}
                {activeSubPage === 'days' && "登岛记录"}
                {activeSubPage === 'contracts' && "我的契约"}
                {activeSubPage === 'wallet' && "资产与账单"}
                {activeSubPage === 'notifications' && "消息通知"}
                {activeSubPage === 'support' && "帮助与客服"}
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar pb-8">
              {activeSubPage === 'settings' && <SettingsView />}
              {activeSubPage === 'trust' && <TrustView score={profile.creditRating ?? MOCK_USER.trustScore} />}
              {activeSubPage === 'days' && <DaysView days={profile.joinedDays ?? MOCK_USER.joinedDays} />}
              {activeSubPage === 'contracts' && <ContractsView contracts={remoteContracts} />}
              {activeSubPage === 'wallet' && <WalletView stars={stars} onRecharge={() => setShowRecharge(true)} ledger={remoteLedger} />}
              {activeSubPage === 'notifications' && <NotificationsView />}
              {activeSubPage === 'support' && <SupportView />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}

// ── Shared small components ──

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-1 mb-2 text-[13px] font-semibold uppercase tracking-wide" style={{ color: "#636366" }}>
      {children}
    </div>
  );
}

function IosMenuRow({ icon, iconBg, label, badge, last = false, onClick }: {
  icon: React.ReactNode; iconBg: string; label: string; badge?: string; last?: boolean; onClick?: () => void;
}) {
  return (
    <>
      <button
        onClick={onClick}
        className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-gray-100 transition-colors text-left"
      >
        <div className="w-8 h-8 rounded-[8px] flex items-center justify-center flex-shrink-0 text-white" style={{ background: iconBg }}>
          {icon}
        </div>
        <span className="flex-1 text-[16px] font-medium" style={{ color: "#1C1C1E" }}>{label}</span>
        <div className="flex items-center gap-1.5">
          {badge && (
            <span className="min-w-[18px] h-[18px] px-1.5 rounded-full flex items-center justify-center text-[11px] font-bold text-white" style={{ background: "#FF3B30" }}>
              {badge}
            </span>
          )}
          <ChevronRight size={16} style={{ color: "#C7C7CC" }} />
        </div>
      </button>
      {!last && <div className="ml-[60px] h-px" style={{ background: "rgba(60,60,67,0.08)" }} />}
    </>
  );
}

function IosToggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className="w-12 h-7 rounded-full flex items-center transition-colors px-0.5 flex-shrink-0"
      style={{ background: value ? "#34C759" : "rgba(120,120,128,0.25)", transition: "background 0.2s" }}
    >
      <motion.div
        layout
        className="w-6 h-6 bg-white rounded-full"
        style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.20)", translateX: value ? 20 : 0, transition: "translateX 0.2s" }}
      />
    </button>
  );
}

// ── Sub-page Views ──

function SettingsView() {
  const [settings, setSettings] = useState({ aiReply: true, push: true, location: false });

  return (
    <div className="p-5 space-y-4">
      <SectionLabel>应用偏好</SectionLabel>
      <div className="rounded-[18px] overflow-hidden" style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.06)" }}>
        {[
          { key: 'aiReply' as const, label: 'AI 替身自动托管', sub: '允许 AI 代替你进行初始磋商' },
          { key: 'push' as const, label: '全局推送通知', sub: '契约状态变更时通知我' },
          { key: 'location' as const, label: '隐藏精准定位', sub: '只在达成契约后向对方显示' },
        ].map((item, i, arr) => (
          <div key={item.key}>
            {i > 0 && <div className="mx-4 h-px" style={{ background: "rgba(60,60,67,0.08)" }} />}
            <div className="flex items-center justify-between px-4 py-4">
              <div>
                <div className="text-[15px] font-medium" style={{ color: "#1C1C1E" }}>{item.label}</div>
                <div className="text-[12px] mt-0.5" style={{ color: "#AEAEB2" }}>{item.sub}</div>
              </div>
              <IosToggle value={settings[item.key]} onChange={() => setSettings(s => ({ ...s, [item.key]: !s[item.key] }))} />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[18px] overflow-hidden" style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.06)" }}>
        <button className="w-full py-4 text-[16px] font-medium active:bg-gray-50 transition-colors" style={{ color: "#FF3B30" }}>
          退出登录
        </button>
      </div>
    </div>
  );
}

function TrustView({ score }: { score: string }) {
  return (
    <div className="p-5">
      <div
        className="rounded-[24px] p-7 text-white text-center relative overflow-hidden mb-5"
        style={{ background: "linear-gradient(135deg, #34C759, #30B550)", boxShadow: "0 6px 24px rgba(52,199,89,0.30)" }}
      >
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full" style={{ background: "rgba(255,255,255,0.10)" }} />
        <ShieldCheck size={36} className="mx-auto mb-3 opacity-90" />
        <div className="flex items-baseline justify-center gap-2">
          <span className="text-[20px] font-semibold opacity-80">评级</span>
          <span className="text-[72px] leading-none font-bold">{score}</span>
        </div>
        <span className="inline-block mt-2 px-4 py-1.5 rounded-full text-[13px] font-medium" style={{ background: "rgba(255,255,255,0.20)" }}>
          极高契约精神 · 全岛通用
        </span>
      </div>

      <SectionLabel>信用维度</SectionLabel>
      <div className="flex flex-wrap gap-2 mb-5">
        {['按时交付率 98%', '无故取消 0次', '仲裁败诉 0次', 'IM 沟通良好'].map(tag => (
          <span key={tag} className="px-3 py-1.5 rounded-full text-[12px] font-medium" style={{ background: "rgba(52,199,89,0.10)", color: "#34C759", border: "0.5px solid rgba(52,199,89,0.25)" }}>
            {tag}
          </span>
        ))}
      </div>

      <SectionLabel>近期履约</SectionLabel>
      <div className="rounded-[18px] overflow-hidden" style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.06)" }}>
        {[
          { text: "按时交付「代取冰美式」", status: "按时完成" },
          { text: "未发生恶意仲裁", status: "良好" },
        ].map((item, i) => (
          <div key={i}>
            {i > 0 && <div className="mx-4 h-px" style={{ background: "rgba(60,60,67,0.08)" }} />}
            <div className="flex justify-between items-center px-4 py-3.5">
              <span className="text-[14px] font-medium" style={{ color: "#1C1C1E" }}>{item.text}</span>
              <span className="text-[13px] font-semibold" style={{ color: "#34C759" }}>{item.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DaysView({ days }: { days: number }) {
  return (
    <div className="p-5">
      <div
        className="rounded-[24px] p-7 text-white text-center relative overflow-hidden mb-6"
        style={{ background: "linear-gradient(135deg, #007AFF, #0055D4)", boxShadow: "0 6px 24px rgba(0,122,255,0.28)" }}
      >
        <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }} />
        <Clock size={36} className="mx-auto mb-3 opacity-80" />
        <div className="flex items-baseline justify-center gap-2">
          <span className="text-[72px] leading-none font-bold">{days}</span>
          <span className="text-[20px] font-medium opacity-70">天</span>
        </div>
        <p className="text-[13px] opacity-70 mt-2">你是星火岛的第 8,231 位原住民</p>
      </div>
      <p className="text-center text-[14px] leading-relaxed px-4" style={{ color: "#636366" }}>
        每一天漫游，都在为构建去中心化的算力世界添砖加瓦。感谢您的持续共建。
      </p>
    </div>
  );
}

function ContractsView({ contracts }: { contracts: Array<{ id: string; amountRmb: number; status: string; task: { title: string } }> }) {
  const [tab, setTab] = useState('ongoing');
  const ongoing = contracts.filter((c) => c.status === "ACTIVE" || c.status === "PENDING_SIGN");
  const completed = contracts.filter((c) => c.status === "SETTLED");
  const cancelled = contracts.filter((c) => c.status === "CANCELLED");
  return (
    <div className="flex flex-col">
      <div className="px-5 pt-4 pb-3">
        <div className="flex p-0.5 rounded-[10px]" style={{ background: "rgba(120,120,128,0.12)" }}>
          {[{ id: 'ongoing', label: '进行中' }, { id: 'completed', label: '已完成' }, { id: 'cancelled', label: '已取消' }].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex-1 py-1.5 text-[13px] font-medium rounded-[8px] transition-all active:scale-95"
              style={{
                background: tab === t.id ? "#FFFFFF" : "transparent",
                color: tab === t.id ? "#1C1C1E" : "#636366",
                boxShadow: tab === t.id ? "0 1px 4px rgba(0,0,0,0.08)" : "none"
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 pb-8 space-y-3">
        {tab === 'ongoing' && (
          <>
            {(ongoing.length ? ongoing : [
              { id: "mock-a", amountRmb: 15, status: "ACTIVE", task: { title: "代取冰美式" } },
            ]).map((c) => (
              <ContractCard key={c.id} title={c.task.title} target="契约方" price={`¥ ${c.amountRmb}.00`} status={c.status === "ACTIVE" ? "进行中" : "待确认"} time="实时同步" />
            ))}
          </>
        )}
        {tab === 'completed' && (
          <>
            {(completed.length ? completed : [
              { id: "mock-b", amountRmb: 45, status: "SETTLED", task: { title: "拼车去 T3" } },
            ]).map((c) => (
              <ContractCard key={c.id} title={c.task.title} target="契约方" price={`¥ ${c.amountRmb}.00`} status="已完成" time="历史记录" isDone />
            ))}
          </>
        )}
        {tab === 'cancelled' && (
          <>
            {cancelled.length ? cancelled.map((c) => (
              <ContractCard key={c.id} title={c.task.title} target="契约方" price={`¥ ${c.amountRmb}.00`} status="已取消" time="历史记录" isDone />
            )) : <div className="text-center py-14 text-[14px]" style={{ color: "#AEAEB2" }}>暂无取消的契约</div>}
          </>
        )}
      </div>
    </div>
  );
}

function ContractCard({ title, target, price, status, time, isDone = false }: any) {
  return (
    <div className="rounded-[18px] p-4" style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.06)", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
      <div className="flex justify-between items-center mb-2.5">
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
          style={isDone
            ? { background: "rgba(120,120,128,0.12)", color: "#636366" }
            : { background: "rgba(0,122,255,0.10)", color: "#007AFF" }}>
          {status}
        </span>
        <span className="text-[11px]" style={{ color: "#AEAEB2" }}>{time}</span>
      </div>
      <h4 className="text-[17px] font-bold mb-0.5" style={{ color: "#1C1C1E" }}>{title}</h4>
      <p className="text-[12px] mb-4" style={{ color: "#AEAEB2" }}>契约方：{target}</p>
      <div className="pt-3 flex justify-between items-center" style={{ borderTop: "0.5px solid rgba(60,60,67,0.08)" }}>
        <span className="text-[17px] font-bold" style={{ color: "#1C1C1E" }}>{price}</span>
        <button
          onClick={() => toast("契约详情页加载中...")}
          className="px-4 py-2 rounded-[10px] text-[12px] font-semibold active:scale-95 transition-transform"
          style={isDone
            ? { background: "rgba(120,120,128,0.12)", color: "#636366" }
            : { background: "#007AFF", color: "#FFFFFF" }}
        >
          查看详情
        </button>
      </div>
    </div>
  );
}

function WalletView({ stars, onRecharge, ledger }: { stars: number, onRecharge: () => void, ledger: Array<{ id: string; reason: string; delta: number; createdAt: string }> }) {
  return (
    <div className="p-5 space-y-4">
      <div
        className="rounded-[20px] p-5 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #1C1C1E, #2C2C2E)", boxShadow: "0 4px 20px rgba(0,0,0,0.18)" }}
      >
        <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full" style={{ background: "rgba(255,255,255,0.04)" }} />
        <span className="text-[13px] font-medium" style={{ color: "rgba(255,255,255,0.50)" }}>可用星砂余额</span>
        <div className="text-[40px] font-bold text-white mt-1 mb-4 leading-none">
          {stars} <span className="text-[18px]" style={{ color: "#FFB800" }}>粒</span>
        </div>
        <button onClick={onRecharge} className="w-full py-3 rounded-[12px] font-semibold text-[14px] active:scale-95 transition-transform" style={{ background: "#FFFFFF", color: "#1C1C1E" }}>
          补充算力
        </button>
      </div>

      <SectionLabel>近期账单</SectionLabel>
      <div className="rounded-[18px] overflow-hidden" style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.06)" }}>
        {(ledger.length ? ledger.map((x) => ({
          title: x.reason,
          time: new Date(x.createdAt).toLocaleString(),
          amount: x.delta > 0 ? `+${x.delta}` : `${x.delta}`,
          neg: x.delta < 0,
        })) : [
          { title: "摇人发起契约", time: "今天 14:20", amount: "-5", neg: true },
          { title: "系统每日空投", time: "今天 08:00", amount: "+10", neg: false },
        ]).map((row, i, arr) => (
          <div key={i}>
            {i > 0 && <div className="mx-4 h-px" style={{ background: "rgba(60,60,67,0.08)" }} />}
            <div className="flex justify-between items-center px-4 py-3.5">
              <div>
                <div className="text-[14px] font-medium" style={{ color: "#1C1C1E" }}>{row.title}</div>
                <div className="text-[11px] mt-0.5" style={{ color: "#AEAEB2" }}>{row.time}</div>
              </div>
              <span className="text-[15px] font-semibold" style={{ color: row.neg ? "#1C1C1E" : "#FFB800" }}>{row.amount}</span>
            </div>
          </div>
        ))}
      </div>

      <SectionLabel>支付方式</SectionLabel>
      <div className="rounded-[18px] overflow-hidden" style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.06)" }}>
        {[
          { color: "#1677FF", char: "支", label: "支付宝", status: "已绑定", statusColor: "#AEAEB2", action: () => toast("打开支付宝绑定授权") },
          { color: "#09B83E", char: "微", label: "微信支付", status: "去绑定", statusColor: "#007AFF", action: () => toast("打开微信支付绑定授权") },
        ].map((p, i) => (
          <div key={i}>
            {i > 0 && <div className="mx-4 h-px" style={{ background: "rgba(60,60,67,0.08)" }} />}
            <button onClick={p.action} className="w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-[10px] flex items-center justify-center text-white text-[14px] font-bold" style={{ background: p.color }}>{p.char}</div>
                <span className="text-[15px] font-medium" style={{ color: "#1C1C1E" }}>{p.label}</span>
              </div>
              <span className="text-[13px] font-medium" style={{ color: p.statusColor }}>{p.status}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotificationsView() {
  return (
    <div className="p-5 space-y-3">
      {[
        { icon: <Sparkles size={18} style={{ color: "#FFB800" }} />, iconBg: "rgba(255,184,0,0.12)", title: "星砂到账通知", body: "您的 150 粒星砂已成功充值到账，感谢为星火岛注入算力！", time: "10 分钟前", unread: true },
        { icon: <FileText size={18} style={{ color: "#007AFF" }} />, iconBg: "rgba(0,122,255,0.10)", title: "契约已完成", body: "阿杰 已确认交付「代取冰美式」，本次契约圆满结束。", time: "昨天 15:30", unread: false },
      ].map((n, i) => (
        <div
          key={i}
          className="flex gap-3 p-4 rounded-[16px]"
          style={{ background: "#FFFFFF", opacity: n.unread ? 1 : 0.65, border: "0.5px solid rgba(60,60,67,0.06)" }}
        >
          <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: n.iconBg }}>{n.icon}</div>
          <div className="flex-1">
            <div className="flex justify-between items-start gap-2">
              <h4 className="text-[14px] font-semibold" style={{ color: "#1C1C1E" }}>{n.title}</h4>
              {n.unread && <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ background: "#007AFF" }} />}
            </div>
            <p className="text-[12px] mt-1 leading-relaxed" style={{ color: "#636366" }}>{n.body}</p>
            <span className="text-[11px] mt-1.5 block" style={{ color: "#AEAEB2" }}>{n.time}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function SupportView() {
  return (
    <div className="p-5 space-y-4">
      <div
        className="rounded-[20px] p-6 text-center"
        style={{ background: "rgba(0,122,255,0.06)", border: "0.5px solid rgba(0,122,255,0.18)" }}
      >
        <HelpCircle size={32} className="mx-auto mb-3" style={{ color: "#007AFF" }} />
        <h3 className="text-[18px] font-bold mb-1" style={{ color: "#1C1C1E" }}>星火岛客服中心</h3>
        <p className="text-[13px] mb-4" style={{ color: "#636366" }}>遇到问题了？AI 原住民随时为您服务</p>
        <button
          onClick={() => toast("正在接通 AI 智能客服...")}
          className="w-full py-3 rounded-[12px] font-semibold text-[15px] text-white active:scale-95 transition-transform"
          style={{ background: "#007AFF", boxShadow: "0 4px 14px rgba(0,122,255,0.30)" }}
        >
          开始对话
        </button>
      </div>

      <SectionLabel>常见问题</SectionLabel>
      <div className="rounded-[18px] overflow-hidden" style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.06)" }}>
        {['如何获得更多星砂？', '契约中途想取消怎么办？', '信誉分是如何计算的？', '替身 AI 会说错话吗？'].map((q, i, arr) => (
          <div key={q}>
            {i > 0 && <div className="mx-4 h-px" style={{ background: "rgba(60,60,67,0.08)" }} />}
            <button className="w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50 transition-colors text-left">
              <span className="text-[15px] font-medium" style={{ color: "#1C1C1E" }}>{q}</span>
              <ChevronRight size={15} style={{ color: "#C7C7CC" }} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
