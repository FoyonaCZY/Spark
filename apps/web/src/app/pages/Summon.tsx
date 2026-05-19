import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Send, Sparkles, RefreshCcw, Wand2, MessageCircle, Check, Loader, ChevronRight } from "lucide-react";
import { useNavigate, useOutletContext } from "react-router";
import { toast } from "sonner";
import { apiPublishTask, apiRecommendations, apiRewriteTask } from "../lib/api";

const DUMMY_USERS = [
  {
    id: 1,
    name: "林晓晓",
    avatar: "https://images.unsplash.com/photo-1631085274261-0ace0296eaa0?w=200",
    quote: "就在楼下，马上能跑！",
    price: 15,
    tags: ["全局信用 S", "✨ 代购光环 Lv4", "⏱ 响应 <10min"],
    matchScore: 97,
    matchReason: "距你 500m · 代购经验 23 单 · 信用评级 S",
  },
  {
    id: 2,
    name: "阿杰",
    avatar: "https://images.unsplash.com/photo-1763735134699-c434ff6b8076?w=200",
    quote: "顺路去快递点，帮你带~",
    price: 8,
    tags: ["全局信用 A", "📦 代购光环 Lv2", "⚡ 极速响应"],
    matchScore: 88,
    matchReason: "距你 1.2km · 今日已完成 4 单",
  },
];

function fakeAiRewrite(raw: string): string {
  if (!raw.trim()) return raw;
  const trimmed = raw.trim();
  return `【${trimmed.slice(0, 8)}${trimmed.length > 8 ? "…" : ""}】\n\n📌 需求描述：${trimmed}\n\n✅ 交付标准：完成后请拍照/截图确认\n⏰ 响应要求：接单后 30 分钟内回复\n💬 备注：可协商细节，欢迎提问`;
}

function toUiUser(task: any, index: number) {
  return {
    id: task.id ?? index + 1,
    name: task.poster?.name ?? "岛民",
    avatar: index % 2 === 0
      ? "https://images.unsplash.com/photo-1631085274261-0ace0296eaa0?w=200"
      : "https://images.unsplash.com/photo-1763735134699-c434ff6b8076?w=200",
    quote: task.desc?.slice(0, 16) ?? "马上能跑！",
    price: Math.max(1, Math.floor((task.reward ?? 10) / 2)),
    tags: [`全局信用 ${task.poster?.credit ?? "A"}`, "✨ 任务匹配", "⏱ 可立即响应"],
    matchScore: task.aiScore ?? 80,
    matchReason: task.aiReason ?? "规则匹配推荐",
    taskId: task.id,
  };
}

const SEAS = [
  { id: "geo", label: "📍 附近 3km" },
  { id: "all", label: "🌊 公海" },
  { id: "school", label: "🏫 复旦结界" },
  { id: "interest", label: "🎮 兴趣群岛" },
];

export function Summon() {
  const navigate = useNavigate();
  const { deductStars, community } = useOutletContext<any>();
  const [cards, setCards] = useState<any[]>(DUMMY_USERS);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [requestText, setRequestText] = useState("");
  const [rewrittenText, setRewrittenText] = useState("");
  const [isRewriting, setIsRewriting] = useState(false);
  const [showRewrite, setShowRewrite] = useState(false);
  const [useRewritten, setUseRewritten] = useState(false);
  const [selectedSeas, setSelectedSeas] = useState<string[]>(["geo"]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const baseCost = 5;
  const extraCostPerSea = 5;
  const totalCost = baseCost + Math.max(0, selectedSeas.length - 1) * extraCostPerSea;
  const finalText = useRewritten && rewrittenText ? rewrittenText : requestText;

  useEffect(() => {
    const fetchCards = async () => {
      try {
        const list = await apiRecommendations(community?.id ?? "all");
        if (list.length) {
          setCards(list.map((task, idx) => toUiUser(task, idx)));
        }
      } catch (e) {
        console.error(e);
      }
    };
    void fetchCards();
  }, [community?.id]);

  const handleAiRewrite = async () => {
    if (!requestText.trim()) { toast.error("请先输入需求内容"); return; }
    setIsRewriting(true); setShowRewrite(false);
    try {
      const result = await apiRewriteTask(requestText);
      setRewrittenText(result.rewritten || fakeAiRewrite(requestText));
    } catch (e) {
      console.error(e);
      setRewrittenText(fakeAiRewrite(requestText));
    }
    setIsRewriting(false); setShowRewrite(true); setUseRewritten(true);
    if (navigator.vibrate) navigator.vibrate([15, 30, 15]);
  };

  const handlePublish = async () => {
    if (!finalText.trim()) { toast.error("请填写需求内容"); return; }
    try {
      const title = finalText.slice(0, 20);
      const publish = await apiPublishTask({
        title,
        description: finalText,
        aiRewritten: useRewritten ? rewrittenText : undefined,
        budgetRmb: 30,
        deadline: "今天内",
        location: "附近",
        zoneCodes: selectedSeas,
      });
      setIsDrawerOpen(false);
      setRequestText(""); setRewrittenText(""); setShowRewrite(false); setUseRewritten(false);
      deductStars(publish.starsCost);
      toast.success(`🎯 需求已向 ${selectedSeas.length} 个海域广播！`, { duration: 3500 });
      const list = await apiRecommendations(community?.id ?? "all");
      setCards(list.map((task, idx) => toUiUser(task, idx)));
    } catch (e) {
      console.error(e);
      toast.error("发布失败，请检查后端服务");
    }
  };

  const toggleSea = (id: string) => {
    if (selectedSeas.includes(id)) {
      if (selectedSeas.length > 1) setSelectedSeas(prev => prev.filter(s => s !== id));
    } else {
      setSelectedSeas(prev => [...prev, id]);
    }
  };

  const handleSwipe = () => {
    if (navigator.vibrate) navigator.vibrate(30);
    setCards(prev => prev.slice(1));
  };

  return (
    <div
      className="relative w-full h-full flex flex-col items-center overflow-hidden pt-16 pb-24"
      style={{ background: "linear-gradient(180deg, #E8F4FF 0%, #F2F2F7 40%)" }}
    >
      {/* Header */}
      <div className="w-full text-center px-6 mb-5 shrink-0">
        <h1 className="text-[28px] font-bold tracking-tight" style={{ color: "#1C1C1E" }}>星火沙盘</h1>
        <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-[12px] font-medium" style={{ background: "rgba(0,122,255,0.10)", color: "#007AFF" }}>
          📍 {community?.label || "公海 (Global)"}
        </div>
      </div>

      {/* Slide-to-publish tab */}
      <button
        className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-28 rounded-l-2xl flex items-center justify-center cursor-pointer z-30 active:opacity-70 transition-opacity"
        style={{ background: "rgba(0,122,255,0.12)" }}
        onClick={() => setIsDrawerOpen(true)}
      >
        <div className="w-1 h-10 rounded-full" style={{ background: "rgba(0,122,255,0.45)" }} />
      </button>

      {/* AI indicator */}
      {cards.length > 0 && (
        <div
          className="flex items-center gap-1.5 mb-4 px-3 py-1.5 rounded-full"
          style={{ background: "rgba(255,255,255,0.85)", backdropFilter: "blur(12px)", boxShadow: "0 1px 6px rgba(0,0,0,0.08)", border: "0.5px solid rgba(60,60,67,0.12)" }}
        >
          <Wand2 size={12} style={{ color: "#AF52DE" }} />
          <span className="text-[12px] font-medium" style={{ color: "#1C1C1E" }}>AI 智能匹配中</span>
          <span className="flex gap-0.5 ml-0.5">
            {[0, 1, 2].map(i => (
              <motion.span
                key={i}
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "#AF52DE" }}
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </span>
        </div>
      )}

      {/* Card stack */}
      <div className="relative w-full max-w-[320px] h-[520px] z-20 shrink-0">
        <AnimatePresence>
          {cards.map((user, index) => {
            const isTop = index === 0;
            return (
              <motion.div
                key={user.id}
                initial={{ scale: 0.95, y: 20, opacity: 0 }}
                animate={{
                  scale: isTop ? 1 : 0.95 - index * 0.04,
                  y: isTop ? 0 : index * 14,
                  opacity: 1 - index * 0.25,
                  zIndex: cards.length - index,
                }}
                exit={{ x: 320, opacity: 0, rotate: 10 }}
                transition={{ type: "spring", stiffness: 280, damping: 22 }}
                drag={isTop ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, { offset }) => { if (Math.abs(offset.x) > 90) handleSwipe(); }}
                className="absolute inset-0 flex flex-col overflow-hidden cursor-grab active:cursor-grabbing"
                style={{
                  background: "#FFFFFF",
                  borderRadius: 24,
                  boxShadow: "0 8px 32px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)",
                  border: "0.5px solid rgba(60,60,67,0.08)"
                }}
              >
                {/* Match badge */}
                <div
                  className="absolute top-4 right-4 flex items-center gap-1 px-2.5 py-1 rounded-full"
                  style={{ background: "rgba(175,82,222,0.10)", border: "0.5px solid rgba(175,82,222,0.20)" }}
                >
                  <Wand2 size={10} style={{ color: "#AF52DE" }} />
                  <span className="text-[11px] font-semibold" style={{ color: "#AF52DE" }}>{user.matchScore}% 匹配</span>
                </div>

                <div className="p-5 flex flex-col h-full">
                  {/* Avatar + name */}
                  <div className="flex items-center gap-3.5 mb-4">
                    <img src={user.avatar} className="w-16 h-16 rounded-2xl object-cover flex-shrink-0" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.10)" }} />
                    <div>
                      <h3 className="text-[20px] font-bold" style={{ color: "#1C1C1E" }}>{user.name}</h3>
                      <p className="text-[13px] mt-0.5" style={{ color: "#636366" }}>"{user.quote}"</p>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {user.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-[8px] text-[11px] font-medium"
                        style={{ background: "rgba(0,122,255,0.08)", color: "#007AFF", border: "0.5px solid rgba(0,122,255,0.15)" }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* AI reason */}
                  <div
                    className="flex items-start gap-2 p-3 rounded-[12px] mb-4"
                    style={{ background: "rgba(175,82,222,0.06)", border: "0.5px solid rgba(175,82,222,0.15)" }}
                  >
                    <Wand2 size={12} style={{ color: "#AF52DE", marginTop: 2 }} />
                    <p className="text-[12px] leading-relaxed" style={{ color: "#7B38A8" }}>{user.matchReason}</p>
                  </div>

                  {/* Price */}
                  <div className="mt-auto">
                    <div
                      className="flex items-center justify-between px-4 py-3 rounded-[14px] mb-3"
                      style={{ background: "#F2F2F7" }}
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles size={18} color="#FFB800" />
                        <span className="text-[30px] font-bold leading-none" style={{ color: "#1C1C1E" }}>{user.price}</span>
                        <span className="text-[12px]" style={{ color: "#636366" }}>星砂/单</span>
                      </div>
                      <div className="text-right text-[11px]" style={{ color: "#636366" }}>
                        <div>已完成 {12 + user.id * 7} 单</div>
                        <div className="font-semibold" style={{ color: "#34C759" }}>100% 按时</div>
                      </div>
                    </div>

                    {isTop && (
                      <div className="flex gap-2">
                        <button
                          onPointerDown={e => e.stopPropagation()}
                          onClick={e => { e.stopPropagation(); navigate("/pinky-swear", { state: { autoAi: false } }); }}
                          className="flex-1 py-3 rounded-[14px] flex items-center justify-center gap-1.5 font-medium text-[14px] active:scale-95 transition-transform"
                          style={{ background: "#F2F2F7", color: "#1C1C1E", border: "0.5px solid rgba(60,60,67,0.12)" }}
                        >
                          <MessageCircle size={15} /> 自己聊
                        </button>
                        <button
                          onPointerDown={e => e.stopPropagation()}
                          onClick={e => {
                            e.stopPropagation();
                            deductStars(5);
                            navigate("/pinky-swear", { state: { autoAi: true } });
                          }}
                          className="flex-[1.4] py-3 rounded-[14px] flex items-center justify-center gap-1.5 text-white font-semibold text-[14px] active:scale-95 transition-transform"
                          style={{ background: "linear-gradient(135deg, #007AFF, #0055D4)", boxShadow: "0 4px 16px rgba(0,122,255,0.30)" }}
                        >
                          <Sparkles size={14} style={{ color: "#FFD60A" }} />
                          <div className="flex flex-col items-start leading-none gap-0.5">
                            <span>替身去谈</span>
                            <span className="text-[10px] opacity-70">-5 星砂</span>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>

                  {isTop && (
                    <p className="text-[10px] font-medium text-center mt-3" style={{ color: "#C7C7CC", letterSpacing: "0.1em" }}>
                      ← 左滑换人 →
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}

          {cards.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ color: "#AEAEB2" }}>
              <Sparkles size={40} className="mb-3" style={{ color: "#C7C7CC" }} />
              <p className="font-medium text-[14px]">附近暂无更多候选人</p>
              <button
                onClick={() => setCards(DUMMY_USERS)}
                className="mt-4 flex items-center gap-1.5 text-[14px] font-medium"
                style={{ color: "#007AFF" }}
              >
                <RefreshCcw size={14} /> 重新匹配
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Publish drawer — slides from right */}
      <AnimatePresence>
        {isDrawerOpen && (
          <motion.div key="drawer" className="absolute inset-0 z-40">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="absolute inset-0"
              style={{ background: "rgba(0,0,0,0.25)", backdropFilter: "blur(4px)" }}
            />
            <motion.div
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              className="absolute top-0 right-0 bottom-0 w-[84%] flex flex-col"
              style={{
                background: "rgba(242,242,247,0.97)",
                backdropFilter: "blur(24px) saturate(180%)",
                boxShadow: "-20px 0 60px rgba(0,0,0,0.10)"
              }}
            >
              {/* Top */}
              <div className="flex items-center justify-between px-5 pt-14 pb-4">
                <div>
                  <h2 className="text-[22px] font-bold" style={{ color: "#1C1C1E" }}>说出你的需求</h2>
                  <p className="text-[13px] mt-0.5" style={{ color: "#636366" }}>AI 将帮你优化并精准匹配</p>
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform"
                  style={{ background: "rgba(120,120,128,0.16)" }}
                >
                  <X size={16} style={{ color: "#636366" }} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 pb-6 space-y-3">
                {/* Textarea */}
                <div>
                  <textarea
                    ref={textareaRef}
                    value={requestText}
                    onChange={e => { setRequestText(e.target.value); setShowRewrite(false); setUseRewritten(false); }}
                    placeholder="一句话描述你的需求，例如：帮我取一下西门快递，有点急…"
                    rows={4}
                    className="w-full rounded-[14px] p-4 resize-none outline-none text-[15px] leading-relaxed"
                    style={{ background: "#FFFFFF", color: "#1C1C1E", border: "0.5px solid rgba(60,60,67,0.12)", caretColor: "#007AFF" }}
                    autoFocus
                  />
                  <span className="text-[11px] block text-right mt-1" style={{ color: "#AEAEB2" }}>{requestText.length} 字</span>
                </div>

                {/* AI Rewrite */}
                <button
                  onClick={handleAiRewrite}
                  disabled={isRewriting || !requestText.trim()}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-[14px] font-medium text-[14px] transition-all active:scale-[0.98]"
                  style={
                    isRewriting || !requestText.trim()
                      ? { background: "rgba(120,120,128,0.12)", color: "#AEAEB2" }
                      : { background: "linear-gradient(135deg, #AF52DE, #7B38A8)", color: "#FFFFFF", boxShadow: "0 4px 14px rgba(175,82,222,0.28)" }
                  }
                >
                  {isRewriting
                    ? <><Loader size={15} className="animate-spin" />AI 正在润色…</>
                    : <><Wand2 size={15} />AI 改写 · 让需求更精准</>}
                </button>

                {/* Rewrite result */}
                <AnimatePresence>
                  {showRewrite && rewrittenText && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="rounded-[14px] overflow-hidden"
                      style={{ border: "0.5px solid rgba(175,82,222,0.25)" }}
                    >
                      <div className="px-4 py-2.5 flex items-center justify-between" style={{ background: "rgba(175,82,222,0.08)" }}>
                        <div className="flex items-center gap-1.5">
                          <Wand2 size={12} style={{ color: "#AF52DE" }} />
                          <span className="text-[12px] font-semibold" style={{ color: "#AF52DE" }}>AI 改写版本</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setUseRewritten(false)}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-[6px] transition-all"
                            style={{ background: !useRewritten ? "#FFFFFF" : "transparent", color: !useRewritten ? "#1C1C1E" : "#636366" }}
                          >
                            原版
                          </button>
                          <button
                            onClick={() => setUseRewritten(true)}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-[6px] flex items-center gap-1 transition-all"
                            style={{ background: useRewritten ? "#AF52DE" : "transparent", color: useRewritten ? "#FFFFFF" : "#AF52DE" }}
                          >
                            {useRewritten && <Check size={9} />}使用
                          </button>
                        </div>
                      </div>
                      <div className="px-4 py-3" style={{ background: "#FFFFFF" }}>
                        <p className="text-[12px] leading-relaxed whitespace-pre-line" style={{ color: "#636366" }}>{rewrittenText}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Sea selector */}
                <div className="rounded-[16px] p-4" style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.08)" }}>
                  <h4 className="text-[13px] font-semibold mb-3 flex items-center gap-1.5" style={{ color: "#1C1C1E" }}>
                    🌊 跨域广播 <span style={{ color: "#AEAEB2", fontWeight: 400 }}>（多选）</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {SEAS.map(sea => {
                      const active = selectedSeas.includes(sea.id);
                      return (
                        <button
                          key={sea.id}
                          onClick={() => toggleSea(sea.id)}
                          className="px-3 py-2.5 rounded-[10px] text-[12px] font-medium text-left active:scale-95 transition-transform"
                          style={{
                            background: active ? "rgba(0,122,255,0.08)" : "#F2F2F7",
                            color: active ? "#007AFF" : "#636366",
                            border: active ? "1px solid rgba(0,122,255,0.22)" : "1px solid transparent"
                          }}
                        >
                          {sea.label}
                          {active && sea.id !== "geo" && (
                            <span className="ml-1 text-[10px] font-bold" style={{ color: "#FFB800" }}>+{extraCostPerSea}✦</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-3 text-[11px]" style={{ color: "#AEAEB2" }}>
                    <span>基础投射 <span style={{ color: "#FFB800", fontWeight: 700 }}>5</span> 星砂</span>
                    <span>额外海域 <span style={{ color: "#FFB800", fontWeight: 700 }}>+{extraCostPerSea}</span>/个</span>
                  </div>
                </div>

                {/* Cost + publish */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 px-4 py-3 rounded-[14px] flex-shrink-0" style={{ background: "#FFF3D6", border: "0.5px solid rgba(255,184,0,0.30)" }}>
                    <Sparkles size={16} color="#FFB800" />
                    <span className="text-[20px] font-bold" style={{ color: "#B86A00" }}>{totalCost}</span>
                    <span className="text-[12px]" style={{ color: "#B86A00" }}>砂</span>
                  </div>
                  <button
                    onClick={handlePublish}
                    disabled={!requestText.trim()}
                    className="flex-1 py-3.5 rounded-[14px] text-white font-semibold text-[15px] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-40"
                    style={{ background: "linear-gradient(135deg, #007AFF, #0055D4)", boxShadow: "0 4px 16px rgba(0,122,255,0.30)" }}
                  >
                    <Send size={16} />
                    {useRewritten ? "发布改写版" : "发布需求"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
