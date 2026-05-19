import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiLogin, apiProfileSummary, apiWalletBalance } from "../lib/api";

type AppSessionState = {
  userId: string;
  userName: string;
  stars: number;
  setStars: (value: number) => void;
  refreshSession: () => Promise<void>;
  loading: boolean;
};

const AppSessionContext = createContext<AppSessionState | null>(null);

export function AppSessionProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("星火漫游者");
  const [stars, setStars] = useState(150);
  const [loading, setLoading] = useState(true);

  const refreshSession = async () => {
    const [balance, profile] = await Promise.all([apiWalletBalance(), apiProfileSummary()]);
    setStars(balance.starSandBalance);
    setUserName(profile.name);
  };

  useEffect(() => {
    const init = async () => {
      try {
        const login = await apiLogin();
        setUserId(login.user.id);
        setUserName(login.user.name);
        await refreshSession();
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    void init();
  }, []);

  const value = useMemo(
    () => ({
      userId,
      userName,
      stars,
      setStars,
      refreshSession,
      loading,
    }),
    [loading, stars, userId, userName],
  );

  return <AppSessionContext.Provider value={value}>{children}</AppSessionContext.Provider>;
}

export function useAppSession() {
  const ctx = useContext(AppSessionContext);
  if (!ctx) {
    throw new Error("useAppSession must be used within AppSessionProvider");
  }
  return ctx;
}
