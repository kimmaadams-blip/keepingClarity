import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CalendarDays, HeartPulse, Shield, NotebookPen, TriangleAlert, Download } from "lucide-react";

const redFlags = [
  "Did they deny something you clearly remember?",
  "Did you feel confused after the conversation?",
  "Was there a sudden story change or contradiction?",
  "Did they blame you for bringing up a concern?",
  "Did they become unusually vague about plans or timing?",
  "Did you feel pressured to drop the topic quickly?",
];

const groundingPrompts = [
  "What happened, using only observable facts?",
  "What exact words were said, as close as you can remember?",
  "How did your body feel in the moment?",
  "What explanation did they give?",
  "What boundary of yours felt crossed, if any?",
  "What support do you need right now?",
];

function scoreEntry(entry) {
  let score = 0;
  if (entry.confused) score += 2;
  if (entry.storyChanged) score += 3;
  if (entry.blameShifted) score += 2;
  if (entry.vaguePlans) score += 2;
  if (entry.pressuredDrop) score += 2;
  if (entry.boundaryCrossed) score += 2;
  return score;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr + "T12:00:00").toLocaleDateString();
}

export default function ClarityJournalApp() {
  const [entries, setEntries] = useState([
    {
      id: 1,
      date: new Date().toISOString().slice(0, 10),
      title: "Felt uneasy after a conversation",
      facts: "They said they were too busy to talk, then later said they had been out with coworkers.",
      exactWords: "You're overthinking it. I already told you I was busy.",
      feelings: "Confused, tight chest, second-guessing myself.",
      boundary: "I want direct answers when plans change.",
      support: "Take a walk and talk to a trusted friend.",
      confused: true,
      storyChanged: true,
      blameShifted: true,
      vaguePlans: true,
      pressuredDrop: false,
      boundaryCrossed: true,
    },
  ]);

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    title: "",
    facts: "",
    exactWords: "",
    feelings: "",
    boundary: "",
    support: "",
    confused: false,
    storyChanged: false,
    blameShifted: false,
    vaguePlans: false,
    pressuredDrop: false,
    boundaryCrossed: false,
  });

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));

  const entriesByDate = useMemo(() => {
    return entries.reduce((acc, entry) => {
      acc[entry.date] = acc[entry.date] || [];
      acc[entry.date].push(entry);
      return acc;
    }, {});
  }, [entries]);

  const selectedEntries = entriesByDate[selectedDate] || [];

  const weeklyInsight = useMemo(() => {
    const recent = [...entries].slice(-7);
    if (!recent.length) return "No patterns yet. Keep logging what you observe and how it affected you.";
    const totals = recent.map(scoreEntry);
    const avg = totals.reduce((a, b) => a + b, 0) / totals.length;

    if (avg >= 7) {
      return "Recent entries show repeated confusion, contradictions, or pressure to drop concerns. Consider discussing this with a trusted person, therapist, advocate, or support line.";
    }
    if (avg >= 4) {
      return "There are some recurring stress signals in recent entries. Watch for repeated story changes, blame shifting, or vague explanations over time.";
    }
    return "Recent entries show lighter concern signals. Continue documenting facts and how situations affect your sense of safety and clarity.";
  }, [entries]);

  const addEntry = () => {
    if (!form.title.trim() || !form.facts.trim()) return;
    setEntries((prev) => [
      {
        ...form,
        id: Date.now(),
      },
      ...prev,
    ]);
    setSelectedDate(form.date);
    setForm({
      date: new Date().toISOString().slice(0, 10),
      title: "",
      facts: "",
      exactWords: "",
      feelings: "",
      boundary: "",
      support: "",
      confused: false,
      storyChanged: false,
      blameShifted: false,
      vaguePlans: false,
      pressuredDrop: false,
      boundaryCrossed: false,
    });
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clarity-journal-entries.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const checkbox = (key, label) => (
    <label className="flex items-center gap-2 rounded-xl border p-3 text-sm">
      <input
        type="checkbox"
        checked={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
      />
      <span>{label}</span>
    </label>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Keeping Clarity</h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">
              A private space to keep your truth intact. Log moments, notice patterns, and hold onto clarity when things start to feel confusing or distorted.
            </p>
          </div>
          <Button onClick={exportJson} className="rounded-2xl">
            <Download className="mr-2 h-4 w-4" /> Export entries
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="rounded-3xl shadow-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <NotebookPen className="h-5 w-5" /> New entry
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">Date</label>
                  <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium">Title</label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="What happened?" />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Observable facts</label>
                <Textarea value={form.facts} onChange={(e) => setForm({ ...form, facts: e.target.value })} placeholder="Stick to what you saw, heard, or can verify." className="min-h-[90px]" />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Exact words or phrases</label>
                <Textarea value={form.exactWords} onChange={(e) => setForm({ ...form, exactWords: e.target.value })} placeholder="Write the words as closely as you remember them." className="min-h-[90px]" />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium">How it felt</label>
                  <Textarea value={form.feelings} onChange={(e) => setForm({ ...form, feelings: e.target.value })} placeholder="Confused, numb, panicked..." className="min-h-[100px]" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium">Boundary or value affected</label>
                  <Textarea value={form.boundary} onChange={(e) => setForm({ ...form, boundary: e.target.value })} placeholder="What mattered to you here?" className="min-h-[100px]" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium">Support plan</label>
                  <Textarea value={form.support} onChange={(e) => setForm({ ...form, support: e.target.value })} placeholder="Who will you talk to, or what will help?" className="min-h-[100px]" />
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm font-medium">Reflection signals</p>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {checkbox("confused", "I left feeling confused")}
                  {checkbox("storyChanged", "Their story changed")}
                  {checkbox("blameShifted", "They shifted blame onto me")}
                  {checkbox("vaguePlans", "They were unusually vague")}
                  {checkbox("pressuredDrop", "I felt pushed to drop it")}
                  {checkbox("boundaryCrossed", "A boundary felt crossed")}
                </div>
              </div>

              <Button onClick={addEntry} className="rounded-2xl">Save entry</Button>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="rounded-3xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <CalendarDays className="h-5 w-5" /> Calendar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
                <div className="rounded-2xl border p-4 text-sm text-slate-600">
                  <div className="font-medium text-slate-900">{formatDate(selectedDate)}</div>
                  <div className="mt-1">{selectedEntries.length} entr{selectedEntries.length === 1 ? "y" : "ies"} logged</div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <TriangleAlert className="h-5 w-5" /> Pattern snapshot
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-700">{weeklyInsight}</p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Shield className="h-5 w-5" /> Grounding prompts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-700">
                  {groundingPrompts.map((prompt) => (
                    <li key={prompt} className="rounded-2xl border p-3">{prompt}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="rounded-3xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <HeartPulse className="h-5 w-5" /> Red flag checklist
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-700">
                  {redFlags.map((flag) => (
                    <li key={flag} className="rounded-2xl border p-3">{flag}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="rounded-3xl shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">Entries for {formatDate(selectedDate)}</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedEntries.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-6 text-sm text-slate-500">
                Nothing logged for this date yet.
              </div>
            ) : (
              <div className="grid gap-4">
                {selectedEntries.map((entry) => (
                  <div key={entry.id} className="rounded-3xl border p-5">
                    <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">{entry.title}</h3>
                        <p className="text-xs uppercase tracking-wide text-slate-500">{formatDate(entry.date)}</p>
                      </div>
                      <div className="rounded-full border px-3 py-1 text-xs font-medium">
                        Reflection score: {scoreEntry(entry)}
                      </div>
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Facts</p>
                        <p className="mt-1 text-sm text-slate-700">{entry.facts || "-"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Exact words</p>
                        <p className="mt-1 text-sm text-slate-700">{entry.exactWords || "-"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Feelings</p>
                        <p className="mt-1 text-sm text-slate-700">{entry.feelings || "-"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Boundary</p>
                        <p className="mt-1 text-sm text-slate-700">{entry.boundary || "-"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Support plan</p>
                        <p className="mt-1 text-sm text-slate-700">{entry.support || "-"}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Signals</p>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {[
                            entry.confused && "Confused",
                            entry.storyChanged && "Story changed",
                            entry.blameShifted && "Blame shifted",
                            entry.vaguePlans && "Vague plans",
                            entry.pressuredDrop && "Pressured to drop it",
                            entry.boundaryCrossed && "Boundary crossed",
                          ]
                            .filter(Boolean)
                            .map((item) => (
                              <span key={item} className="rounded-full border px-2 py-1 text-xs">{item}</span>
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
