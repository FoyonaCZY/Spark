import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles, Clock, MapPin, ChevronRight, Zap,
  Wrench, Wand2, TrendingUp, Eye, CheckCircle, Users
} from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { apiAcceptTask, apiRecommendations } from "../lib/api";

// ====== 用户已加入的岛屿（来源：冲浪 Tab 加入记录）======
const MY_ISLANDS = [
  { id: "all",   label: "全部",  emoji: "🌊", accent: "#007AFF" },
  { id: "cat",   label: "猫咪岛", emoji: "🐱", accent: "#FF9500" },
  { id: "mbti",  label: "MBTI岛", emoji: "🧠", accent: "#AF52DE" },
  { id: "photo", label: "摄影岛", emoji: "📸", accent: "#32ADE6" },
  { id: "open",  label: "公海",   emoji: "🌊", accent: "#30B0C7" },
];

// ====== Types ======
type Task = {
  id: string;
  title: string;
  desc: string;
  islandId: string;   // 属于哪个岛
  reward: number;     // 人民币 ¥
  deadline: string;
  location: string;
  poster: { name: string; avatar: string; credit: "S" | "A" | "B" };
  urgency: "urgent" | "normal" | "flexible";
  tags: string[];
  aiScore: number;
  aiReason: string;
  aiSection: string;
};

const URGENCY_MAP = {
  urgent:   { label: "⚡ 急单",  cls: "bg-red-50   text-red-500   border-red-100" },
  normal:   { label: "📋 普通",  cls: "bg-slate-50 text-slate-400 border-slate-100" },
  flexible: { label: "🌿 随时",  cls: "bg-green-50 text-green-500 border-green-100" },
};
const CREDIT_COLOR = { S: "#10B981", A: "#3B82F6", B: "#F59E0B" };
const SCORE_COLOR = (s: number) =>
  s >= 90 ? "text-violet-600 bg-violet-50 border-violet-200" :
  s >= 75 ? "text-blue-600 bg-blue-50 border-blue-100" :
            "text-slate-500 bg-slate-50 border-slate-100";

// ====== 任务数据（按岛分类）======
const TASKS: Task[] = [
  // 猫咪岛任务
  {
    id: "t1", islandId: "cat",
    title: "帮我遛猫+拍一组可爱照片",
    desc: "布偶猫，超乖，需要在小区花园溜 20 分钟，顺手拍几张照发给我，会修图更好。",
    reward: 45, deadline: "明天上午", location: "小区花园",
    poster: { name: "猫奴007", avatar: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=100", credit: "S" },
    urgency: "flexible", tags: ["猫咪", "摄影", "线下"],
    aiScore: 95, aiReason: "你在猫咪岛 · 有摄影标签 · 发布者信用 S",
    aiSection: "强烈推荐",
  },
  {
    id: "t2", islandId: "cat",
    title: "代买猫粮：皇家室内成猫 2kg",
    desc: "网上缺货，需要去线下宠物店购买，京东超市附近有货，顺路的优先。",
    reward: 20, deadline: "今天内", location: "附近宠物店",
    poster: { name: "橘猫铲屎官", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", credit: "A" },
    urgency: "urgent", tags: ["代购", "猫粮", "线下"],
    aiScore: 82, aiReason: "猫咪岛任务 · 附近 800m · 急单加价",
    aiSection: "附近急单",
  },
  // MBTI岛任务
  {
    id: "t3", islandId: "mbti",
    title: "帮我做一份 MBTI 深度分析报告",
    desc: "我测了 3 次结果不同，需要对话 1 小时，帮我分析真实类型，有心理学背景更好。",
    reward: 80, deadline: "本周内", location: "线上",
    poster: { name: "INFP星人", avatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=100", credit: "A" },
    urgency: "flexible", tags: ["MBTI", "心理", "线上"],
    aiScore: 91, aiReason: "你在 MBTI 岛 · 历史有相关标签",
    aiSection: "强烈推荐",
  },
  {
    id: "t4", islandId: "mbti",
    title: "求 ENTJ 测评搭子，聊聊职业规划",
    desc: "INFJ 找 ENTJ 或 INTJ 聊聊，想从不同视角看自己的规划，腾讯会议约 45min。",
    reward: 30, deadline: "周末", location: "线上",
    poster: { name: "内向外向", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100", credit: "B" },
    urgency: "normal", tags: ["MBTI", "职规", "闲聊"],
    aiScore: 74, aiReason: "MBTI 岛活跃用户匹配",
    aiSection: "技能匹配",
  },
  // 摄影岛任务
  {
    id: "t5", islandId: "photo",
    title: "帮拍一组毕业照（校园风）",
    desc: "需要会摄影的小伙伴，下午 3 点在图书馆门口，共 1-2 小时，后期修图简单打光即可。",
    reward: 120, deadline: "本周六", location: "图书馆门口",
    poster: { name: "即将毕业ing", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100", credit: "S" },
    urgency: "normal", tags: ["摄影", "毕业照", "线下"],
    aiScore: 96, aiReason: "你在摄影岛 · 有摄影光环 Lv4 · 信用匹配",
    aiSection: "强烈推荐",
  },
  {
    id: "t6", islandId: "photo",
    title: "帮修 10 张人像，风格：胶片感",
    desc: "拍完没时间修，需要统一风格，参考图发你，Lr 预设给你用，效果满意追加小费。",
    reward: 60, deadline: "三天内", location: "线上",
    poster: { name: "光影猎人", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100", credit: "S" },
    urgency: "flexible", tags: ["后期", "Lr", "线上"],
    aiScore: 88, aiReason: "摄影岛高频任务 · 你有 Lr 相关经验",
    aiSection: "技能匹配",
  },
  // 公海任务
  {
    id: "t7", islandId: "open",
    title: "帮忙修复一段 Python 爬虫代码",
    desc: "运行报错 ConnectionError，大概 100 行，修复后给 Code Review 更好。",
    reward: 80, deadline: "明天 12:00", location: "线上",
    poster: { name: "码农阿杰", avatar: "https://images.unsplash.com/photo-1763735134699-c434ff6b8076?w=100", credit: "A" },
    urgency: "normal", tags: ["Python", "编程"],
    aiScore: 79, aiReason: "公海高奖励任务 · 技能标签匹配",
    aiSection: "附近任务",
  },
  {
    id: "t8", islandId: "open",
    title: "帮我在西门茶颜悦色排队买奶茶",
    desc: "大杯芋泥波波，不加糖加冰，送到图书馆3楼 C 区，有点急。",
    reward: 30, deadline: "今天 17:00", location: "学校西门",
    poster: { name: "林晓晓", avatar: "https://images.unsplash.com/photo-1631085274261-0ace0296eaa0?w=100", credit: "S" },
    urgency: "urgent", tags: ["代购", "校内"],
    aiScore: 67, aiReason: "公海急单 · 距你 500m",
    aiSection: "附近急单",
  },
];

const AI_SECTIONS = ["强烈推荐", "附近急单", "附近任务", "技能匹配"] as const;

// ====== Task Card ======
function TaskCard({ task, onTap }: { task: Task; onTap: () => void }) {
  const urgency = URGENCY_MAP[task.urgency];
  const island = MY_ISLANDS.find(i => i.id === task.islandId) || MY_ISLANDS[0];
  return (
    <motion.button
      onClick={onTap}
      whileTap={{ scale: 0.985 }}
      className="w-full text-left bg-white rounded-2xl border border-slate-100 shadow-sm p-4 active:shadow-md transition-shadow"
    >
      <div className="flex items-start gap-3 mb-2">
        <div className="flex-1 min-w-0">
          {/* Island tag */}
          <div className="flex items-center gap-1.5 mb-1.5">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
              style={{ background: `${island.accent}18`, color: island.accent }}>
              {island.emoji} {island.label}
            </span>
          </div>
          <h3 className="text-slate-800 font-bold text-[13px] leading-snug line-clamp-2">{task.title}</h3>
        </div>
        <div className="flex-shrink-0 flex items-center gap-1 bg-emerald-50 border border-emerald-100 rounded-xl px-2.5 py-1.5">
          <span className="text-emerald-600 font-black text-sm">¥{task.reward}</span>
        </div>
      </div>

      <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-2 mb-3">{task.desc}</p>

      <div className="flex items-center gap-1.5 mb-3">
        <Wand2 size={10} className="text-violet-400 flex-shrink-0" />
        <span className="text-[10px] text-violet-500 font-medium flex-1 truncate">{task.aiReason}</span>
        <span className={`flex-shrink-0 text-[10px] font-black px-1.5 py-0.5 rounded-full border ${SCORE_COLOR(task.aiScore)}`}>
          {task.aiScore}%
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${urgency.cls}`}>{urgency.label}</span>
        {task.tags.slice(0, 2).map(t => (
          <span key={t} className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-slate-50 border border-slate-100 text-slate-400">{t}</span>
        ))}
        <div className="ml-auto flex items-center gap-3 text-slate-300 text-[10px]">
          <span className="flex items-center gap-0.5"><Clock size={9} /> {task.deadline}</span>
          <span className="flex items-center gap-0.5"><MapPin size={9} /> {task.location}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2.5 mt-2.5 border-t border-slate-50">
        <img src={task.poster.avatar} className="w-4 h-4 rounded-full object-cover" />
        <span className="text-[10px] text-slate-400 font-medium flex-1">{task.poster.name}</span>
        <span className="text-[10px] font-black" style={{ color: CREDIT_COLOR[task.poster.credit] }}>信用 {task.poster.credit}</span>
        <ChevronRight size={12} className="text-slate-200" />
      </div>
    </motion.button>
  );
}

// ====== Detail Sheet ======
function TaskDetail({ task, onClose }: { task: Task; onClose: () => void }) {
  const [accepted, setAccepted] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const navigate = useNavigate();
  const island = MY_ISLANDS.find(i => i.id === task.islandId) || MY_ISLANDS[0];
  const urgency = URGENCY_MAP[task.urgency];

  const handleAccept = async () => {
    if (accepting) return;
    setAccepting(true);
    try {
      const result = await apiAcceptTask(task.id);
      setAccepted(true);
      if (navigator.vibrate) navigator.vibrate([20, 50, 30]);
      toast.success("接单成功，已进入拉勾会话", { duration: 2500 });
      setTimeout(() => {
        navigate("/pinky-swear", {
          state: {
            conversationId: result.conversationId,
            taskId: result.taskId,
          },
        });
      }, 450);
    } catch (e) {
      console.error(e);
      toast.error("接单失败，请稍后重试");
    } finally {
      setAccepting(false);
    }
  };

  return (
    <motion.div className="absolute inset-0 z-50">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
      <motion.div
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 210 }}
        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[28px] shadow-2xl max-h-[88vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-white pt-3 pb-2 px-5 z-10 border-b border-slate-50">
          <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-3" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
              style={{ background: `${island.accent}18`, color: island.accent }}>
              {island.emoji} {island.label}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${urgency.cls}`}>{urgency.label}</span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${SCORE_COLOR(task.aiScore)}`}>AI {task.aiScore}%</span>
          </div>
        </div>

        <div className="px-5 py-4 pb-8">
          <h2 className="text-slate-800 font-black text-lg leading-snug mb-3">{task.title}</h2>

          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-4 mb-4">
            <div>
              <div className="text-slate-400 text-xs mb-0.5 font-medium">完成任务到手</div>
              <div className="flex items-baseline gap-1">
                <span className="text-emerald-600 font-black text-3xl">¥{task.reward}</span>
                <span className="text-emerald-400 text-sm font-bold">元</span>
              </div>
              <div className="text-slate-400 text-[10px] mt-1 font-medium">平台结算至余额</div>
            </div>
            <div className="text-right space-y-1.5">
              <div className="flex items-center gap-1 justify-end text-slate-400 text-xs"><Clock size={11} /> {task.deadline}</div>
              <div className="flex items-center gap-1 justify-end text-slate-400 text-xs"><MapPin size={11} /> {task.location}</div>
            </div>
          </div>

          <div className="bg-violet-50 border border-violet-100 rounded-2xl px-4 py-3 mb-4 flex items-start gap-2.5">
            <Wand2 size={14} className="text-violet-500 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-violet-700 font-black text-xs mb-0.5">AI 为什么推荐这个任务</div>
              <p className="text-violet-600 text-xs leading-relaxed">{task.aiReason}</p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl px-4 py-3.5 mb-4">
            <div className="text-slate-400 text-xs font-bold mb-2 uppercase tracking-wider">任务详情</div>
            <p className="text-slate-600 text-sm leading-relaxed">{task.desc}</p>
          </div>

          <div className="flex gap-2 flex-wrap mb-4">
            {task.tags.map(t => (
              <span key={t} className="text-xs px-3 py-1 rounded-full bg-slate-50 border border-slate-100 text-slate-500 font-medium">#{t}</span>
            ))}
          </div>

          <div className="flex items-center gap-3 bg-slate-50 rounded-2xl px-4 py-3 mb-5 border border-slate-100">
            <img src={task.poster.avatar} className="w-10 h-10 rounded-full object-cover" />
            <div className="flex-1">
              <div className="text-slate-700 font-bold text-sm">{task.poster.name}</div>
              <div className="text-xs font-bold mt-0.5" style={{ color: CREDIT_COLOR[task.poster.credit] }}>信用评级 {task.poster.credit}</div>
            </div>
            <ChevronRight size={16} className="text-slate-300" />
          </div>

          {accepted ? (
            <div className="w-full py-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center gap-2">
              <CheckCircle size={18} className="text-emerald-500" />
              <span className="text-emerald-600 font-black text-sm">已接单，请尽快完成！</span>
            </div>
          ) : (
            <button onClick={handleAccept} disabled={accepting}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#4A90E2] to-[#6366F1] text-white font-black text-base active:scale-[0.98] transition-transform shadow-lg shadow-blue-500/25">
              🎣 接单 · 到手 ¥{task.reward} 元
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ====== Main ======
export function StarSeaMap() {
  const [activeIslandId, setActiveIslandId] = useState("all");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [remoteTasks, setRemoteTasks] = useState<Task[]>(TASKS);

  const activeIsland = MY_ISLANDS.find(i => i.id === activeIslandId)!;

  useEffect(() => {
    const load = async () => {
      try {
        const list = await apiRecommendations(activeIslandId === "all" ? "all" : activeIslandId);
        if (!list.length) {
          return;
        }
        const mapped: Task[] = list.map((item) => ({
          id: item.id,
          title: item.title,
          desc: item.desc,
          islandId: item.islandId,
          reward: item.reward,
          deadline: item.deadline,
          location: item.location,
          poster: {
            name: item.poster.name,
            avatar: "https://images.unsplash.com/photo-1631085274261-0ace0296eaa0?w=100",
            credit: (["S", "A", "B"].includes(item.poster.credit) ? item.poster.credit : "A") as "S" | "A" | "B",
          },
          urgency: "normal",
          tags: item.tags,
          aiScore: item.aiScore,
          aiReason: item.aiReason,
          aiSection: item.aiSection,
        }));
        setRemoteTasks(mapped);
      } catch (e) {
        console.error(e);
      }
    };
    void load();
  }, [activeIslandId]);

  const filtered = activeIslandId === "all"
    ? remoteTasks
    : remoteTasks.filter(t => t.islandId === activeIslandId);

  const sections = AI_SECTIONS.map(section => ({
    section,
    tasks: filtered.filter(t => t.aiSection === section),
  })).filter(s => s.tasks.length > 0);

  return (
    <div className="h-full w-full flex flex-col overflow-hidden" style={{ background: "#F2F2F7" }}>

      {/* Header */}
      <div className="px-4 pt-14 pb-3 shrink-0"
        style={{ background: "rgba(242,242,247,0.92)", backdropFilter: "blur(20px)", borderBottom: "0.5px solid rgba(60,60,67,0.16)" }}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <h1 className="text-[24px] font-bold tracking-tight" style={{ color: "#1C1C1E" }}>赶海</h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Wand2 size={11} style={{ color: "#AF52DE" }} />
              <p className="text-[12px] font-medium" style={{ color: "#AF52DE" }}>AI 为你匹配岛内任务</p>
              <span className="flex gap-0.5">
                {[0, 1, 2].map(i => (
                  <motion.span key={i} className="w-1 h-1 rounded-full"
                    style={{ background: "#AF52DE" }}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.25 }} />
                ))}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1 text-[11px]" style={{ color: "#636366" }}>
              <TrendingUp size={10} style={{ color: "#34C759" }} />
              今日 <span className="font-semibold" style={{ color: "#34C759" }}>{filtered.length}</span> 个匹配
            </div>
            <div className="flex items-center gap-1 text-[11px]" style={{ color: "#636366" }}>
              <Users size={10} style={{ color: "#007AFF" }} />
              已加入 <span className="font-semibold" style={{ color: "#007AFF" }}>{MY_ISLANDS.length - 1}</span> 个岛
            </div>
          </div>
        </div>

        {/* Island tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {MY_ISLANDS.map(island => {
            const isActive = activeIslandId === island.id;
            return (
              <button
                key={island.id}
                onClick={() => setActiveIslandId(island.id)}
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[12px] font-medium transition-all active:scale-95"
                style={isActive
                  ? { background: island.accent, color: "#FFFFFF", boxShadow: `0 2px 8px ${island.accent}40` }
                  : { background: "rgba(120,120,128,0.12)", color: "#636366" }
                }
              >
                <span>{island.emoji}</span>
                {island.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-28">

        {/* AI Banner */}
        <div className="mx-4 mt-4 mb-1 rounded-2xl p-4 flex items-center gap-3 shadow-md"
          style={{ background: `linear-gradient(135deg, ${activeIsland.accent}dd, ${activeIsland.accent}99)` }}>
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 text-xl">
            {activeIsland.emoji}
          </div>
          <div className="flex-1">
            <div className="text-white font-black text-sm">
              {activeIslandId === "all" ? "全岛任务 · AI 综合推荐" : `${activeIsland.label} · 岛内任务`}
            </div>
            <p className="text-white/80 text-[11px] mt-0.5 leading-relaxed">
              {activeIslandId === "all"
                ? `综合你加入的 ${MY_ISLANDS.length - 1} 个岛，AI 精选出 ${filtered.length} 个最适合的任务`
                : `基于你在 ${activeIsland.label} 的身份与标签，AI 精选 ${filtered.length} 个匹配任务`}
            </p>
          </div>
        </div>

        {/* Task sections */}
        {sections.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-slate-400">
            <span className="text-5xl mb-4">🎣</span>
            <p className="text-sm font-medium">这个岛暂时没有任务</p>
            <p className="text-xs mt-1 text-slate-300">换个岛看看，或等 AI 刷新推荐</p>
          </div>
        ) : (
          sections.map(({ section, tasks }) => (
            <div key={section} className="mt-5">
              <div className="flex items-center gap-2 px-4 mb-2.5">
                <div className={`flex items-center gap-1.5 ${
                  section === "强烈推荐" ? "text-violet-600" :
                  section === "附近急单" ? "text-red-500" :
                  section === "技能匹配" ? "text-blue-500" : "text-slate-500"
                }`}>
                  {section === "强烈推荐" && <Wand2 size={13} />}
                  {section === "附近急单" && <Zap size={13} />}
                  {section === "技能匹配" && <Wrench size={13} />}
                  {section === "附近任务" && <MapPin size={13} />}
                  <span className="font-black text-sm">{section}</span>
                </div>
                <span className="text-xs text-slate-300 font-medium ml-auto">{tasks.length} 个</span>
              </div>
              <div className="px-4 space-y-3">
                {tasks.map(task => (
                  <TaskCard key={task.id} task={task} onTap={() => setSelectedTask(task)} />
                ))}
              </div>
            </div>
          ))
        )}

        <div className="h-6" />
      </div>

      <AnimatePresence>
        {selectedTask && (
          <TaskDetail key="detail" task={selectedTask} onClose={() => setSelectedTask(null)} />
        )}
      </AnimatePresence>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
