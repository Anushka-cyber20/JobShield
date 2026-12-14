const HISTORY_KEY = 'trustletter_ai_history_v1';
const LAST_RESULT_KEY = 'trustletter_ai_last_result_v1';
const MAX_HISTORY_ITEMS = 50;

export function getAnalysisHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAnalysisToHistory(record) {
  const history = getAnalysisHistory();
  const entry = {
    id:
      record.id ||
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
    ...record,
  };
  const updated = [entry, ...history.filter((item) => item.id !== entry.id)].slice(
    0,
    MAX_HISTORY_ITEMS
  );
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  localStorage.setItem(LAST_RESULT_KEY, JSON.stringify(entry));
  return entry;
}

export function getLastAnalysisResult() {
  try {
    const raw = localStorage.getItem(LAST_RESULT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getAnalysisById(id) {
  if (!id) return getLastAnalysisResult();
  const history = getAnalysisHistory();
  return history.find((item) => item.id === id) || getLastAnalysisResult();
}

export function deleteHistoryItem(id) {
  const updated = getAnalysisHistory().filter((item) => item.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export function clearAnalysisHistory() {
  localStorage.removeItem(HISTORY_KEY);
  localStorage.removeItem(LAST_RESULT_KEY);
  return [];
}

export function computeSessionStats(history = getAnalysisHistory()) {
  return history.reduce(
    (acc, item) => {
      acc.total += 1;
      const cls = item?.analysis?.classification;
      if (cls === 'Genuine') acc.genuine += 1;
      else if (cls === 'Fake') acc.fake += 1;
      else if (cls === 'Suspicious') acc.suspicious += 1;
      else acc.uncertain += 1;
      return acc;
    },
    { total: 0, genuine: 0, fake: 0, suspicious: 0, uncertain: 0 }
  );
}
