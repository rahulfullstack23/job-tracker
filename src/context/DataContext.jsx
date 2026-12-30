import { createContext, useContext, useEffect, useState } from "react";
import { databaseRequest } from "../services/firebase";
import { useAuth } from "./AuthContext";
import { createDemoData } from "../data/sampleData";

const DataContext = createContext(null);
const DEMO_KEY = "jobtrack-demo-data";

function emptyData(email) {
  return {
    jobs: {},
    profile: { name: email.split("@")[0], targetRole: "", location: "" },
    checklist: {},
    prepared: {},
  };
}

function normalize(data, email) {
  const defaults = emptyData(email);
  return {
    jobs: data?.jobs || {},
    profile: { ...defaults.profile, ...data?.profile },
    checklist: data?.checklist || {},
    prepared: data?.prepared || {},
  };
}

function loadDemo() {
  try {
    const saved = JSON.parse(localStorage.getItem(DEMO_KEY));
    if (saved) return normalize(saved, "demo@example.com");
  } catch {
    /* Use fresh sample data. */
  }
  return createDemoData();
}

// The provider is mounted for one user account at a time.
export function DataProvider({ children }) {
  const { user, getToken } = useAuth();
  const [data, setData] = useState(() =>
    user.demo ? loadDemo() : emptyData(user.email),
  );
  const [loading, setLoading] = useState(!user.demo);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (user.demo) return;
    let active = true;
    async function load() {
      setLoading(true);
      setLoadFailed(false);
      setError("");
      try {
        const token = await getToken();
        const result = await databaseRequest(user.uid, token);
        if (active) setData(normalize(result, user.email));
      } catch (err) {
        if (active) {
          setError(err.message);
          setLoadFailed(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user.uid, user.demo, user.email, getToken, reload]);

  useEffect(() => {
    if (user.demo) {
      try {
        localStorage.setItem(DEMO_KEY, JSON.stringify(data));
      } catch {
        setError(
          "Browser storage is full or unavailable. Demo changes may not persist.",
        );
      }
    }
  }, [data, user.demo]);

  // Update only one database record, not the entire user data tree.
  async function write(collection, id, value, method = "PUT") {
    if (saving || loading || loadFailed) return false;
    setSaving(true);
    setError("");
    try {
      const path = id ? `${collection}/${id}` : collection;
      if (!user.demo) {
        const token = await getToken();
        await databaseRequest(user.uid, token, path, method, value);
      }
      setData((previous) => {
        if (!id) return { ...previous, [collection]: value };
        const items = { ...previous[collection] };
        if (method === "DELETE") delete items[id];
        else items[id] = value;
        return { ...previous, [collection]: items };
      });
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  const jobs = Object.entries(data.jobs).map(([id, job]) => ({ ...job, id }));

  function saveJob(form, id = crypto.randomUUID()) {
    // The Firebase key is stored separately from the application fields.
    const { id: ignored, ...job } = form;
    return write("jobs", id, job);
  }

  function updateStatus(job, status) {
    return saveJob({ ...job, status }, job.id);
  }

  const value = {
    jobs,
    profile: data.profile,
    checklist: data.checklist,
    prepared: data.prepared,
    loading,
    saving,
    error,
    loadFailed,
    clearError: () => setError(""),
    retry: () => setReload((previous) => previous + 1),
    saveJob,
    updateStatus,
    deleteJob: (id) => write("jobs", id, null, "DELETE"),
    saveProfile: (profile) => write("profile", null, profile),
    toggleChecklist: (id, checked) => write("checklist", id, checked),
    togglePrepared: (id, checked) => write("prepared", id, checked),
    resetDemo: () => {
      if (user.demo) {
        const fresh = createDemoData();
        setData(fresh);
        return fresh.profile;
      }
      return data.profile;
    },
  };
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}
