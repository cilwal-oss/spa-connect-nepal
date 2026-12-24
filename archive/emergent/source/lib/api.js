import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@clerk/react";

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
export const http = axios.create({ baseURL: API });

export const npr = (n) => `NPR ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

export const errMsg = (e) => {
  const d = e?.response?.data?.detail;
  if (Array.isArray(d)) return d.map((x) => `${(x.loc || []).slice(-1)[0]}: ${x.msg}`).join(", ");
  return d || e?.message || "Something went wrong";
};

export function useApi() {
  const { getToken, isSignedIn } = useAuth();
  return useCallback(
    async (method, url, data, config = {}) => {
      const token = isSignedIn ? await getToken() : null;
      const res = await http.request({
        method, url, data, ...config,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return res.data;
    },
    [getToken, isSignedIn]
  );
}

export function useMe() {
  const { isSignedIn, isLoaded } = useAuth();
  const call = useApi();
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) { setMe(null); setLoading(false); return; }
    setLoading(true);
    call("get", "/me").then(setMe).catch(() => setMe(null)).finally(() => setLoading(false));
  }, [isSignedIn, isLoaded, call]);
  return { me, loading, isStaff: me && ["admin", "team"].includes(me.role), isAdmin: me?.role === "admin" };
}

export function useFetch(url, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const call = useApi();
  const load = useCallback(() => {
    call("get", url).then((d) => { setData(d); setError(null); }).catch((e) => setError(errMsg(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, call, ...deps]);
  useEffect(() => { load(); }, [load]);
  return { data, error, reload: load, setData };
}
