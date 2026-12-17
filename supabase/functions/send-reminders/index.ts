// Level Up — sends due reminders as push notifications.
// Deploy as a Supabase Edge Function named "send-reminders" and call it every 5 minutes (README step 6).
// Needs secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_EMAIL, CRON_SECRET.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
webpush.setVapidDetails(
  "mailto:" + (Deno.env.get("VAPID_EMAIL") ?? "admin@example.com"),
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function localNow(tz: string, now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short",
  }).formatToParts(now);
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { date: `${g("year")}-${g("month")}-${g("day")}`, min: (Number(g("hour")) % 24) * 60 + Number(g("minute")), dow: DAYS.indexOf(g("weekday")) };
}

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== Deno.env.get("CRON_SECRET")) return new Response("forbidden", { status: 403 });
  const now = new Date();
  const { data: rems, error } = await sb.from("reminders").select("id,user_id,title,time,days,tz,last_sent_on").eq("enabled", true);
  if (error) return new Response(error.message, { status: 500 });
  let sent = 0;
  for (const r of rems ?? []) {
    let L;
    try { L = localNow(r.tz || "Asia/Kolkata", now); } catch { L = localNow("Asia/Kolkata", now); }
    const [h, m] = String(r.time).split(":").map(Number);
    const late = L.min - (h * 60 + m);
    if (!r.days.includes(L.dow) || late < 0 || late > 20 || r.last_sent_on === L.date) continue;
    await sb.from("reminders").update({ last_sent_on: L.date }).eq("id", r.id);
    const { data: subs } = await sb.from("push_subs").select("endpoint,sub").eq("user_id", r.user_id);
    for (const s of subs ?? []) {
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ title: "Level Up", body: r.title, tag: r.id }));
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await sb.from("push_subs").delete().eq("endpoint", s.endpoint);
      }
    }
  }
  return new Response(JSON.stringify({ sent }), { headers: { "content-type": "application/json" } });
});
