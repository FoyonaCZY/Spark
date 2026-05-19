import { useEffect, useState } from "react";
import { Outlet, NavLink, useLocation } from "react-router";
import { Sparkles, Waves, Radio, Handshake, Zap, ChevronDown, MapPin, GraduationCap, Gamepad2, Globe, X, Search, Check, User, Plus, ShieldCheck, ZapIcon, Map } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { clsx } from "clsx";
import { toast } from "sonner";
import { useAppSession } from "../context/AppSessionContext";
import { apiJoinZone, apiRecharge } from "../lib/api";

// ── iOS system blue palette ──
// Primary:  #007AFF
// BG:       #F2F2F7
// Card:     #FFFFFF
// Fill:     rgba(0,122,255,0.10)
// Label:    #1C1C1E
// Secondary:#636366
// Tertiary: #AEAEB2
// Sep:      rgba(60,60,67,0.12)

type Community = {
  id: string;
  label: string;
  icon: React.ReactNode;
  desc: string;
  type: 'global' | 'geo' | 'school' | 'interest';
  pledge?: number;
};

const DEFAULT_COMMUNITIES: Community[] = [
  { id: 'all', label: '公海', icon: <Globe size={16} className="text-[#007AFF]" />, desc: '全局域分发，长尾需求投射地', type: 'global' },
  { id: 'geo', label: '附近 3km', icon: <MapPin size={16} className="text-emerald-500" />, desc: '同城/附近海域 (LBS 自动接入)', type: 'geo' },
  { id: 'school', label: '复旦大学', icon: <GraduationCap size={16} className="text-violet-500" />, desc: '身份结界 - 需质押星砂防作弊', type: 'school', pledge: 5 },
  { id: 'interest', label: '二次元手办代工圈', icon: <Gamepad2 size={16} className="text-rose-500" />, desc: '兴趣群岛 - 极高专业浓度', type: 'interest', pledge: 5 }
];

const EXTENDED_COMMUNITIES: Community[] = [
  { id: 'geo-5km', label: '附近 5km', icon: <MapPin size={16} className="text-emerald-500" />, desc: '同城/附近海域', type: 'geo' },
  { id: 'geo-10km', label: '同城海域', icon: <MapPin size={16} className="text-emerald-500" />, desc: '扩大地理范围的同城大盘', type: 'geo' },
  { id: 'school-pku', label: '北京大学', icon: <GraduationCap size={16} className="text-violet-500" />, desc: '身份结界', type: 'school', pledge: 5 },
  { id: 'school-zhangjiang', label: '张江高科园区', icon: <GraduationCap size={16} className="text-violet-500" />, desc: '身份结界 (园区网络)', type: 'school', pledge: 10 },
  { id: 'interest-music', label: 'Python 极客圈', icon: <Radio size={16} className="text-rose-500" />, desc: '兴趣群岛', type: 'interest', pledge: 5 },
  { id: 'interest-coffee', label: '咖啡星人', icon: <Zap size={16} className="text-orange-400" />, desc: '兴趣群岛', type: 'interest', pledge: 2 },
];

export function Layout() {
  const { stars: sessionStars, setStars: setSessionStars } = useAppSession();
  const [stars, setStars] = useState(150);
  const [community, setCommunity] = useState(DEFAULT_COMMUNITIES[0]);
  const [showCommunity, setShowCommunity] = useState(false);
  const [showRecharge, setShowRecharge] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'geo' | 'school' | 'interest'>('all');
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();

  const allAvailable = [...DEFAULT_COMMUNITIES, ...EXTENDED_COMMUNITIES].filter(c => c.id !== 'all');
  const filteredCommunities = allAvailable.filter(c => {
    const matchesTab = activeTab === 'all' || c.type === activeTab;
    const matchesSearch = c.label.includes(searchQuery) || c.desc.includes(searchQuery);
    return matchesTab && matchesSearch;
  });

  const layoutContext = {
    stars,
    deductStars: (amount: number) =>
      setStars((prev) => {
        const next = prev - amount;
        setSessionStars(next);
        return next;
      }),
    community,
    setShowRecharge
  };

  useEffect(() => {
    setStars(sessionStars);
  }, [sessionStars]);

  const isPinkySwear = location.pathname.includes('pinky-swear');
  const isStarSea = location.pathname.includes('star-sea');
  const isSurfing = location.pathname.includes('surfing');

  const handleRechargeSelect = async (amount: number) => {
    try {
      const res = await apiRecharge(amount);
      setStars(res.starSandBalance);
      setSessionStars(res.starSandBalance);
      toast.success(`成功充值 ${amount} 粒星砂！`, { icon: '✨' });
      setShowRecharge(false);
    } catch (e) {
      console.error(e);
      toast.error("充值失败，请检查后端连接");
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto overflow-hidden relative shadow-2xl" style={{ background: "#F2F2F7" }}>

      {/* ── Top status-bar overlay ── */}
      {!isPinkySwear && !isStarSea && (
        <div className="absolute top-0 left-0 right-0 z-50 px-4 pt-3.5 pb-0 flex justify-between items-center pointer-events-none">

          {/* Community Pill */}
          {!isSurfing ? (
            <button
              onClick={() => setShowCommunity(true)}
              className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full active:scale-95 transition-transform"
              style={{
                background: "rgba(255,255,255,0.82)",
                backdropFilter: "blur(20px) saturate(180%)",
                WebkitBackdropFilter: "blur(20px) saturate(180%)",
                boxShadow: "0 1px 8px rgba(0,0,0,0.08), inset 0 0 0 0.5px rgba(60,60,67,0.12)"
              }}
            >
              {community.icon}
              <span className="text-[13px] font-semibold" style={{ color: "#1C1C1E" }}>{community.label}</span>
              <ChevronDown size={12} style={{ color: "#AEAEB2" }} />
            </button>
          ) : <div />}

          {/* Stars Pill */}
          <button
            onClick={() => setShowRecharge(true)}
            className="pointer-events-auto flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full active:scale-95 transition-transform"
            style={{
              background: "rgba(255,255,255,0.82)",
              backdropFilter: "blur(20px) saturate(180%)",
              WebkitBackdropFilter: "blur(20px) saturate(180%)",
              boxShadow: "0 1px 8px rgba(0,0,0,0.08), inset 0 0 0 0.5px rgba(60,60,67,0.12)"
            }}
          >
            <Sparkles size={13} color="#FFB800" />
            <motion.span
              key={stars}
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-[13px] font-bold"
              style={{ color: "#1C1C1E" }}
            >
              {stars}
            </motion.span>
            <div className="w-5 h-5 rounded-full flex items-center justify-center ml-0.5" style={{ background: "rgba(0,122,255,0.12)" }}>
              <Plus size={12} color="#007AFF" />
            </div>
          </button>
        </div>
      )}

      {/* ── Scrollable content ── */}
      <div className={clsx(
        "flex-1 overflow-x-hidden no-scrollbar",
        isStarSea ? "overflow-hidden" : "overflow-y-auto",
        !isPinkySwear && !isStarSea && "pt-14"
      )}>
        <Outlet context={layoutContext} />
      </div>

      {/* ── iOS Tab Bar ── */}
      <nav
        className="absolute bottom-0 w-full flex items-center justify-around pt-2 pb-5 px-2 z-40"
        style={{
          background: "rgba(249,249,251,0.92)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          borderTop: "0.5px solid rgba(60,60,67,0.20)",
        }}
      >
        <TabItem to="/" icon={<Sparkles size={22} />} label="摇人" />
        <TabItem to="/star-sea" icon={<Map size={22} />} label="赶海" />
        <TabItem to="/surfing" icon={<Radio size={22} />} label="冲浪" />
        <TabItem to="/pinky-swear" icon={<Handshake size={22} />} label="拉勾" />
        <TabItem to="/profile" icon={<User size={22} />} label="我的" />
      </nav>

      {/* ── Community Sheet ── */}
      <AnimatePresence>
        {showCommunity && (
          <motion.div key="community-modal" className="absolute inset-0 z-[60]">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowCommunity(false)}
              className="absolute inset-0"
              style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}
            />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="absolute bottom-0 left-0 right-0 rounded-t-[20px] flex flex-col h-[85vh] overflow-hidden"
              style={{ background: "#F2F2F7" }}
            >
              {/* Pill handle */}
              <div className="flex items-center justify-center pt-2.5 pb-2 flex-shrink-0">
                <div className="w-9 h-1 rounded-full" style={{ background: "rgba(60,60,67,0.3)" }} />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between px-5 pb-4 flex-shrink-0">
                <h3 className="text-[20px] font-bold" style={{ color: "#1C1C1E" }}>切换海域</h3>
                <button
                  onClick={() => setShowCommunity(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition-transform"
                  style={{ background: "rgba(120,120,128,0.16)" }}
                >
                  <X size={14} style={{ color: "#636366" }} />
                </button>
              </div>

              {/* Search */}
              <div className="px-5 mb-3 flex-shrink-0">
                <div className="relative flex items-center rounded-[12px] h-9" style={{ background: "rgba(120,120,128,0.12)" }}>
                  <Search size={14} className="absolute left-3" style={{ color: "#AEAEB2" }} />
                  <input
                    type="text"
                    placeholder="搜索海域…"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent pl-9 pr-4 text-[14px] outline-none"
                    style={{ color: "#1C1C1E" }}
                  />
                </div>
              </div>

              {/* Global quick pick */}
              <div className="px-5 mb-3 flex-shrink-0">
                <button
                  onClick={() => { setCommunity(DEFAULT_COMMUNITIES[0]); setShowCommunity(false); toast('已切换至「公海」', { icon: '🌊' }); }}
                  className="w-full flex items-center gap-3 p-3.5 rounded-[14px] active:scale-[0.98] transition-transform"
                  style={{
                    background: community.id === 'all' ? "rgba(0,122,255,0.10)" : "#FFFFFF",
                    border: community.id === 'all' ? "1px solid rgba(0,122,255,0.25)" : "1px solid rgba(60,60,67,0.08)"
                  }}
                >
                  <div className="w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0" style={{ background: "rgba(0,122,255,0.10)" }}>
                    <Globe size={18} color="#007AFF" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-[15px] font-semibold" style={{ color: community.id === 'all' ? "#007AFF" : "#1C1C1E" }}>公海 (Global Sea)</div>
                    <div className="text-[12px] mt-0.5" style={{ color: "#636366" }}>基础大盘分发，跨区域长尾需求</div>
                  </div>
                  {community.id === 'all' && <Check size={18} color="#007AFF" />}
                </button>
              </div>

              {/* Segment tabs */}
              <div className="px-5 mb-3 flex-shrink-0">
                <div className="flex p-0.5 rounded-[10px]" style={{ background: "rgba(120,120,128,0.12)" }}>
                  {([
                    { id: 'all', label: '全部' },
                    { id: 'geo', label: '同城' },
                    { id: 'school', label: '结界' },
                    { id: 'interest', label: '兴趣' },
                  ] as const).map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className="flex-1 py-1.5 rounded-[8px] text-[13px] font-medium transition-all active:scale-95"
                      style={{
                        background: activeTab === tab.id ? "#FFFFFF" : "transparent",
                        color: activeTab === tab.id ? "#1C1C1E" : "#636366",
                        boxShadow: activeTab === tab.id ? "0 1px 4px rgba(0,0,0,0.08)" : "none"
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto px-5 pb-8 space-y-2">
                {filteredCommunities.map(c => (
                  <button
                    key={c.id}
                    onClick={() => {
                      if (c.pledge && c.pledge > 0 && community.id !== c.id) {
                        if (stars >= c.pledge) {
                          void apiJoinZone(c.id).catch(console.error);
                          setStars(prev => prev - c.pledge!);
                          setSessionStars(stars - c.pledge);
                          setCommunity(c); setShowCommunity(false);
                          toast.success(`成功质押 ${c.pledge} 星砂，进入「${c.label}」`, { icon: '🛡️' });
                        } else {
                          toast.error(`星砂不足，需要 ${c.pledge} 粒质押`, { icon: '⚠️' });
                          setShowRecharge(true);
                        }
                      } else {
                        void apiJoinZone(c.id).catch(console.error);
                        setCommunity(c); setShowCommunity(false);
                        toast(`已切入「${c.label}」海域`, { icon: '🌊' });
                      }
                    }}
                    className="w-full flex items-center gap-3 p-3.5 rounded-[14px] active:scale-[0.98] transition-transform"
                    style={{
                      background: community.id === c.id ? "rgba(0,122,255,0.10)" : "#FFFFFF",
                      border: community.id === c.id ? "1px solid rgba(0,122,255,0.25)" : "1px solid rgba(60,60,67,0.08)"
                    }}
                  >
                    <div className="w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0" style={{ background: "rgba(120,120,128,0.08)" }}>
                      {c.icon}
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-[15px] font-semibold" style={{ color: community.id === c.id ? "#007AFF" : "#1C1C1E" }}>{c.label}</div>
                      <div className="text-[12px] mt-0.5 line-clamp-1" style={{ color: "#636366" }}>{c.desc}</div>
                    </div>
                    {community.id === c.id
                      ? <Check size={18} color="#007AFF" />
                      : c.pledge && c.pledge > 0
                        ? <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "#FFF3D6", color: "#B86A00" }}>-{c.pledge}✦</span>
                        : null}
                  </button>
                ))}
                {filteredCommunities.length === 0 && (
                  <div className="py-14 flex flex-col items-center" style={{ color: "#AEAEB2" }}>
                    <Search size={28} className="mb-2" style={{ color: "#C7C7CC" }} />
                    <p className="text-[14px] font-medium">没有找到相关海域</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Recharge Sheet ── */}
      <AnimatePresence>
        {showRecharge && (
          <motion.div key="recharge-modal" className="absolute inset-0 z-[70]">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowRecharge(false)}
              className="absolute inset-0"
              style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }}
            />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="absolute bottom-0 left-0 right-0 rounded-t-[20px] p-5 pt-3"
              style={{ background: "#F2F2F7" }}
            >
              {/* Pill */}
              <div className="flex justify-center mb-4">
                <div className="w-9 h-1 rounded-full" style={{ background: "rgba(60,60,67,0.3)" }} />
              </div>

              {/* Icon + title */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-11 h-11 rounded-[14px] flex items-center justify-center" style={{ background: "rgba(255,184,0,0.15)" }}>
                  <ZapIcon size={22} style={{ color: "#FFB800" }} />
                </div>
                <div>
                  <h3 className="text-[20px] font-bold" style={{ color: "#1C1C1E" }}>补给星砂</h3>
                  <p className="text-[13px]" style={{ color: "#636366" }}>平台激励货币，用于广播与打赏</p>
                </div>
              </div>

              {/* Packs */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { stars: 50, price: '¥6', bonus: null },
                  { stars: 150, price: '¥18', bonus: '送10' },
                  { stars: 500, price: '¥58', bonus: '热卖🔥' },
                  { stars: 1000, price: '¥108', bonus: '送100' },
                ].map((pack, i) => (
                  <button
                    key={i}
                    onClick={() => handleRechargeSelect(pack.stars)}
                    className="relative flex flex-col items-center py-4 px-3 rounded-[16px] active:scale-95 transition-transform"
                    style={{ background: "#FFFFFF", border: "1px solid rgba(60,60,67,0.08)", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
                  >
                    {pack.bonus && (
                      <span className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-[10px] font-bold text-white" style={{ background: "#FF3B30" }}>
                        {pack.bonus}
                      </span>
                    )}
                    <div className="flex items-center gap-1 mb-1">
                      <Sparkles size={14} color="#FFB800" />
                      <span className="text-[24px] font-bold" style={{ color: "#1C1C1E" }}>{pack.stars}</span>
                    </div>
                    <span className="text-[14px] font-semibold" style={{ color: "#007AFF" }}>{pack.price}</span>
                  </button>
                ))}
              </div>

              <p className="text-center text-[11px] pb-6" style={{ color: "#AEAEB2" }}>
                点击即表示同意《星火岛充值服务协议》
              </p>
            </motion.div>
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

function TabItem({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        clsx(
          "flex flex-col items-center justify-center gap-0.5 w-14 transition-all duration-200",
          isActive ? "" : "opacity-40"
        )
      }
    >
      {({ isActive }) => (
        <>
          <div style={{ color: isActive ? "#007AFF" : "#636366" }}>{icon}</div>
          <span className="text-[10px] font-medium" style={{ color: isActive ? "#007AFF" : "#636366" }}>{label}</span>
        </>
      )}
    </NavLink>
  );
}
