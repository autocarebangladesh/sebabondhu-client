"use client";
import { useEffect, useState } from "react";

const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const KEY = "sb_publishable_u-AiA_-TCqzVYX9-9HbvTA_IfGSBcYq";
const STORE = "sebabondhu-auth";
const REFRESH_EARLY_MS = 60_000;
let refreshInFlight = null;

const read = () => {
  try { return JSON.parse(localStorage.getItem(STORE) || "null"); }
  catch { return null; }
};
function clearSession() {
  localStorage.removeItem(STORE);
  localStorage.removeItem("access-token");
  window.dispatchEvent(new Event("sebabondhu-auth-change"));
}
function save(session, notify = true) {
  localStorage.setItem(STORE, JSON.stringify(session));
  if (session?.access_token) localStorage.setItem("access-token", session.access_token);
  if (notify) window.dispatchEvent(new Event("sebabondhu-auth-change"));
}
async function call(path, options = {}) {
  let response;
  try {
    response = await fetch(URL + path, {
      ...options,
      headers: { apikey: KEY, "Content-Type": "application/json", ...(options.headers || {}) },
    });
  } catch (error) {
    error.isNetworkError = true;
    throw error;
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.msg || data.message || data.error_description || data.error || "অনুরোধ ব্যর্থ হয়েছে");
    error.status = response.status;
    throw error;
  }
  return data;
}
function cachedSession(session) {
  const user = session?.user;
  if (!user) return null;
  return {
    access_token: session.access_token,
    user: {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || user.name || user.email,
      image: user.user_metadata?.avatar_url || user.image || "",
    },
  };
}
async function refreshTokens(session) {
  if (!refreshInFlight) {
    refreshInFlight = call("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    }).then(next => {
      const updated = { ...next, expires_at: Math.floor(Date.now() / 1000) + (next.expires_in || 3600) };
      save(updated, false);
      return updated;
    }).finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}
async function current() {
  let session = read();
  if (!session?.access_token) return null;

  if (session.expires_at && session.expires_at * 1000 <= Date.now() + REFRESH_EARLY_MS) {
    if (!session.refresh_token) {
      clearSession();
      return null;
    }
    try {
      session = await refreshTokens(session);
    } catch (error) {
      if (error.status === 400 || error.status === 401) {
        clearSession();
        return null;
      }
      // Keep the saved session during temporary network/server outages.
      return cachedSession(session);
    }
  }

  try {
    const user = await call("/auth/v1/user", {
      headers: { Authorization: "Bearer " + session.access_token },
    });
    return {
      access_token: session.access_token,
      user: {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.full_name || user.email,
        image: user.user_metadata?.avatar_url || "",
      },
    };
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      clearSession();
      return null;
    }
    // Do not sign users out just because they are temporarily offline.
    return cachedSession(session);
  }
}

export const authClient = {
  useSession() {
    const [data, setData] = useState(null);
    const [isPending, setPending] = useState(true);

    useEffect(() => {
      let live = true;
      let timer;
      const scheduleRefresh = () => {
        window.clearTimeout(timer);
        const session = read();
        if (!session?.access_token || !session.expires_at || !session.refresh_token) return;
        const delay = Math.max(1_000, session.expires_at * 1000 - Date.now() - REFRESH_EARLY_MS);
        timer = window.setTimeout(() => { void sync(); }, delay);
      };
      const sync = async () => {
        const session = await current();
        if (!live) return;
        setData(session);
        setPending(false);
        scheduleRefresh();
      };
      const onVisible = () => {
        if (document.visibilityState === "visible") void sync();
      };
      const onStorage = event => {
        if (event.key === STORE || event.key === "access-token") void sync();
      };

      void sync();
      window.addEventListener("sebabondhu-auth-change", sync);
      window.addEventListener("focus", onVisible);
      document.addEventListener("visibilitychange", onVisible);
      window.addEventListener("storage", onStorage);
      return () => {
        live = false;
        window.clearTimeout(timer);
        window.removeEventListener("sebabondhu-auth-change", sync);
        window.removeEventListener("focus", onVisible);
        document.removeEventListener("visibilitychange", onVisible);
        window.removeEventListener("storage", onStorage);
      };
    }, []);

    return { data, isPending };
  },

  signIn: {
    email: async ({ email, password }) => {
      try {
        const session = await call("/auth/v1/token?grant_type=password", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        save({ ...session, expires_at: Math.floor(Date.now() / 1000) + (session.expires_in || 3600) });
        return { data: session, error: null };
      } catch (error) {
        return { data: null, error };
      }
    },
  },

  signUp: {
    email: async ({ email, password, name, image }) => {
      try {
        const session = await call("/auth/v1/signup", {
          method: "POST",
          body: JSON.stringify({ email, password, data: { full_name: name, avatar_url: image || "" } }),
        });
        if (session.access_token) {
          save({ ...session, expires_at: Math.floor(Date.now() / 1000) + (session.expires_in || 3600) });
        }
        return { data: session, error: null };
      } catch (error) {
        return { data: null, error };
      }
    },
  },

  signOut: async () => {
    const session = read();
    if (session?.access_token) {
      try {
        await call("/auth/v1/logout", {
          method: "POST",
          headers: { Authorization: "Bearer " + session.access_token },
        });
      } catch { /* Local logout must still complete. */ }
    }
    clearSession();
  },

  updateUser: async ({ name, image }) => {
    try {
      const session = read();
      if (!session?.access_token) throw Error("আবার Login করুন");
      await call("/auth/v1/user", {
        method: "PUT",
        headers: { Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ data: { full_name: name, avatar_url: image } }),
      });
      return { error: null };
    } catch (error) {
      return { error };
    }
  },
};
