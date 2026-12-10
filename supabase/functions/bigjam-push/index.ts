// Big Jam : envoie une notification à chaque nouveau morceau.
// Les clés VAPID sont créées au premier appel et rangées dans la table bigjam_secret.
import * as webpush from "jsr:@negrel/webpush@0.5.0";
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://oliv74frouze.github.io/bigjam-playlist/";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
let server: webpush.ApplicationServer | null = null;
let publicKey = "";

async function ready() {
  if (server) return;
  const got = await db.from("bigjam_secret").select("val").eq("id", "vapid").maybeSingle();
  if (got.error) throw got.error;
  let exported = got.data?.val;
  if (!exported) {
    exported = await webpush.exportVapidKeys(await webpush.generateVapidKeys({ extractable: true }));
    const ins = await db.from("bigjam_secret").insert({ id: "vapid", val: exported });
    if (ins.error) {
      const again = await db.from("bigjam_secret").select("val").eq("id", "vapid").single();
      if (again.error) throw again.error;
      exported = again.data.val;
    }
  }
  const keys = await webpush.importVapidKeys(exported, { extractable: false });
  publicKey = await webpush.exportApplicationServerKey(keys);
  server = await webpush.ApplicationServer.new({ contactInformation: SITE, vapidKeys: keys });
}

const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
const norm = (s: string) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    await ready();
    const b = await req.json().catch(() => ({}));

    if (b.action === "key") return json({ key: publicKey });

    if (b.action === "subscribe") {
      const s = b.sub || {};
      if (!/^https:\/\//.test(s.endpoint || "") || !s.keys?.p256dh || !s.keys?.auth) return json({ error: "abonnement invalide" }, 400);
      const r = await db.from("bigjam_push").upsert({
        endpoint: s.endpoint,
        sub: { endpoint: s.endpoint, keys: { p256dh: String(s.keys.p256dh), auth: String(s.keys.auth) } },
        name: String(b.name || "").slice(0, 40),
      });
      if (r.error) throw r.error;
      return json({ ok: true });
    }

    if (b.action === "unsubscribe") {
      await db.from("bigjam_push").delete().eq("endpoint", String(b.endpoint || ""));
      return json({ ok: true });
    }

    if (b.action === "notify") {
      const got = await db.from("bigjam_songs").select("id,title,proposed_by,soiree,created").eq("id", String(b.song || "")).maybeSingle();
      if (got.error) throw got.error;
      const song = got.data;
      if (!song) return json({ error: "morceau introuvable" }, 404);
      if (Math.abs(Date.now() - Number(song.created)) > 15 * 60 * 1000) return json({ skipped: "ancien" });
      const once = await db.from("bigjam_notified").insert({ song: song.id });
      if (once.error) return json({ skipped: "déjà envoyé" });
      const so = await db.from("bigjam_soirees").select("name").eq("id", song.soiree).maybeSingle();
      const subs = await db.from("bigjam_push").select("endpoint,sub,name");
      if (subs.error) throw subs.error;
      const payload = JSON.stringify({
        title: "Big Jam : nouveau morceau" + (so.data?.name ? " (" + so.data.name + ")" : ""),
        body: song.title + (song.proposed_by ? ", proposé par " + song.proposed_by : ""),
        url: SITE,
        tag: "song-" + song.id,
      });
      let sent = 0, gone = 0, failed = 0;
      await Promise.all((subs.data || [])
        .filter((s) => !song.proposed_by || norm(s.name) !== norm(song.proposed_by))
        .map(async (s) => {
          try {
            await server!.subscribe(s.sub).pushTextMessage(payload, { ttl: 86400, urgency: webpush.Urgency.High });
            sent++;
          } catch (e) {
            const st = e instanceof webpush.PushMessageError ? e.response.status : 0;
            if (st === 404 || st === 410) { gone++; await db.from("bigjam_push").delete().eq("endpoint", s.endpoint); }
            else { failed++; console.error("push", st, String(e)); }
          }
        }));
      return json({ sent, gone, failed });
    }

    return json({ error: "action inconnue" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
