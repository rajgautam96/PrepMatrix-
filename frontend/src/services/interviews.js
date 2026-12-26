import { api, connected, readLocal, writeLocal } from "./api";
const key = "prepmatrix-interviews";
export async function listSessions() {
  return connected ? api("/interviews") : readLocal(key, []);
}
export async function schedule(data) {
  if (connected)
    return api("/interviews", { method: "POST", body: JSON.stringify(data) });
  const item = {
    ...data,
    id: crypto.randomUUID(),
    room: crypto.randomUUID(),
    status: "SCHEDULED",
  };
  writeLocal(key, [item, ...(await listSessions())]);
  return item;
}
export async function cancel(id) {
  if (connected)
    return api("/interviews/" + id + "/cancel", { method: "PATCH" });
  writeLocal(
    key,
    (await listSessions()).map((s) =>
      s.id === id ? { ...s, status: "CANCELLED" } : s,
    ),
  );
}
export async function review(data) {
  if (connected)
    return api("/ai/review", { method: "POST", body: JSON.stringify(data) });
  const words = data.answer.trim().split(/\s+/).filter(Boolean).length;
  return {
    source: "Offline practice rubric",
    answer:
      words < 20
        ? "Add more detail: explain the approach, trade-offs, and a concrete example."
        : "Good start. Check whether your response states the problem, explains your reasoning, includes a concrete example, and discusses edge cases. Verify time and space complexity where applicable.",
  };
}
export function saveReport(r) {
  if (connected) return;
  const reports = readLocal("prep-reports", []);
  writeLocal("prep-reports", [
    { ...r, date: new Date().toISOString() },
    ...reports,
  ]);
}

export async function listReports() {
  return connected ? api("/reports") : readLocal("prep-reports", []);
}
