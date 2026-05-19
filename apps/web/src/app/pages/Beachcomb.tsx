import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry";
import { Clock, Sparkles, Grid3x3, Layers, Handshake, X } from "lucide-react";
import { useNavigate, useOutletContext } from "react-router";

const BOUNTIES = [
  {
    id: 1,
    title: "代取瑞幸咖啡",
    desc: "在T3航站楼，求好心人顺路带来T2。距离你 1.2km。",
    price: 12,
    time: "12 分钟",
    urgent: true,
    image: "https://images.unsplash.com/photo-1685396604836-886c676d0837?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2ZmZWUlMjBjdXAlMjBhZXN0aGV0aWN8ZW58MXx8fHwxNzczMzA3MzY2fDA&ixlib=rb-4.1.0&q=80&w=1080",
    tags: ["代购光环需求"],
    userAvatar: "https://images.unsplash.com/photo-1631085274261-0ace0296eaa0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGVlcmZ1bCUyMGFzaWFuJTIwZ2lybCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080",
  },
  {
    id: 2,
    title: "帮拿顺丰快递",
    desc: "包裹有点大，一个人拿不动，需要个帮手。距离你 800m。",
    price: 25,
    time: "45 分钟",
    urgent: false,
    image: "https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkZWxpdmVyeSUyMHBhY2thZ2V8ZW58MXx8fHwxNzczMzM0MDQyfDA&ixlib=rb-4.1.0&q=80&w=1080",
    tags: ["体力要求", "信用>B"],
    userAvatar: "https://images.unsplash.com/photo-1763735134699-c434ff6b8076?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwYXNpYW4lMjB5b3V0aCUyMGJveSUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080",
  },
  {
    id: 3,
    title: "求借充电宝",
    desc: "急！在图书馆3楼，手机要关机了。距离你 300m。",
    price: 5,
    time: "5 分钟",
    urgent: true,
    tags: ["复旦结界专属"],
    userAvatar: "https://images.unsplash.com/photo-1631085274261-0ace0296eaa0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGVlcmZ1bCUyMGFzaWFuJTIwZ2lybCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080",
  },
  {
    id: 4,
    title: "帮忙排队买限定面包",
    desc: "市中心那家烘焙店，大概需要排1小时。距离你 2.5km。",
    price: 50,
    time: "2 小时",
    urgent: false,
    tags: ["排队光环", "高报酬"],
    userAvatar: "https://images.unsplash.com/photo-1763735134699-c434ff6b8076?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwYXNpYW4lMjB5b3V0aCUyMGJveSUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080",
  }
];

export function Beachcomb() {
  const navigate = useNavigate();
  const { deductStars } = useOutletContext<any>();
  const [viewMode, setViewMode] = useState<"stack" | "grid">("stack");
  const [cards, setCards] = useState(BOUNTIES);

  const handleSwipe = (direction: "left" | "right") => {
    if (navigator.vibrate) navigator.vibrate(direction === "right" ? [20, 50, 20] : 50);
    if (direction === "right") {
      deductStars(1);
      navigate("/pinky-swear");
    } else {
      deductStars(1);
      setCards(prev => prev.slice(1));
    }
  };

  return (
    <div className="min-h-full px-4 pt-6 pb-24 flex flex-col h-full" style={{ background: "#F2F2F7" }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight" style={{ color: "#1C1C1E" }}>赶海机会池</h1>
          <p className="text-[13px] font-medium mt-0.5" style={{ color: "#636366" }}>当前海域掉落 {cards.length} 个悬赏</p>
        </div>

        {/* iOS segmented control */}
        <div className="flex p-0.5 rounded-[10px]" style={{ background: "rgba(120,120,128,0.12)" }}>
          <button
            onClick={() => setViewMode("stack")}
            className="w-9 h-8 rounded-[8px] flex items-center justify-center transition-all active:scale-90"
            style={viewMode === "stack"
              ? { background: "#FFFFFF", boxShadow: "0 1px 4px rgba(0,0,0,0.10)", color: "#007AFF" }
              : { color: "#636366" }}
          >
            <Layers size={16} />
          </button>
          <button
            onClick={() => setViewMode("grid")}
            className="w-9 h-8 rounded-[8px] flex items-center justify-center transition-all active:scale-90"
            style={viewMode === "grid"
              ? { background: "#FFFFFF", boxShadow: "0 1px 4px rgba(0,0,0,0.10)", color: "#007AFF" }
              : { color: "#636366" }}
          >
            <Grid3x3 size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 relative w-full h-full min-h-[480px]">
        {viewMode === "stack" ? (
          <div className="relative w-full max-w-[320px] h-[480px] mx-auto mt-4">
            <AnimatePresence>
              {cards.map((item, index) => {
                const isTop = index === 0;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ scale: 0.95, y: 20, opacity: 0 }}
                    animate={{
                      scale: isTop ? 1 : 0.95 - index * 0.05,
                      y: isTop ? 0 : index * 15,
                      opacity: 1 - index * 0.2,
                      zIndex: cards.length - index,
                    }}
                    exit={{ x: 300, opacity: 0, scale: 0.9, rotate: 15 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    drag={isTop ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    onDragEnd={(e, { offset }) => {
                      if (offset.x > 100) handleSwipe("right");
                      else if (offset.x < -100) handleSwipe("left");
                    }}
                    className="absolute inset-0 flex flex-col cursor-grab active:cursor-grabbing overflow-hidden"
                    style={{
                      background: "#FFFFFF",
                      borderRadius: 28,
                      boxShadow: "0 8px 32px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)",
                      border: "0.5px solid rgba(60,60,67,0.08)",
                      padding: 20,
                    }}
                  >
                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                      <img src={item.userAvatar} className="w-10 h-10 rounded-full object-cover" style={{ boxShadow: "0 1px 6px rgba(0,0,0,0.10)" }} />
                      <div
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium"
                        style={{ background: "rgba(120,120,128,0.10)", color: item.urgent ? "#FF3B30" : "#636366" }}
                      >
                        <Clock size={12} />
                        <span>剩 {item.time}</span>
                      </div>
                    </div>

                    <h3 className="text-[22px] font-bold mb-2 leading-tight" style={{ color: "#1C1C1E" }}>{item.title}</h3>
                    <p className="text-[13px] leading-relaxed mb-5 p-3 rounded-[14px]" style={{ background: "#F2F2F7", color: "#636366" }}>
                      {item.desc}
                    </p>

                    {/* Tags */}
                    {item.tags && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {item.tags.map(t => (
                          <span key={t} className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                            style={{ background: "rgba(0,122,255,0.08)", color: "#007AFF", border: "0.5px solid rgba(0,122,255,0.15)" }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto">
                      {/* Reward */}
                      <div
                        className="flex flex-col items-center justify-center p-5 rounded-[20px] mb-5"
                        style={{ background: "linear-gradient(160deg, rgba(0,122,255,0.06), rgba(0,122,255,0.02))", border: "0.5px solid rgba(0,122,255,0.15)" }}
                      >
                        <span className="text-[11px] font-medium mb-1" style={{ color: "#636366" }}>悬赏赏金 (RMB)</span>
                        <span className="text-[48px] font-bold leading-none tracking-tight" style={{ color: "#1C1C1E" }}>¥{item.price}</span>
                      </div>

                      {/* Swipe hints */}
                      <div className="flex justify-between px-4">
                        <div className="flex flex-col items-center opacity-40">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center mb-1" style={{ background: "rgba(120,120,128,0.12)" }}>
                            <X size={18} style={{ color: "#636366" }} />
                          </div>
                          <span className="text-[10px] font-medium" style={{ color: "#AEAEB2" }}>左滑忽略</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center mb-1" style={{ background: "rgba(0,122,255,0.12)" }}>
                            <Handshake size={18} style={{ color: "#007AFF" }} />
                          </div>
                          <span className="text-[10px] font-medium" style={{ color: "#007AFF" }}>右滑接单</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              {cards.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ color: "#AEAEB2" }}>
                  <Sparkles size={44} className="mb-3" style={{ color: "#C7C7CC" }} />
                  <p className="font-medium text-[14px]">当前海域暂无活跃悬赏</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ResponsiveMasonry columnsCountBreakPoints={{ 300: 3, 500: 3 }}>
              <Masonry gutter="8px">
                {cards.map(item => (
                  <div
                    key={item.id}
                    onClick={() => { deductStars(1); navigate("/pinky-swear"); }}
                    className="rounded-[16px] p-3 flex flex-col cursor-pointer active:scale-95 transition-transform aspect-square justify-between"
                    style={{ background: "#FFFFFF", border: "0.5px solid rgba(60,60,67,0.08)", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
                  >
                    <h3 className="font-semibold leading-tight text-[12px] line-clamp-2" style={{ color: "#1C1C1E" }}>{item.title}</h3>
                    <span className="text-[17px] font-bold" style={{ color: "#007AFF" }}>¥{item.price}</span>
                  </div>
                ))}
              </Masonry>
            </ResponsiveMasonry>
          </motion.div>
        )}
      </div>
    </div>
  );
}