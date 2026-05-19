import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { motion, AnimatePresence, useAnimation } from "motion/react";
import { ChevronDown, Send, CheckCircle2, Navigation, Sparkles, Fingerprint, ChevronLeft, ShieldCheck, MapPin, UserPlus, Search, User, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { apiConfirmContract, apiConversations, apiCreateDraft, apiMessages, apiNegotiate, apiSendMessage } from "../lib/api";

type Message = {
  id: string;
  sender: "user" | "other" | "agent";
  text: string;
  isContract?: boolean;
  isContractSigned?: boolean;
  isAiHosted?: boolean;
  contractId?: string;
  taskId?: string;
};

export function PinkySwear() {
  const location = useLocation();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<"list" | "chat">("list");
  const [activeListTab, setActiveListTab] = useState<"messages" | "friends">("messages");
  const [isFriend, setIsFriend] = useState(false);
  const [hasPendingRequest, setHasPendingRequest] = useState(true);
  const [hasAcceptedLiMing, setHasAcceptedLiMing] = useState(false);
  const [showRequestProfile, setShowRequestProfile] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", sender: "other", text: "你在T3是吗？我正好在附近，马上可以带过去。" },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [islandState, setIslandState] = useState<"idle" | "listening" | "expanded" | "confirmed">("idle");
  const [showContractModal, setShowContractModal] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [isAiHosted, setIsAiHosted] = useState(location.state?.autoAi || false);
  const [conversationId, setConversationId] = useState<string>("");
  const [activeContractId, setActiveContractId] = useState<string>("");
  const [activeTaskId, setActiveTaskId] = useState<string>("seed-task-1");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Long press logic
  const [pressProgress, setPressProgress] = useState(0);
  const pressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        if (location.state?.taskId) {
          setActiveTaskId(location.state.taskId);
        }
        const conversations = await apiConversations();
        if (!conversations.length) {
          return;
        }
        const first = conversations.find((item) => item.id === location.state?.conversationId) ?? conversations[0];
        setConversationId(first.id);
        const msgs = await apiMessages(first.id);
        if (msgs.length) {
          setMessages(
            msgs.map((m) => ({
              id: m.id,
              sender: m.senderType === "USER" ? "other" : "agent",
              text: m.content,
            })),
          );
        }
      } catch (e) {
        console.error(e);
      }
    };
    void load();
  }, []);

  const handleSummonAgent = () => {
    setIsAiHosted(!isAiHosted);
    if (!isAiHosted && navigator.vibrate) navigator.vibrate(10);
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const newMsg: Message = { 
      id: Date.now().toString(), 
      sender: "user", 
      text: inputValue,
      isAiHosted: isAiHosted 
    };
    
    setMessages((prev) => [...prev, newMsg]);
    setInputValue("");
    if (conversationId) {
      void apiSendMessage(conversationId, newMsg.text).catch(console.error);
    }

    if (inputValue.includes("15") || inputValue.includes("确认")) {
      setTimeout(() => {
        setIslandState("listening");
        setMessages((prev) => [
          ...prev,
          { id: "agent-1", sender: "agent", text: "检测到交易意向，正在抽取契约要素..." }
        ]);

        if (navigator.vibrate) navigator.vibrate([10, 50, 10]);

        setTimeout(async () => {
          setIslandState("idle");
          try {
            const n = await apiNegotiate(100, 90);
            if (n.scenario === "A") {
              const draft = await apiCreateDraft({
                conversationId: conversationId || "seed-chat-1",
                taskId: activeTaskId,
                amountRmb: n.resultPrice ?? 45,
              });
              setActiveContractId(draft.id);
            }
          } catch (e) {
            console.error(e);
          }
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString() + "-contract",
              sender: "agent",
              text: "已为您拟定一份跑腿契约",
              isContract: true,
              contractId: activeContractId,
              taskId: activeTaskId,
            }
          ]);
        }, 1500);
      }, 500);
    }
  };

  useEffect(() => {
    let aiTimer: NodeJS.Timeout;
    
    // Auto-reply logic when AI is hosted
    if (isAiHosted && messages.length > 0 && messages[messages.length - 1].sender === "other") {
      setIslandState("listening");
      
      aiTimer = setTimeout(() => {
        setIslandState("idle");
        
        const autoReplyMsg: Message = {
          id: Date.now().toString(),
          sender: "user",
          text: "收到，马上到T3，大概15块跑腿费可以吗？",
          isAiHosted: true
        };
        setMessages(prev => [...prev, autoReplyMsg]);
        
        // Trigger the contract logic automatically after AI reply
        setTimeout(() => {
          setIslandState("listening");
          setMessages(prev => [
            ...prev,
            { id: "agent-1", sender: "agent", text: "检测到交易意向，正在抽取契约要素..." }
          ]);

          if (navigator.vibrate) navigator.vibrate([10, 50, 10]);

          setTimeout(() => {
            setIslandState("idle");
            setMessages(prev => [
              ...prev,
              { id: Date.now().toString() + "-contract", sender: "agent", text: "已为您拟定一份跑腿契约", isContract: true }
            ]);
          }, 1500);
        }, 800);

      }, 1500);
    }

    return () => clearTimeout(aiTimer);
  }, [isAiHosted, messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, islandState]);

  const handleConfirmStart = () => {
    setPressProgress(0);
    pressIntervalRef.current = setInterval(() => {
      setPressProgress(p => Math.min(p + 5, 100));
      if (navigator.vibrate) navigator.vibrate(5); // Increasing vibration feel
    }, 50);

    pressTimerRef.current = setTimeout(() => {
      handleConfirmSuccess();
    }, 1000);
  };

  const handleConfirmCancel = () => {
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    if (pressIntervalRef.current) clearInterval(pressIntervalRef.current);
    setPressProgress(0);
  };

  const handleConfirmSuccess = () => {
    handleConfirmCancel();
    setShowContractModal(false);
    setIslandState("confirmed");
    if (activeContractId) {
      void apiConfirmContract(activeContractId).catch(console.error);
    }
    setMessages(prev => prev.map(m => m.isContract ? { ...m, isContractSigned: true } : m));
    if (navigator.vibrate) navigator.vibrate([20, 100, 30, 100]);
  };

  if (viewMode === "list") {
    return (
      <div className="h-full flex flex-col bg-[#F8F9FA] relative pt-safe">
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between sticky top-0 z-30 bg-[#F8F9FA]/90 backdrop-blur-md">
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">拉勾</h1>
          <div className="flex bg-slate-200/50 p-1 rounded-xl">
            <button 
              onClick={() => setActiveListTab("messages")}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeListTab === "messages" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              消息
            </button>
            <button 
              onClick={() => setActiveListTab("friends")}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeListTab === "friends" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              岛友
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">
          <div className="relative mb-6 px-2">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="搜索契约或岛友..." 
              className="w-full h-11 bg-white rounded-2xl pl-12 pr-4 text-sm font-medium text-slate-700 placeholder:text-slate-400 border border-slate-100 outline-none shadow-sm focus:ring-2 focus:ring-[#4A90E2]/20"
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeListTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeListTab === "messages" ? (
                <div className="space-y-3">
                  <motion.div 
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setViewMode("chat")}
                    className="bg-white p-4 rounded-[24px] shadow-sm flex items-center gap-4 relative border border-slate-50 active:bg-slate-50 transition-colors"
                  >
                    <div className="relative">
                      <img src="https://images.unsplash.com/photo-1763735134699-c434ff6b8076?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwYXNpYW4lMjB5b3V0aCUyMGJveSUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080" className="w-14 h-14 rounded-[20px] object-cover shadow-sm" />
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">1</div>
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1.5">
                        <h3 className="font-bold text-slate-800 text-[16px]">阿杰</h3>
                        <span className="text-xs text-slate-400 font-medium">刚刚</span>
                      </div>
                      <p className="text-sm text-slate-500 truncate font-medium">
                        {messages[messages.length - 1]?.text || "你在T3是吗？我正好在附近，马上可以带过去。"}
                      </p>
                    </div>
                  </motion.div>

                  <motion.div 
                    whileTap={{ scale: 0.98 }}
                    className="bg-white p-4 rounded-[24px] shadow-sm flex items-center gap-4 border border-slate-50 active:bg-slate-50 transition-colors opacity-80"
                  >
                    <div className="w-14 h-14 bg-gradient-to-br from-[#E6F0FA] to-[#4A90E2]/20 text-[#4A90E2] rounded-[20px] flex items-center justify-center shadow-inner">
                      <Sparkles size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1.5">
                        <h3 className="font-bold text-slate-800 text-[16px]">智能契约管家</h3>
                        <span className="text-xs text-slate-400 font-medium">昨天</span>
                      </div>
                      <p className="text-sm text-slate-500 truncate font-medium">
                        契约提醒：您与林西的代取快递契约已完成。
                      </p>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    whileTap={{ scale: 0.98 }}
                    className="bg-white p-4 rounded-[24px] shadow-sm flex items-center gap-4 border border-slate-50 active:bg-slate-50 transition-colors opacity-70"
                  >
                    <img src="https://images.unsplash.com/photo-1631085274261-0ace0296eaa0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGVlcmZ1bCUyMGFzaWFuJTIwZ2lybCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080" className="w-14 h-14 rounded-[20px] object-cover grayscale-[20%]" />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1.5">
                        <h3 className="font-bold text-slate-800 text-[16px]">林西</h3>
                        <span className="text-xs text-slate-400 font-medium">星期二</span>
                      </div>
                      <p className="text-sm text-slate-500 truncate font-medium">
                        太感谢啦！下次我也帮你带。
                      </p>
                    </div>
                  </motion.div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* New Friends Request */}
                  {hasPendingRequest && (
                    <div className="bg-white p-4 rounded-[24px] shadow-sm flex items-center gap-4 border border-slate-50 relative overflow-hidden">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-400" />
                      <div className="w-12 h-12 bg-red-50 text-red-500 rounded-[16px] flex items-center justify-center">
                        <UserPlus size={24} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-800 text-[15px]">新的岛友请求</h3>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">李明 想加你为岛友</p>
                      </div>
                      <button 
                        onClick={() => setShowRequestProfile(true)}
                        className="px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-xl active:scale-95 transition-transform shadow-md"
                      >
                        查看
                      </button>
                    </div>
                  )}

                  {/* Friends List */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 mb-3 px-2 flex items-center gap-2">
                      <User size={12} /> 我的岛友 ({(isFriend ? 1 : 0) + 1 + (hasAcceptedLiMing ? 1 : 0)})
                    </h4>
                    <div className="space-y-3">
                      {hasAcceptedLiMing && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          whileTap={{ scale: 0.98 }}
                          className="bg-white p-4 rounded-[24px] shadow-sm flex items-center gap-4 border border-slate-50 active:bg-slate-50 transition-colors"
                        >
                          <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYWxlJTIwcG9ydHJhaXR8ZW58MHx8fHwxNzczMzM0MTgwfDA&ixlib=rb-4.1.0&q=80&w=1080" className="w-12 h-12 rounded-[16px] object-cover shadow-sm" />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-slate-800 text-[15px] flex items-center gap-2">
                              李明
                              <span className="flex items-center gap-0.5 bg-emerald-50 text-emerald-600 text-[10px] px-1.5 py-0.5 rounded-sm font-bold">
                                <ShieldCheck size={10} /> 88分
                              </span>
                            </h3>
                            <p className="text-xs text-slate-500 truncate font-medium mt-1">清华大学 · 计算机系</p>
                          </div>
                        </motion.div>
                      )}

                      {isFriend && (
                        <motion.div 
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setViewMode("chat")}
                          className="bg-white p-4 rounded-[24px] shadow-sm flex items-center gap-4 border border-slate-50 active:bg-slate-50 transition-colors"
                        >
                          <img src="https://images.unsplash.com/photo-1763735134699-c434ff6b8076?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwYXNpYW4lMjB5b3V0aCUyMGJveSUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080" className="w-12 h-12 rounded-[16px] object-cover shadow-sm" />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-slate-800 text-[15px] flex items-center gap-2">
                              阿杰
                              <span className="flex items-center gap-0.5 bg-emerald-50 text-emerald-600 text-[10px] px-1.5 py-0.5 rounded-sm font-bold">
                                <ShieldCheck size={10} /> 99分
                              </span>
                            </h3>
                            <p className="text-xs text-slate-500 truncate font-medium mt-1">在 T3 附近游荡的咖啡重度依赖者</p>
                          </div>
                        </motion.div>
                      )}
                      
                      <motion.div 
                        whileTap={{ scale: 0.98 }}
                        className="bg-white p-4 rounded-[24px] shadow-sm flex items-center gap-4 border border-slate-50 active:bg-slate-50 transition-colors"
                      >
                        <img src="https://images.unsplash.com/photo-1631085274261-0ace0296eaa0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGVlcmZ1bCUyMGFzaWFuJTIwZ2lybCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080" className="w-12 h-12 rounded-[16px] object-cover shadow-sm" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-slate-800 text-[15px] flex items-center gap-2">
                            林西
                            <span className="flex items-center gap-0.5 bg-emerald-50 text-emerald-600 text-[10px] px-1.5 py-0.5 rounded-sm font-bold">
                              <ShieldCheck size={10} /> 92分
                            </span>
                          </h3>
                          <p className="text-xs text-slate-500 truncate font-medium mt-1">经常在食堂附近溜达，拼单达人</p>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Friend Request Modal */}
        <AnimatePresence>
          {showRequestProfile && (
            <motion.div key="request-profile-modal" className="fixed inset-0 z-[100]">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowRequestProfile(false)}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              />
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[32px] px-6 pt-6 pb-safe flex flex-col items-center max-w-md mx-auto"
              >
                <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1 bg-slate-200 rounded-full" />
                <div className="relative mt-2">
                  <img 
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYWxlJTIwcG9ydHJhaXR8ZW58MHx8fHwxNzczMzM0MTgwfDA&ixlib=rb-4.1.0&q=80&w=1080" 
                    className="w-20 h-20 rounded-[24px] object-cover shadow-lg border-[3px] border-white" 
                  />
                  <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-4 h-4 rounded-full border-[2px] border-white" />
                </div>
                
                <h3 className="text-xl font-black text-slate-800 mt-4">李明</h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-md text-xs font-bold flex items-center gap-1">
                    <ShieldCheck size={12}/> 88 分
                  </span>
                  <span className="text-xs text-slate-400 font-medium">清华大学 · 计算机系</span>
                </div>
                
                <div className="w-full mt-6 bg-slate-50 p-4 rounded-[20px] relative">
                  <div className="absolute top-0 left-6 -mt-2 w-4 h-4 bg-slate-50 rotate-45" />
                  <p className="text-sm text-slate-600 font-medium leading-relaxed">
                    "哈喽，刚才在冲浪广场看到你的帖子，感觉很合拍，交个朋友吧！"
                  </p>
                </div>
                
                <div className="flex gap-3 w-full mt-6 mb-2">
                  <button 
                    onClick={() => {
                      setHasPendingRequest(false);
                      setShowRequestProfile(false);
                    }}
                    className="flex-1 py-3.5 bg-slate-100 text-slate-600 font-bold rounded-2xl active:scale-95 transition-transform"
                  >
                    忽略
                  </button>
                  <button 
                    onClick={() => {
                      setHasPendingRequest(false);
                      setHasAcceptedLiMing(true);
                      setShowRequestProfile(false);
                      toast.success("已添加李明为岛友", { icon: <UserPlus size={16} className="text-emerald-500" /> });
                    }}
                    className="flex-[2] py-3.5 bg-[#4A90E2] text-white font-bold rounded-2xl active:scale-95 transition-transform shadow-md shadow-[#4A90E2]/20 flex items-center justify-center gap-2"
                  >
                    <UserPlus size={18} /> 同意添加
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (islandState === "confirmed") {
    return (
      <div className="w-full h-full bg-[#F0FAFA] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
        {/* Radar Background Effect */}
        <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
          <div className="w-[400px] h-[400px] rounded-full border border-slate-800 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]" />
          <div className="absolute w-[200px] h-[200px] rounded-full border border-slate-800 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite_1s]" />
        </div>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="relative z-10 bg-white rounded-[32px] p-8 shadow-2xl w-full max-w-sm"
        >
          <div className="w-20 h-20 bg-amber-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(251,191,36,0.4)]">
            <CheckCircle2 size={40} className="text-white" strokeWidth={3} />
          </div>
          <h2 className="text-3xl font-black text-slate-800 mb-2">契约生效</h2>
          <p className="text-slate-500 font-medium mb-8">对方正在向你移动</p>
          
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl mb-8">
            <div className="flex flex-col items-center">
              <img src="https://images.unsplash.com/photo-1631085274261-0ace0296eaa0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGVlcmZ1bCUyMGFzaWFuJTIwZ2lybCUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080" className="w-12 h-12 rounded-full mb-2" />
              <span className="text-xs font-bold text-slate-600">你</span>
            </div>
            
            <div className="flex-1 px-4 flex flex-col items-center relative">
              <div className="h-0.5 w-full bg-slate-200 border-dashed border-b-2 border-slate-200 absolute top-1/2 -translate-y-1/2" />
              <Navigation size={20} className="text-amber-400 rotate-90 relative z-10 bg-slate-50" />
            </div>

            <div className="flex flex-col items-center">
              <img src="https://images.unsplash.com/photo-1763735134699-c434ff6b8076?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwYXNpYW4lMjB5b3V0aCUyMGJveSUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080" className="w-12 h-12 rounded-full mb-2" />
              <span className="text-xs font-bold text-slate-600">阿杰</span>
            </div>
          </div>

          <button 
            onClick={() => {
              setIslandState("idle");
            }}
            className="w-full py-4 rounded-2xl text-slate-500 font-bold hover:bg-slate-50 transition-colors"
          >
            返回聊天
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white relative">
      
      {/* Social Header */}
      <div className="absolute top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-100 pt-safe flex flex-col px-4 pb-3 shadow-sm">
        <div className="flex items-center mt-4">
          <button 
            onClick={() => setViewMode("list")} 
            className="p-2 -ml-2 text-slate-600 active:scale-95 transition-transform"
          >
            <ChevronLeft size={24} />
          </button>
          
          <button 
            onClick={() => setShowUserProfile(true)}
            className="flex-1 flex items-center gap-3 ml-2 active:scale-95 transition-transform text-left"
          >
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1763735134699-c434ff6b8076?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwYXNpYW4lMjB5b3V0aCUyMGJveSUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080" 
                alt="Avatar" 
                className="w-10 h-10 rounded-full object-cover shadow-sm border border-slate-100" 
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white" />
            </div>
            
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-slate-800 text-[15px]">阿杰</span>
                <span className="flex items-center gap-0.5 bg-emerald-50 text-emerald-600 text-[10px] px-1.5 py-0.5 rounded-sm font-bold">
                  <ShieldCheck size={10} /> 99分
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium mt-0.5">
                <span className="flex items-center gap-0.5"><MapPin size={10} /> 200m内</span>
                <span>已在此域完成 12 单</span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Dynamic Contract Island - Adjusted for new header */}
      <div className="absolute top-[88px] left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <motion.div
          animate={{
            width: islandState === "expanded" ? "100%" : islandState === "listening" ? "160px" : "120px",
            height: islandState === "expanded" ? "auto" : "36px",
            borderRadius: islandState === "expanded" ? "24px" : "100px",
            backgroundColor: islandState === "idle" ? "rgba(15, 23, 42, 0.9)" : "rgba(15, 23, 42, 1)",
          }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="shadow-2xl overflow-hidden text-white pointer-events-auto flex flex-col items-center justify-center relative"
        >
          {islandState === "idle" && (
             <div className="flex items-center justify-center h-full w-full">
               <span className="text-xs font-bold text-slate-300">智能契约室</span>
             </div>
          )}
          
          {islandState === "listening" && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex items-center gap-2 h-full"
            >
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
              <span className="text-xs font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
                处理中...
              </span>
            </motion.div>
          )}

          <AnimatePresence>
            {islandState === "expanded" && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="w-full p-5 flex flex-col"
              >
                <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-3">
                  <h3 className="font-bold text-sm text-slate-200 flex items-center gap-2">
                    <Sparkles size={16} className="text-amber-400" />
                    系统消息
                  </h3>
                </div>
                <div className="text-center text-slate-300 text-sm py-2">
                  契约卡片已发送至聊天
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto pt-[140px] pb-20 px-4 space-y-6 bg-[#F8F9FA]">
        {messages.map((msg) => {
          if (msg.sender === "agent") {
            if (msg.isContract) {
              return (
                <motion.div
                  initial={{ y: -300, opacity: 0, rotate: -5 }}
                  animate={{ y: 0, opacity: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 100, damping: 10, mass: 1.5 }}
                  key={msg.id}
                  className="flex justify-center w-full my-8"
                >
                  <div className="w-full max-w-[280px] bg-white rounded-3xl p-5 shadow-2xl border border-slate-100 relative overflow-hidden">
                    <div className={`absolute top-0 left-0 right-0 h-1 ${msg.isContractSigned ? 'bg-gradient-to-r from-emerald-100 to-emerald-400' : 'bg-gradient-to-r from-[#E6F0FA] to-[#4A90E2]'}`} />
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Sparkles size={18} color={msg.isContractSigned ? "#10B981" : "#FFD700"} className={msg.isContractSigned ? "text-emerald-500" : "text-[#FFD700]"} />
                        <h4 className="font-black text-slate-800 text-[16px]">
                          {msg.isContractSigned ? "契约已生效" : "待确认契约"}
                        </h4>
                      </div>
                      {msg.isContractSigned && (
                        <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full text-[10px] font-bold">履行中</span>
                      )}
                    </div>
                    <div className={`space-y-2 bg-[#F8F9FA] p-3 rounded-2xl ${msg.isContractSigned ? "mb-0" : "mb-4"}`}>
                      <p className="text-xs text-slate-500 font-medium">标的：代取冰美式</p>
                      <p className="text-xs text-slate-500 font-medium">金额：<span className="font-bold text-slate-800">15 元</span></p>
                      <p className="text-xs text-slate-500 font-medium">时效：30 分钟内</p>
                    </div>
                    
                    {!msg.isContractSigned && (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setShowContractModal(false);
                            setIslandState("idle");
                            setMessages(prev => [...prev.filter(m => !m.isContract), { 
                              id: Date.now().toString(), 
                              sender: "user", 
                              text: "我觉得这个价格/条件还可以再商量一下，你觉得呢？" 
                            }]);
                          }}
                          className="flex-1 py-2.5 bg-slate-100 text-slate-600 font-bold rounded-xl text-xs active:scale-95 transition-transform"
                        >
                          重新磋商
                        </button>
                        <button
                          onClick={() => setShowContractModal(true)}
                          className="flex-[2] py-2.5 bg-slate-900 text-white font-bold rounded-xl text-xs shadow-md active:scale-95 transition-transform"
                        >
                          去确认
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            }

            return (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={msg.id}
                className="flex justify-center w-full my-6"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-[#4A90E2] blur-xl opacity-10 rounded-full" />
                  <span className="relative z-10 text-[11px] font-bold text-[#4A90E2] bg-[#E6F0FA]/80 px-4 py-1.5 rounded-full backdrop-blur-sm border border-[#4A90E2]/20 flex items-center gap-1">
                    <Sparkles size={12} /> {msg.text}
                  </span>
                </div>
              </motion.div>
            );
          }

          const isMe = msg.sender === "user";
          return (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={msg.id}
              className={`flex w-full ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div className={`relative max-w-[75%] rounded-3xl px-5 py-3 shadow-sm text-[15px] font-medium leading-relaxed ${
                isMe 
                  ? msg.isAiHosted 
                    ? "bg-[#E6F0FA] text-[#4A90E2] border border-[#4A90E2]/30 rounded-tr-sm" 
                    : "bg-slate-800 text-white rounded-tr-sm"
                  : "bg-white border border-slate-100 text-slate-800 rounded-tl-sm"
              }`}>
                {msg.isAiHosted && isMe && (
                  <Sparkles size={12} className="absolute -top-1 -right-1 text-[#4A90E2]" />
                )}
                {msg.text}
              </div>
            </motion.div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-xl border-t border-slate-100 z-40">
        <div className="flex items-center gap-2">
          <button 
            onClick={handleSummonAgent}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm border flex-shrink-0 ${
              isAiHosted 
                ? "bg-[#E6F0FA] text-[#4A90E2] border-[#4A90E2]/30 animate-pulse" 
                : "bg-slate-50 text-slate-400 border-slate-100 hover:bg-slate-100"
            }`}
          >
            <Sparkles size={18} />
          </button>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isAiHosted ? "AI 替身托管中..." : "发送消息..."}
            className="flex-1 h-12 bg-slate-50 rounded-full px-5 outline-none text-slate-700 font-medium placeholder:text-slate-400 border border-slate-100"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-md active:scale-95 transition-transform flex-shrink-0 disabled:opacity-50 disabled:bg-slate-200 ${
              isAiHosted ? "bg-[#4A90E2]" : "bg-slate-800"
            }`}
          >
            <Send size={20} className="ml-1" />
          </button>
        </div>
      </div>

      {/* Contract Modal */}
      <AnimatePresence>
        {showContractModal && (
          <motion.div key="contract-modal" className="absolute inset-0 z-50">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowContractModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[40px] p-8 shadow-2xl flex flex-col items-center"
            >
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mb-8" />
              
              <h2 className="text-2xl font-black text-slate-800 mb-8">指纹确认支付托管</h2>

              <div className="w-full bg-[#F8F9FA] rounded-3xl p-6 mb-8 border border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm text-slate-500 font-bold">付款金额</span>
                  <span className="text-3xl font-black text-slate-800">¥15.00</span>
                </div>
                <div className="h-px w-full bg-slate-200 border-dashed border-b border-slate-200 mb-4" />
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">收款方</span>
                  <span className="font-bold text-slate-700">阿杰 (188****1234)</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">服务内容</span>
                  <span className="font-bold text-slate-700">代取咖啡</span>
                </div>
              </div>

              <div className="relative mb-4">
                {/* Fingerprint Button */}
                <motion.button
                  onPointerDown={handleConfirmStart}
                  onPointerUp={handleConfirmCancel}
                  onPointerLeave={handleConfirmCancel}
                  className="w-24 h-24 rounded-full bg-[#E6F0FA] text-[#4A90E2] flex items-center justify-center relative overflow-hidden shadow-inner border-[4px] border-white ring-1 ring-slate-100 z-10"
                >
                  <Fingerprint size={48} strokeWidth={1.5} />
                  <motion.div 
                    className="absolute bottom-0 left-0 right-0 bg-[#4A90E2] opacity-20"
                    style={{ height: `${pressProgress}%` }}
                  />
                </motion.button>
                {/* Ping rings */}
                {pressProgress > 0 && (
                  <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
                    <div className="w-full h-full rounded-full border border-[#4A90E2] animate-ping opacity-50" />
                  </div>
                )}
              </div>
              <p className="text-xs font-bold text-slate-400">长按 1 秒拉勾确认</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* User Profile Modal */}
      <AnimatePresence>
        {showUserProfile && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[100] bg-[#F8F9FA] flex flex-col"
          >
            {/* Fixed Background Header */}
            <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-br from-slate-800 to-slate-900 z-0">
              <div className="absolute inset-0 opacity-20">
                 <div className="w-full h-full bg-[url('https://images.unsplash.com/photo-1620121692029-d088224ddc74?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmFkaWVudCUyMGJhY2tncm91bmR8ZW58MHx8fHwxNzczMzM0MTgwfDA&ixlib=rb-4.1.0&q=80&w=1080')] bg-cover bg-center mix-blend-overlay" />
              </div>
            </div>

            {/* Fixed Back Button */}
            <button 
              onClick={() => setShowUserProfile(false)} 
              className="absolute top-safe left-4 p-2 bg-white/20 backdrop-blur-md rounded-full text-white z-50 active:scale-95 transition-transform mt-4"
            >
              <ChevronLeft size={20} />
            </button>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto z-10 relative">
              <div className="pt-[160px] px-6 pb-[100px]">
                <div className="bg-white rounded-[32px] p-6 shadow-xl relative mb-6">
                <div className="absolute -top-12 left-6 z-30">
                  <img 
                    src="https://images.unsplash.com/photo-1763735134699-c434ff6b8076?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWlsaW5nJTIwYXNpYW4lMjB5b3V0aCUyMGJveSUyMHBvcnRyYWl0fGVufDF8fHx8MTc3MzMzNDA0Mnww&ixlib=rb-4.1.0&q=80&w=1080" 
                    alt="阿杰" 
                    className="w-20 h-20 rounded-[20px] object-cover border-[4px] border-white shadow-md bg-slate-100 block"
                  />
                  <div className="absolute -bottom-2 -right-2 bg-emerald-500 w-5 h-5 rounded-full border-[3px] border-white" />
                </div>

                <div className="mt-8 flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-black text-slate-800">阿杰</h2>
                    <span className="text-xs font-bold text-slate-400 mt-1 block">ID: 8239011</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-lg flex items-center gap-1.5 shadow-sm border border-emerald-100/50">
                      <ShieldCheck size={14} />
                      <span className="font-black">99 分</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium mt-1">超过 98% 岛民</span>
                  </div>
                </div>

                <p className="text-sm text-slate-500 mt-4 leading-relaxed font-medium">
                  在 T3 附近游荡的咖啡重度依赖者，跑腿接单速度超快。
                </p>

                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-md text-xs font-bold">守时达人</span>
                  <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-md text-xs font-bold">沟通顺畅</span>
                  <span className="px-3 py-1 bg-purple-50 text-purple-600 rounded-md text-xs font-bold">咖啡星人</span>
                </div>
              </div>

              {/* Data Stats */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                 <div className="bg-white p-4 rounded-[24px] shadow-sm flex flex-col border border-slate-50">
                    <span className="text-xs text-slate-400 font-bold mb-1">完成契约</span>
                    <span className="text-2xl font-black text-slate-800">142<span className="text-sm font-medium text-slate-400 ml-1">单</span></span>
                 </div>
                 <div className="bg-white p-4 rounded-[24px] shadow-sm flex flex-col border border-slate-50">
                    <span className="text-xs text-slate-400 font-bold mb-1">平均响应</span>
                    <span className="text-2xl font-black text-slate-800">3<span className="text-sm font-medium text-slate-400 ml-1">分钟</span></span>
                 </div>
              </div>

              {/* Recent Reviews */}
              <h3 className="text-sm font-bold text-slate-800 mb-3 px-2">历史评价 (24)</h3>
              <div className="space-y-3">
                {[
                  { name: "M***", text: "速度非常快，咖啡到手还是热的！", time: "2天前" },
                  { name: "L***", text: "人很靠谱，沟通很顺畅。", time: "1周前" }
                ].map((review, i) => (
                  <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-50">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-slate-600">{review.name}</span>
                      <span className="text-[10px] text-slate-400">{review.time}</span>
                    </div>
                    <p className="text-sm text-slate-700 font-medium">{review.text}</p>
                  </div>
                ))}
              </div>
            </div>
            </div>
            
            {/* Bottom Action */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100 pb-safe z-50">
              <div className="flex gap-3">
                {!isFriend ? (
                  <button 
                    onClick={() => {
                      setIsFriend(true);
                      toast.success("已添加阿杰为岛友", { icon: <UserPlus size={16} className="text-emerald-500" /> });
                    }}
                    className="flex-1 py-4 bg-[#4A90E2] text-white rounded-2xl font-bold active:scale-95 transition-transform flex items-center justify-center gap-2 shadow-md shadow-[#4A90E2]/20"
                  >
                    <UserPlus size={18} /> 加为岛友
                  </button>
                ) : (
                  <button 
                    disabled
                    className="flex-[0.8] py-4 bg-slate-50 text-slate-400 rounded-2xl font-bold flex items-center justify-center gap-1.5 border border-slate-100"
                  >
                    <CheckCircle2 size={18} /> 已是岛友
                  </button>
                )}
                <button 
                  onClick={() => setShowUserProfile(false)}
                  className="flex-[1.2] py-4 bg-slate-900 text-white rounded-2xl font-bold active:scale-95 transition-transform shadow-md flex items-center justify-center gap-2"
                >
                  <MessageSquare size={18} /> 发起契约
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
