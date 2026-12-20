import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as fbUpdateProfile,
} from "firebase/auth";
import { firebaseAuth, isFirebaseClientConfigured } from "../config/firebase";
import { api, setAuthTokenGetter } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [systemStatus, setSystemStatus] = useState({
    firebaseLive: false,
    geminiLive: false,
    demoMode: true,
    backendOffline: false,
  });
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshNotifications = useCallback(async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Ignore if unauthenticated
    }
  }, []);

  // Load backend capability status
  useEffect(() => {
    api
      .getStatus()
      .then((s) => setSystemStatus({ ...s, backendOffline: false }))
      .catch(() => setSystemStatus((prev) => ({ ...prev, backendOffline: true })));
  }, []);

  // Initialize auth session (Firebase Auth OR Demo JWT)
  useEffect(() => {
    if (isFirebaseClientConfigured && firebaseAuth) {
      setAuthTokenGetter(async () => {
        const current = firebaseAuth.currentUser;
        return current ? await current.getIdToken() : localStorage.getItem("cyberguard_token");
      });

      const unsub = onAuthStateChanged(firebaseAuth, async (fbUser) => {
        if (fbUser) {
          try {
            const { user: profile } = await api.getProfile();
            setUser(profile);
            await refreshNotifications();
          } catch {
            setUser({
              userId: fbUser.uid,
              name: fbUser.displayName || fbUser.email?.split("@")[0] || "User",
              email: fbUser.email || "",
              preferredLanguage: "en",
            });
          }
        } else {
          const demoToken = localStorage.getItem("cyberguard_token");
          if (demoToken) {
            try {
              const { user: profile } = await api.getProfile();
              setUser(profile);
              await refreshNotifications();
            } catch {
              localStorage.removeItem("cyberguard_token");
              setUser(null);
            }
          } else {
            setUser(null);
          }
        }
        setLoading(false);
      });
      return () => unsub();
    } else {
      setAuthTokenGetter(() => localStorage.getItem("cyberguard_token"));
      const existingToken = localStorage.getItem("cyberguard_token");
      if (!existingToken) {
        setLoading(false);
        return;
      }
      api
        .getProfile()
        .then(({ user: profile }) => {
          setUser(profile);
          return refreshNotifications();
        })
        .catch(() => {
          localStorage.removeItem("cyberguard_token");
          setUser(null);
        })
        .finally(() => setLoading(false));
    }
  }, [refreshNotifications]);

  const login = async (email, password) => {
    if (isFirebaseClientConfigured && firebaseAuth) {
      const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
      const token = await cred.user.getIdToken();
      localStorage.setItem("cyberguard_token", token);
      const { user: profile } = await api.getProfile();
      setUser(profile);
      await refreshNotifications();
      return profile;
    }
    const res = await api.loginDemo({ email, password });
    localStorage.setItem("cyberguard_token", res.token);
    setUser(res.user);
    await refreshNotifications();
    return res.user;
  };

  const register = async (name, email, password, preferredLanguage = "en") => {
    if (isFirebaseClientConfigured && firebaseAuth) {
      const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
      await fbUpdateProfile(cred.user, { displayName: name });
      const token = await cred.user.getIdToken();
      localStorage.setItem("cyberguard_token", token);
      const { user: profile } = await api.updateProfile({ name, preferredLanguage });
      setUser(profile);
      await refreshNotifications();
      return profile;
    }
    const res = await api.registerDemo({ name, email, password, preferredLanguage });
    localStorage.setItem("cyberguard_token", res.token);
    setUser(res.user);
    await refreshNotifications();
    return res.user;
  };

  const demoQuickSignIn = async () => {
    const res = await api.demoQuickLogin();
    localStorage.setItem("cyberguard_token", res.token);
    setUser(res.user);
    await refreshNotifications();
    return res.user;
  };

  const signInWithGoogle = async (demoGoogleProfile = null) => {
    if (isFirebaseClientConfigured && firebaseAuth) {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const cred = await signInWithPopup(firebaseAuth, provider);
      const token = await cred.user.getIdToken();
      localStorage.setItem("cyberguard_token", token);
      const { user: profile } = await api.getProfile();
      setUser(profile);
      await refreshNotifications();
      return profile;
    }
    const res = await api.googleDemoLogin(
      demoGoogleProfile || {
        name: "Priya Sharma",
        email: "priya.google.demo@gmail.com",
      }
    );
    localStorage.setItem("cyberguard_token", res.token);
    setUser(res.user);
    await refreshNotifications();
    return res.user;
  };

  const forgotPassword = async (email) => {
    if (isFirebaseClientConfigured && firebaseAuth) {
      await sendPasswordResetEmail(firebaseAuth, email);
      return { message: "Password reset email sent. Check your inbox." };
    }
    return await api.forgotPassword(email);
  };

  const updateSettings = async (updates) => {
    const { user: updated } = await api.updateProfile(updates);
    setUser(updated);
    return updated;
  };

  const logout = async () => {
    localStorage.removeItem("cyberguard_token");
    if (isFirebaseClientConfigured && firebaseAuth && firebaseAuth.currentUser) {
      await signOut(firebaseAuth);
    }
    setUser(null);
    setNotifications([]);
    setUnreadCount(0);
  };

  const markNotificationsRead = async (notificationId = null) => {
    await api.markNotificationsRead(notificationId);
    await refreshNotifications();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        systemStatus,
        notifications,
        unreadCount,
        login,
        register,
        demoQuickSignIn,
        signInWithGoogle,
        forgotPassword,
        updateSettings,
        logout,
        refreshNotifications,
        markNotificationsRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
