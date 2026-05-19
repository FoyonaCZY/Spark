import { useEffect, useState } from "react";
import { useOutletContext } from "react-router";
import {
  Heart, MessageCircle, Sparkles, X, Send,
  UserPlus, ShieldCheck, ChevronDown, Lock, Crown,
  Users, MoreHorizontal, Share2, Plus, Wand2,
  CheckCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { apiJoinZone, apiZones } from "../lib/api";

// ====== Zone data ======
type Zone = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  entryThreshold: number;
  memberCount: number;
  postCount: number;
  accent: string;
  bg: string;
  isOfficial?: boolean;
  owner?: string;
  category: "open" | "official" | "user";
  joined?: boolean;
  tags?: string[];
};

const ZONES_INIT: Zone[] = [
  {
    id: "open", name: "公海", emoji: "🌊", category: "open",
    description: "所有人均可发帖，星海的共同广场",
    entryThreshold: 0, memberCount: 28400, postCount: 158000,
    accent: "#22D3EE", bg: "from-cyan-600/30 to-sky-700/20", joined: true,
    tags: ["综合", "公开"],
  },
  {
    id: "life", name: "生活岛", emoji: "🏡", category: "official", isOfficial: true,
    description: "记录日常，分享生活的小确幸",
    entryThreshold: 0, memberCount: 24800, postCount: 89000,
    accent: "#4ADE80", bg: "from-green-600/30 to-emerald-700/20", joined: false,
    tags: ["生活", "日常", "分享"],
  },
  {
    id: "study", name: "学习岛", emoji: "📚", category: "official", isOfficial: true,
    description: "知识就是力量，共同进步",
    entryThreshold: 0, memberCount: 18200, postCount: 62000,
    accent: "#A78BFA", bg: "from-violet-600/30 to-purple-700/20", joined: false,
    tags: ["学习", "知识", "成长"],
  },
  {
    id: "sport", name: "运动岛", emoji: "⚡", category: "official", isOfficial: true,
    description: "每天一点进步，活力满满",
    entryThreshold: 0, memberCount: 12400, postCount: 44000,
    accent: "#34D399", bg: "from-teal-600/30 to-green-700/20", joined: false,
    tags: ["运动", "健身", "打卡"],
  },
  {
    id: "food", name: "美食岛", emoji: "🍜", category: "official", isOfficial: true,
    description: "唯爱与美食不可辜负",
    entryThreshold: 0, memberCount: 15600, postCount: 58000,
    accent: "#FCD34D", bg: "from-yellow-600/30 to-amber-700/20", joined: false,
    tags: ["美食", "探店", "生活"],
  },
  {
    id: "fun", name: "娱乐岛", emoji: "🎪", category: "official", isOfficial: true,
    description: "快乐星球，欢迎来玩",
    entryThreshold: 0, memberCount: 9800, postCount: 36000,
    accent: "#F472B6", bg: "from-pink-600/30 to-rose-700/20", joined: false,
    tags: ["娱乐", "搞笑", "休闲"],
  },
  {
    id: "mbti", name: "MBTI岛", emoji: "🧠", category: "user",
    description: "你是INFP还是ENTJ？",
    entryThreshold: 100, memberCount: 3420, postCount: 12000,
    accent: "#818CF8", bg: "from-indigo-600/30 to-blue-700/20",
    owner: "人格研究所", joined: true,
    tags: ["MBTI", "心理", "社交"],
  },
  {
    id: "anime", name: "二次元岛", emoji: "⛩️", category: "user",
    description: "三次元太无聊了",
    entryThreshold: 200, memberCount: 5600, postCount: 22000,
    accent: "#F87171", bg: "from-red-600/30 to-rose-700/20",
    owner: "御宅之王", joined: false,
    tags: ["二次元", "动漫", "游戏"],
  },
  {
    id: "cat", name: "猫咪岛", emoji: "🐱", category: "user",
    description: "喵喵喵~铲屎官的乐土",
    entryThreshold: 0, memberCount: 7200, postCount: 28000,
    accent: "#FB923C", bg: "from-orange-600/30 to-amber-700/20",
    owner: "铲屎官联盟", joined: true,
    tags: ["宠物", "猫咪", "铲屎官"],
  },
  {
    id: "photo", name: "摄影岛", emoji: "📸", category: "user",
    description: "用镜头捕捉美好瞬间",
    entryThreshold: 50, memberCount: 2180, postCount: 7800,
    accent: "#38BDF8", bg: "from-sky-600/30 to-blue-700/20",
    owner: "光影猎人", joined: true,
    tags: ["摄影", "后期", "艺术"],
  },
];

// ====== Feed Posts ======
type FeedPost = {
  id: number;
  zoneId: string;
  type: "task_done" | "post" | "milestone";
  users: { name: string; avatar: string }[];
  time: string;
  title: string;
  content: string;
  image?: string;
  halos: string[];
  likes: number;
  comments: number;
};

const FEED_POSTS: FeedPost[] = [
  {
    id: 1, zoneId: "open", type: "task_done",
    users: [
      { name: "林晓晓", avatar: "https://images.unsplash.com/photo-1631085274261-0ace0296eaa0?w=100" },
      { name: "阿杰", avatar: "https://images.unsplash.com/photo-1763735134699-c434ff6b8076?w=100" },
    ],
    time: "刚刚", title: "代排队买咖啡",
    content: "耗时 15 分钟完成，顺利拿到了茶颜悦色！",
    halos: ["✨ 代购光环 Lv3", "🛡 信用评级S"],
    likes: 12, comments: 4,
  },
  {
    id: 2, zoneId: "open", type: "task_done",
    users: [
      { name: "修电脑小王", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100" },
      { name: "海岛小透明", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100" },
    ],
    time: "2小时前", title: "紧急修电脑",
    image: "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400",
    content: "系统重装成功，拯救了毕业论文！感谢小王！",
    halos: ["💻 极客光环 Lv5", "🛡 信用评级A"],
    likes: 89, comments: 12,
  },
  {
    id: 3, zoneId: "life", type: "post",
    users: [{ name: "慢生活家", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100" }],
    time: "3小时前", title: "周末爬山，云海绝了",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400",
    content: "连续下雨后的第一个晴天，山顶的云海让人窒息 ☁️",
    halos: ["🌿 生活家光环"],
    likes: 156, comments: 23,
  },
  {
    id: 4, zoneId: "food", type: "post",
    users: [{ name: "美食侦探", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100" }],
    time: "5小时前", title: "探店！人均60的隐藏粤菜馆",
    image: "https://images.unsplash.com/photo-1476224203421-9ac39bcb3df1?w=400",
    content: "藏在小巷里，不知道的根本找不到，地址在评论区🍽️",
    halos: ["🍴 美食家光环 Lv4"],
    likes: 567, comments: 123,
  },
  {
    id: 5, zoneId: "cat", type: "post",
    users: [{ name: "猫奴007", avatar: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=100" }],
    time: "1小时前", title: "我家橘猫的迷惑行为",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400",
    content: "突然抱住我的脚一动不动盯着我看，有大神知道为啥吗😰",
    halos: ["🐾 铲屎官光环"],
    likes: 456, comments: 89,
  },
  {
    id: 6, zoneId: "study", type: "post",
    users: [{ name: "学霸小天", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100" }],
    time: "30分钟前", title: "分享一个背单词神器",
    content: "每天30分钟，坚持一个月真的有效！附上我的雅思备考计划表📚",
    halos: ["📖 学霸光环 Lv6"],
    likes: 234, comments: 45,
  },
  {
    id: 7, zoneId: "mbti", type: "post",
    users: [{ name: "INFP星人", avatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=100" }],
    time: "2小时前", title: "INFP的日常",
    content: "计划了100件事，结果一件也没做，但是感觉自己超充实😂 有同款吗？",
    halos: ["🌟 INFP光环"],
    likes: 892, comments: 234,
  },
  {
    id: 8, zoneId: "open", type: "task_done",
    users: [
      { name: "李阿姨", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100" },
      { name: "小赵", avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100" },
    ],
    time: "5小时前", title: "帮忙遛狗",
    content: "金毛很乖，在南门小公园溜了40分钟，发视频了！",
    halos: ["🐶 动物之友光环", "🛡 信用评级B"],
    likes: 45, comments: 8,
  },
];

// ====== Emoji picker options ======
const EMOJI_OPTIONS = ["🏝️","🌋","🌊","🐱","🧠","📸","🎮","🎵","🍜","📚","⚡","🌿","🎨","🚀","💡","🦋","🌙","🔥","💎","🌸","🐉","🦁","🎭","🎪","🏔️"];
const ACCENT_OPTIONS = [
  { color: "#22D3EE", label: "青海" },
  { color: "#4ADE80", label: "绿洲" },
  { color: "#A78BFA", label: "星云" },
  { color: "#F472B6", label: "珊瑚" },
  { color: "#FB923C", label: "落日" },
  { color: "#38BDF8", label: "浅蓝" },
  { color: "#818CF8", label: "薰衣" },
  { color: "#F87171", label: "绯红" },
  { color: "#34D399", label: "翡翠" },
  { color: "#FBBF24", label: "沙金" },
];

// ====== 岛屿标签预设（分组） ======
const ISLAND_TAG_GROUPS = [
  {
    group: "📋 主题",
    tags: ["生活", "学习", "娱乐", "运动", "美食", "旅行", "摄影", "音乐", "艺术", "游戏"],
  },
  {
    group: "🤝 氛围",
    tags: ["互助", "闲聊", "分享", "打卡", "创作", "探索", "社交", "求职"],
  },
  {
    group: "👥 圈子",
    tags: ["同城", "校园", "职场", "兴趣", "宠物", "二次元", "科技", "MBTI"],
  },
];
const MAX_TAGS = 3;

// ====== Create Island Sheet ======
function CreateIslandSheet({
  onClose, onCreated, stars, onDeduct
}: {
  onClose: () => void;
  onCreated: (zone: Zone) => void;
  stars: number;
  onDeduct: (n: number) => void;
}) {
  const [step, setStep] = useState<"form" | "confirm" | "done">("form");
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [emoji, setEmoji] = useState("🏝️");
  const [accentIdx, setAccentIdx] = useState(0);
  const [threshold, setThreshold] = useState(0);
  const [isPublic, setIsPublic] = useState(true);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const accent = ACCENT_OPTIONS[accentIdx].color;
  const CREATION_COST = 20;
  const canAfford = stars >= CREATION_COST;

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : prev.length < MAX_TAGS ? [...prev, tag] : prev
    );
  };

  const handleConfirm = () => {
    if (!canAfford) { toast.error("星砂不足，无法造岛 😢"); return; }
    onDeduct(CREATION_COST);
    const newZone: Zone = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      emoji,
      description: desc.trim() || "这个岛没有简介",
      entryThreshold: threshold,
      memberCount: 1,
      postCount: 0,
      accent,
      bg: "from-slate-600/30 to-slate-700/20",
      category: "user",
      owner: "我",
      joined: true,
      tags: selectedTags.length > 0 ? selectedTags : ["自定义"],
    };
    onCreated(newZone);
    setStep("done");
  };

  return (
    <motion.div className="fixed inset-0 z-[90]">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
      />
      <motion.div
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 220 }}
        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[28px] shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        {/* Handle */}
        <div className="sticky top-0 bg-white z-10 pt-3 pb-2 border-b border-slate-50">
          <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between px-5">
            <h3 className="font-black text-slate-800 text-base">
              {step === "done" ? "🎉 岛屿已建立！" : "造岛"}
            </h3>
            <button onClick={onClose}
              className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 active:scale-90 transition-transform">
              <X size={16} />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* ===== FORM ===== */}
          {step === "form" && (
            <motion.div key="form"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              className="px-5 py-4 space-y-5 pb-8"
            >
              {/* Preview Card */}
              <div className="rounded-2xl p-4 flex items-center gap-3 border border-slate-100"
                style={{ background: `linear-gradient(135deg, ${accent}22, ${accent}0a)` }}>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 shadow-sm"
                  style={{ background: `${accent}22` }}>
                  {emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-black text-slate-800 text-base truncate">
                    {name.trim() || <span className="text-slate-300 font-normal text-sm">岛屿名称</span>}
                  </div>
                  <p className="text-slate-400 text-xs mt-0.5 line-clamp-2 leading-relaxed">
                    {desc.trim() || <span className="text-slate-200">添加岛屿简介…</span>}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-[9px] font-black px-1.5 py-0.5 rounded text-white"
                      style={{ background: accent }}>
                      {isPublic ? "公开" : "准入"}
                    </span>
                    {threshold > 0 && (
                      <span className="flex items-center gap-0.5 text-[9px] font-bold text-amber-500">
                        <Lock size={8} />{threshold} 星砂准入
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Emoji */}
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 block">选择岛屿图标</label>
                <div className="flex flex-wrap gap-2">
                  {EMOJI_OPTIONS.map(e => (
                    <button key={e} onClick={() => setEmoji(e)}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all active:scale-90 ${
                        emoji === e ? "ring-2 shadow-md" : "bg-slate-50 border border-slate-100"
                      }`}
                      style={emoji === e ? { background: `${accent}22`, ringColor: accent } : {}}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent color */}
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 block">海域主色</label>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {ACCENT_OPTIONS.map((a, i) => (
                    <button key={a.color} onClick={() => setAccentIdx(i)}
                      className="flex-shrink-0 flex flex-col items-center gap-1 active:scale-90 transition-transform">
                      <div className="w-8 h-8 rounded-full border-2 border-white shadow-sm transition-transform"
                        style={{
                          background: a.color,
                          transform: accentIdx === i ? "scale(1.2)" : "scale(1)",
                          boxShadow: accentIdx === i ? `0 0 0 2px ${a.color}` : undefined,
                        }} />
                      <span className="text-[9px] text-slate-400 font-medium">{a.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 block">岛屿名称</label>
                <input
                  type="text"
                  maxLength={12}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="给你的岛起个名字（最多12字）"
                  className="w-full h-11 bg-slate-50 border border-slate-100 rounded-xl px-4 text-sm text-slate-800 outline-none placeholder:text-slate-300 focus:border-slate-300 transition-colors"
                />
                <div className="text-right text-[10px] text-slate-300 mt-1">{name.length}/12</div>
              </div>

              {/* Desc */}
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 block">岛屿简介</label>
                <textarea
                  maxLength={60}
                  value={desc}
                  onChange={e => setDesc(e.target.value)}
                  placeholder="一句话描述这个岛的氛围和主题…"
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-300 focus:border-slate-300 transition-colors resize-none"
                />
                <div className="text-right text-[10px] text-slate-300 mt-1">{desc.length}/60</div>
              </div>

              {/* Entry threshold */}
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Lock size={10} className="text-amber-400" />
                  星砂准入门槛
                </label>
                <div className="flex gap-2">
                  {[0, 50, 100, 200, 500].map(v => (
                    <button key={v} onClick={() => setThreshold(v)}
                      className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all active:scale-95 ${
                        threshold === v
                          ? "bg-amber-400 border-amber-400 text-white shadow-sm"
                          : "bg-white border-slate-100 text-slate-500"
                      }`}>
                      {v === 0 ? "免费" : `${v}✨`}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                  {threshold === 0
                    ? "所有人可自由加入你的岛"
                    : `加入者需质押 ${threshold} 粒星砂，退出时返还，可过滤低质量用户`}
                </p>
              </div>

              {/* Tags */}
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2 block">岛屿标签</label>
                <div className="flex flex-wrap gap-2">
                  {ISLAND_TAG_GROUPS.map(group => (
                    <div key={group.group} className="w-full">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{group.group}</p>
                      <div className="flex flex-wrap gap-2">
                        {group.tags.map(tag => (
                          <button key={tag} onClick={() => toggleTag(tag)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              selectedTags.includes(tag) ? "bg-amber-50 text-amber-500 border border-amber-100" : "bg-slate-50 text-slate-500"
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cost reminder */}
              <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3">
                <Sparkles size={16} color="#FFD700" />
                <div className="flex-1">
                  <div className="text-sm font-black text-amber-700">造岛消耗 {CREATION_COST} 星砂</div>
                  <div className="text-[10px] text-amber-500 mt-0.5">你当前有 {stars} 粒星砂</div>
                </div>
                {!canAfford && (
                  <span className="text-[10px] font-black text-red-400 bg-red-50 border border-red-100 px-2 py-0.5 rounded-lg">不足</span>
                )}
              </div>

              <button
                disabled={!name.trim() || !canAfford}
                onClick={() => setStep("confirm")}
                className="w-full py-4 rounded-2xl font-black text-base transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-lg"
                style={{ background: canAfford && name.trim() ? `linear-gradient(135deg, ${accent}, ${accent}cc)` : undefined, backgroundColor: !canAfford || !name.trim() ? "#94a3b8" : undefined }}
              >
                下一步，预览确认
              </button>
            </motion.div>
          )}

          {/* ===== CONFIRM ===== */}
          {step === "confirm" && (
            <motion.div key="confirm"
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
              className="px-5 py-5 pb-10"
            >
              {/* Big preview */}
              <div className="rounded-3xl p-6 mb-5 flex flex-col items-center text-center"
                style={{ background: `linear-gradient(135deg, ${accent}33, ${accent}11)` }}>
                <div className="w-20 h-20 rounded-3xl flex items-center justify-center text-5xl mb-3 shadow-md"
                  style={{ background: `${accent}22` }}>
                  {emoji}
                </div>
                <h2 className="font-black text-slate-800 text-xl mb-1">{name}</h2>
                <p className="text-slate-500 text-sm leading-relaxed mb-3">{desc || "这个岛没有简介"}</p>
                <div className="flex items-center gap-2 flex-wrap justify-center">
                  <span className="text-[10px] font-black px-2.5 py-1 rounded-full text-white" style={{ background: accent }}>
                    {isPublic ? "🌊 公开岛屿" : "🔒 准入岛屿"}
                  </span>
                  {threshold > 0 && (
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 border border-amber-100">
                      ✨ {threshold} 星砂准入
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-3 mb-5">
                {[
                  { label: "岛屿名称", value: name },
                  { label: "简介", value: desc || "无" },
                  { label: "准入门槛", value: threshold === 0 ? "免费开放" : `${threshold} 星砂质押` },
                  { label: "造岛费用", value: `${CREATION_COST} 星砂` },
                  { label: "扣除后余额", value: `${stars - CREATION_COST} 星砂` },
                ].map(row => (
                  <div key={row.label} className="flex justify-between text-sm border-b border-slate-50 pb-2">
                    <span className="text-slate-400 font-medium">{row.label}</span>
                    <span className="text-slate-700 font-bold">{row.value}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep("form")}
                  className="flex-1 py-3.5 bg-slate-100 text-slate-600 font-bold rounded-2xl active:scale-95 transition-transform text-sm">
                  返回修改
                </button>
                <button onClick={handleConfirm}
                  className="flex-[2] py-3.5 text-white font-black rounded-2xl active:scale-95 transition-transform shadow-lg text-sm flex items-center justify-center gap-2"
                  style={{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)` }}>
                  <Sparkles size={14} />
                  确认造岛，消耗 {CREATION_COST} 星砂
                </button>
              </div>
            </motion.div>
          )}

          {/* ===== DONE ===== */}
          {step === "done" && (
            <motion.div key="done"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="px-5 py-10 pb-14 flex flex-col items-center text-center"
            >
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.1 }}
                className="w-24 h-24 rounded-3xl flex items-center justify-center text-5xl mb-4 shadow-xl"
                style={{ background: `linear-gradient(135deg, ${accent}44, ${accent}22)` }}>
                {emoji}
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <h2 className="font-black text-slate-800 text-2xl mb-1">🎉 {name}</h2>
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">你的岛屿已建立！<br />快去邀请岛友，发布第一条动态吧</p>
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3 mb-6">
                  <Wand2 size={14} className="text-violet-500" />
                  <span className="text-xs text-violet-600 font-medium">AI 已为你的岛生成专属推荐权重，任务匹配将自动开启</span>
                </div>
                <button onClick={onClose}
                  className="w-full py-4 rounded-2xl font-black text-white text-base active:scale-[0.98] transition-transform shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)` }}>
                  进入我的岛 🏝️
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// ====== Feed Card ======
function FeedCard({
  post, onTip, onLike, liked,
  onSelectUser, zoneName, zoneAccent,
}: {
  post: FeedPost;
  onTip: (e: React.MouseEvent) => void;
  onLike: () => void;
  liked: boolean;
  onSelectUser: (u: { name: string; avatar: string; id: number }) => void;
  zoneName: string;
  zoneAccent: string;
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  return (
    <div className="bg-white rounded-[20px] shadow-sm border border-slate-100 overflow-hidden">
      {/* Zone tag */}
      <div className="px-4 pt-3 pb-0 flex items-center gap-1.5">
        <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
          style={{ background: `${zoneAccent}18`, color: zoneAccent }}>
          {zoneName}
        </span>
        {post.type === "task_done" && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
            ✅ 任务完成
          </span>
        )}
      </div>

      <div className="p-4 pt-2">
        {/* Users */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex -space-x-2.5">
            {post.users.map((u, i) => (
              <button key={i} onClick={() => onSelectUser({ name: u.name, avatar: u.avatar, id: post.id * 10 + i })}
                className={`relative active:scale-90 transition-transform ${i > 0 ? "" : "z-10"}`}>
                <img src={u.avatar} className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-sm" />
              </button>
            ))}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-slate-800 text-[11px] truncate">
              {post.users.map((u, i) => (
                <span key={i}>
                  {i > 0 && <span className="text-slate-400 mx-1">&</span>}
                  <button onClick={() => onSelectUser({ name: u.name, avatar: u.avatar, id: post.id * 10 + i })}
                    className="hover:underline active:opacity-70">{u.name}</button>
                </span>
              ))}
            </div>
            <div className="text-[10px] text-slate-400 font-medium">{post.time}</div>
          </div>
          <button className="text-slate-300 hover:text-slate-400 transition-colors">
            <MoreHorizontal size={15} />
          </button>
        </div>

        <h3 className="font-bold text-slate-800 text-[13px] mb-1 leading-snug">【{post.title}】</h3>
        <p className="text-slate-500 text-[11px] leading-relaxed mb-3">{post.content}</p>

        {post.image && (
          <img src={post.image} className="w-full rounded-xl mb-3 object-cover max-h-48" />
        )}

        <div className="flex flex-wrap gap-1 mb-3">
          {post.halos.map(h => (
            <span key={h} className="px-2 py-0.5 bg-blue-50 text-blue-500 text-[10px] font-bold rounded-lg border border-blue-100">
              +{h}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-slate-50">
          <div className="flex items-center gap-4">
            <button onClick={onLike} className="flex items-center gap-1.5 transition-colors group">
              <Heart size={15} className={liked ? "text-rose-500 fill-rose-500" : "text-slate-300 group-hover:text-rose-400"} />
              <span className={`text-[11px] font-medium ${liked ? "text-rose-500" : "text-slate-400"}`}>
                {post.likes + (liked ? 1 : 0)}
              </span>
            </button>
            <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-1.5 text-slate-400">
              <MessageCircle size={15} />
              <span className="text-[11px] font-medium">{post.comments}</span>
            </button>
            <button className="text-slate-300">
              <Share2 size={15} />
            </button>
          </div>
          <button onClick={onTip}
            className="flex items-center gap-1 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-1.5 rounded-full text-amber-500 active:scale-95 transition-transform border border-amber-100/60">
            <Sparkles size={11} color="#FFD700" />
            <span className="text-[10px] font-bold">打赏 1</span>
          </button>
        </div>

        <AnimatePresence>
          {showComments && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-3 mt-2 border-t border-slate-50">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    placeholder="说点什么..."
                    className="flex-1 h-9 bg-slate-50 border border-slate-100 rounded-full px-4 text-xs outline-none text-slate-700 placeholder:text-slate-300"
                  />
                  <button
                    disabled={!commentText.trim()}
                    onClick={() => { toast("评论已发出 🌊"); setCommentText(""); setShowComments(false); }}
                    className="w-9 h-9 bg-amber-400 rounded-full flex items-center justify-center text-white active:scale-90 disabled:opacity-40 disabled:bg-slate-200 transition-transform">
                    <Send size={14} className="ml-0.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ====== Zone Row ======
function ZoneRow({ zone, isActive, isJoined, onClick, onJoin }: {
  zone: Zone; isActive: boolean; isJoined: boolean;
  onClick: () => void; onJoin?: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-2xl border transition-all active:scale-[0.98] ${
        isActive ? "border-slate-300 bg-slate-50" : "bg-white border-slate-100 hover:border-slate-200"
      }`}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ background: `${zone.accent}18` }}>
        {zone.emoji}
      </div>
      <div className="flex-1 text-left min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-slate-800 font-bold text-sm">{zone.name}</span>
          {zone.isOfficial && (
            <span className="text-[9px] font-black px-1 py-0.5 rounded bg-blue-50 text-blue-500 border border-blue-100">官方</span>
          )}
          {zone.entryThreshold > 0 && (
            <span className="flex items-center gap-0.5 text-[9px] font-bold px-1 py-0.5 rounded bg-amber-50 text-amber-500 border border-amber-100">
              <Lock size={7} />{zone.entryThreshold}星砂
            </span>
          )}
        </div>
        <div className="text-slate-400 text-[10px] mt-0.5 mb-1">
          {zone.memberCount.toLocaleString()} 人
          {zone.owner && ` · ${zone.owner}`}
        </div>
        {zone.tags && zone.tags.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap">
            {zone.tags.map(tag => (
              <span key={tag}
                className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                style={{ background: `${zone.accent}18`, color: zone.accent }}>
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {isJoined && !isActive && (
          <span className="text-[9px] font-black text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-100">已加入</span>
        )}
        {isActive && <div className="w-2 h-2 rounded-full bg-slate-600 flex-shrink-0" />}
        {!isJoined && onJoin && (
          <button
            onClick={onJoin}
            className="text-[9px] font-black px-2 py-0.5 rounded-full border text-white active:scale-90 transition-transform flex-shrink-0"
            style={{ background: zone.accent, borderColor: zone.accent }}
          >
            加入
          </button>
        )}
      </div>
    </button>
  );
}

// ====== Main ======
export function Surfing() {
  const { deductStars, stars } = useOutletContext<any>();

  const [zones, setZones] = useState<Zone[]>(ZONES_INIT);
  const [currentZoneId, setCurrentZoneId] = useState("open");
  const [showZoneSelector, setShowZoneSelector] = useState(false);
  const [showCreateIsland, setShowCreateIsland] = useState(false);
  const [likedItems, setLikedItems] = useState<Set<number>>(new Set());
  const [particles, setParticles] = useState<{ id: number; x: number; y: number }[]>([]);
  const [selectedUser, setSelectedUser] = useState<{ name: string; avatar: string; id: number } | null>(null);

  const currentZone = zones.find(z => z.id === currentZoneId)!;
  useEffect(() => {
    const load = async () => {
      try {
        const list = await apiZones();
        if (!list.length) {
          return;
        }
        setZones((prev) =>
          prev.map((zone) => {
            const remote = list.find((x) => x.code === zone.id);
            if (!remote) return zone;
            return {
              ...zone,
              name: remote.name,
              joined: remote.joined,
              entryThreshold: remote.pledgeAmount,
            };
          }),
        );
      } catch (e) {
        console.error(e);
      }
    };
    void load();
  }, []);

  const displayedPosts = currentZoneId === "open"
    ? FEED_POSTS
    : FEED_POSTS.filter(p => p.zoneId === currentZoneId || p.zoneId === "open");

  const handleLike = (id: number) => {
    if (navigator.vibrate) navigator.vibrate(10);
    setLikedItems(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  const handleTip = (e: React.MouseEvent) => {
    deductStars(1);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const p = { id: Date.now(), x: rect.left + rect.width / 2, y: rect.top };
    setParticles(prev => [...prev, p]);
    if (navigator.vibrate) navigator.vibrate(10);
    setTimeout(() => setParticles(prev => prev.filter(x => x.id !== p.id)), 1000);
  };

  const handleJoin = (zoneId: string) => {
    void apiJoinZone(zoneId).catch(console.error);
    setZones(prev => prev.map(z => z.id === zoneId ? { ...z, joined: true, memberCount: z.memberCount + 1 } : z));
    toast.success("已加入岛屿！赶海任务将自动同步 🎣");
  };

  const handleCreated = (newZone: Zone) => {
    setZones(prev => [...prev, newZone]);
    setTimeout(() => {
      setCurrentZoneId(newZone.id);
      setShowCreateIsland(false);
      setShowZoneSelector(false);
    }, 1800);
  };

  return (
    <div className="min-h-full pb-28 relative" style={{ background: "#F2F2F7" }}>

      {/* ===== Top Bar ===== */}
      <div className="sticky top-0 z-20 mt-12"
        style={{ background: "rgba(242,242,247,0.92)", backdropFilter: "blur(20px) saturate(180%)", borderBottom: "0.5px solid rgba(60,60,67,0.16)" }}>
        <div className="flex items-center gap-3 px-4 py-3">
          {/* Zone selector button */}
          <button
            onClick={() => setShowZoneSelector(true)}
            className="flex items-center gap-2.5 flex-1 min-w-0"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
              style={{ background: `${currentZone.accent}22` }}>
              {currentZone.emoji}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-800 font-black text-sm">{currentZone.name}</span>
                {currentZone.isOfficial && (
                  <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-blue-50 text-blue-500 border border-blue-100">官方</span>
                )}
                {currentZone.entryThreshold > 0 && (
                  <span className="flex items-center gap-0.5 text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-50 text-amber-500 border border-amber-100">
                    <Lock size={7} />{currentZone.entryThreshold}
                  </span>
                )}
              </div>
              <p className="text-slate-400 text-[10px] font-medium truncate">{currentZone.description}</p>
            </div>
            <ChevronDown size={16} className="text-slate-400 flex-shrink-0" />
          </button>

          {/* Stats + 造岛按钮 */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="flex items-center gap-1 text-slate-400">
              <Users size={12} />
              <span className="text-xs font-bold text-slate-500">
                {currentZone.memberCount >= 10000
                  ? `${(currentZone.memberCount / 10000).toFixed(1)}w`
                  : currentZone.memberCount.toLocaleString()}
              </span>
            </div>
            <button
              onClick={() => setShowCreateIsland(true)}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white active:scale-90 transition-transform shadow-md"
              style={{ background: "linear-gradient(135deg, #4A90E2, #6366F1)" }}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ===== Zone Banner ===== */}
      <div className={`mx-4 mt-4 mb-4 rounded-2xl bg-gradient-to-r ${currentZone.bg} border border-white/50 p-4 flex items-center gap-3`}>
        <span className="text-3xl">{currentZone.emoji}</span>
        <div className="flex-1">
          <div className="font-black text-slate-800 text-sm">{currentZone.name}的动态</div>
          <div className="flex gap-3 mt-1 text-[11px] text-slate-500">
            <span>{currentZone.memberCount.toLocaleString()} 成员</span>
            <span>·</span>
            <span>{currentZone.postCount.toLocaleString()} 帖子</span>
            {currentZone.owner && (
              <>
                <span>·</span>
                <span className="flex items-center gap-0.5">
                  <Crown size={10} className="text-amber-400" />
                  {currentZone.owner}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ===== Feed ===== */}
      <div className="px-4 space-y-3">
        {displayedPosts.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-slate-400">
            <span className="text-5xl mb-3">🏝️</span>
            <p className="text-sm font-medium">这里还没有动态</p>
            <p className="text-xs mt-1 text-slate-300">发一条帖子，开启岛上的第一个故事</p>
          </div>
        ) : (
          displayedPosts.map(post => {
            const zone = zones.find(z => z.id === post.zoneId) || zones[0];
            return (
              <FeedCard
                key={post.id}
                post={post}
                onTip={handleTip}
                onLike={() => handleLike(post.id)}
                liked={likedItems.has(post.id)}
                onSelectUser={setSelectedUser}
                zoneName={`${zone.emoji} ${zone.name}`}
                zoneAccent={zone.accent}
              />
            );
          })
        )}
      </div>

      {/* ===== Tip Particles ===== */}
      {particles.map(p => (
        <motion.div
          key={p.id}
          initial={{ opacity: 1, scale: 0.5, x: p.x - 10, y: p.y }}
          animate={{ opacity: 0, scale: 1.5, x: p.x - 10, y: p.y - 90 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className="fixed z-[9999] pointer-events-none flex flex-col items-center"
        >
          <Sparkles size={22} color="#FFD700" className="drop-shadow-md" />
          <span className="text-amber-400 font-black text-xs drop-shadow-md">-1</span>
        </motion.div>
      ))}

      {/* ===== Zone Selector Sheet ===== */}
      <AnimatePresence>
        {showZoneSelector && (
          <motion.div key="zone-sel" className="fixed inset-0 z-[80]">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowZoneSelector(false)}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[28px] shadow-2xl"
              style={{ maxHeight: "86vh" }}
            >
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1.5 bg-slate-200 rounded-full" />
              <div className="flex items-center justify-between px-5 pt-7 pb-4 border-b border-slate-100">
                <h3 className="font-black text-slate-800 text-base">切换海域</h3>
                <div className="flex items-center gap-2">
                  {/* 造岛按钮 */}
                  <button
                    onClick={() => { setShowZoneSelector(false); setShowCreateIsland(true); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-xs font-black active:scale-90 transition-transform shadow-sm"
                    style={{ background: "linear-gradient(135deg, #4A90E2, #6366F1)" }}
                  >
                    <Plus size={13} />
                    造岛
                  </button>
                  <button onClick={() => setShowZoneSelector(false)}
                    className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 active:scale-90 transition-transform">
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto pb-8" style={{ maxHeight: "calc(86vh - 80px)" }}>
                {/* My islands */}
                {zones.filter(z => z.joined && z.id !== "open").length > 0 && (
                  <div className="px-4 pt-4 pb-3">
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-wider mb-2">🏝️ 我的岛屿</p>
                    <div className="space-y-2">
                      <ZoneRow
                        zone={zones[0]}
                        isActive={currentZoneId === "open"}
                        isJoined={true}
                        onClick={() => { setCurrentZoneId("open"); setShowZoneSelector(false); }}
                      />
                      {zones.filter(z => z.joined && z.id !== "open").map(zone => (
                        <ZoneRow key={zone.id} zone={zone} isActive={currentZoneId === zone.id} isJoined={true}
                          onClick={() => { setCurrentZoneId(zone.id); setShowZoneSelector(false); }} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Official islands */}
                <div className="px-4 pb-3">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-wider mb-2">🚩 官方岛屿</p>
                  <div className="space-y-2">
                    {zones.filter(z => z.category === "official").map(zone => (
                      <ZoneRow key={zone.id} zone={zone} isActive={currentZoneId === zone.id} isJoined={!!zone.joined}
                        onClick={() => { setCurrentZoneId(zone.id); setShowZoneSelector(false); }}
                        onJoin={!zone.joined ? (e) => { e.stopPropagation(); handleJoin(zone.id); } : undefined}
                      />
                    ))}
                  </div>
                </div>

                {/* User islands */}
                <div className="px-4 pb-4">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-wider mb-2">🌊 社区岛屿</p>
                  <div className="space-y-2">
                    {zones.filter(z => z.category === "user").map(zone => (
                      <ZoneRow key={zone.id} zone={zone} isActive={currentZoneId === zone.id} isJoined={!!zone.joined}
                        onClick={() => { setCurrentZoneId(zone.id); setShowZoneSelector(false); }}
                        onJoin={!zone.joined ? (e) => { e.stopPropagation(); handleJoin(zone.id); } : undefined}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== Create Island Sheet ===== */}
      <AnimatePresence>
        {showCreateIsland && (
          <CreateIslandSheet
            key="create-island"
            onClose={() => setShowCreateIsland(false)}
            onCreated={handleCreated}
            stars={stars ?? 150}
            onDeduct={deductStars}
          />
        )}
      </AnimatePresence>

      {/* ===== User Profile Sheet ===== */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div key="user-sheet" className="fixed inset-0 z-[100]">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedUser(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[28px] px-6 pt-6 pb-safe flex flex-col items-center shadow-2xl"
            >
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 bg-slate-200 rounded-full" />
              <div className="relative mt-2">
                <img src={selectedUser.avatar} className="w-20 h-20 rounded-[20px] object-cover shadow-lg border-[3px] border-white" />
                <div className="absolute -bottom-1 -right-1 bg-emerald-400 w-4 h-4 rounded-full border-2 border-white" />
              </div>
              <h3 className="text-xl font-black text-slate-800 mt-4">{selectedUser.name}</h3>
              <div className="flex flex-wrap justify-center gap-2 mt-2 mb-6">
                <span className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border border-emerald-100">
                  <ShieldCheck size={11} /> 信用评级 S
                </span>
                <span className="bg-blue-50 text-blue-500 px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border border-blue-100">
                  <Sparkles size={11} /> 专业光环 Lv{1 + (selectedUser.id % 5)}
                </span>
              </div>
              <div className="w-full bg-slate-50 rounded-[18px] p-4 grid grid-cols-3 gap-4 text-center mb-5">
                <div>
                  <div className="text-xl font-black text-slate-800">{10 + (selectedUser.id % 50)}</div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">达成契约</div>
                </div>
                <div className="border-x border-slate-200">
                  <div className="text-xl font-black text-slate-800">100%</div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">按时交付</div>
                </div>
                <div>
                  <div className="text-xl font-black text-slate-800">0</div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">违约次数</div>
                </div>
              </div>
              <div className="flex gap-3 w-full mb-8">
                <button onClick={() => setSelectedUser(null)}
                  className="flex-1 py-3.5 bg-slate-100 text-slate-600 font-bold rounded-2xl active:scale-95 transition-transform text-sm">
                  返回
                </button>
                <button onClick={() => { setSelectedUser(null); toast("已发送好友申请 🤝"); }}
                  className="flex-[2] py-3.5 bg-blue-500 text-white font-bold rounded-2xl active:scale-95 transition-transform shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 text-sm">
                  <UserPlus size={16} /> 加为岛友
                </button>
              </div>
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