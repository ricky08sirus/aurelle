"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Banner = {
  id: string;
  image_url: string;
  mobile_image_url: string | null;
  video_url: string | null;
  alt: string;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
};

const API = "/api/admin/banners";
const MAX_IMAGE_MB = 5;
const MAX_VIDEO_MB = 10;

async function call(url: string, init?: RequestInit) {
  const res = await fetch(url, { credentials: "include", ...init });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(typeof e.detail === "string" ? e.detail : `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

const field = "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm";
const label = "text-sm font-medium text-neutral-700";
const hint = "mt-1 block text-xs font-normal text-neutral-500";
const btn =
  "inline-flex h-9 items-center rounded-lg border border-neutral-300 bg-white px-3 text-sm hover:bg-neutral-50 disabled:opacity-40";

function BannerForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial?: Banner;
  onSaved: (message: string) => void;
  onCancel?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError("");
    const fd = new FormData(form);

    for (const name of ["file", "mobile_file", "video_file"]) {
      const f = fd.get(name);
      if (f instanceof File && f.size === 0) fd.delete(name);
    }
    const tooBig = (name: string, mb: number) => {
      const f = fd.get(name);
      return f instanceof File && f.size > mb * 1024 * 1024;
    };
    if (tooBig("file", MAX_IMAGE_MB) || tooBig("mobile_file", MAX_IMAGE_MB)) {
      setError(`Images must be under ${MAX_IMAGE_MB} MB. Save them as WebP or JPEG to make them smaller.`);
      return;
    }
    if (tooBig("video_file", MAX_VIDEO_MB)) {
      setError(`Video must be under ${MAX_VIDEO_MB} MB. Shorten or compress it (for example with HandBrake).`);
      return;
    }

    fd.set("is_active", String(fd.get("is_active") === "on"));
    if (initial) {
      fd.set("remove_video", String(fd.get("remove_video") === "on"));
      fd.set("remove_mobile", String(fd.get("remove_mobile") === "on"));
    }

    setBusy(true);
    try {
      await call(initial ? `${API}/${initial.id}` : API, {
        method: initial ? "PUT" : "POST",
        body: fd,
      });
      if (!initial) form.reset();
      onSaved(initial ? "Banner updated." : "Banner uploaded. It is now last in the list.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-xl border border-neutral-200 bg-white p-4 sm:grid-cols-2">
      <label className={label}>
        Main image{initial ? " (leave empty to keep the current one)" : " *"}
        <input name="file" type="file" accept="image/jpeg,image/png,image/webp" required={!initial} className={field} />
        <span className={hint}>Wide image, 1920×720 px. Also shown while the video loads.</span>
      </label>

      <label className={label}>
        Video (optional)
        <input name="video_file" type="file" accept="video/mp4,video/webm" className={field} />
        <span className={hint}>
          MP4 or WebM, up to {MAX_VIDEO_MB} MB, about 5 seconds. Plays muted on a loop on desktop and tablet.
        </span>
        {initial?.video_url && (
          <span className="mt-2 flex items-center gap-2 text-xs font-normal">
            <input name="remove_video" type="checkbox" /> Remove the current video
          </span>
        )}
      </label>

      <label className={label}>
        Phone image (optional)
        <input name="mobile_file" type="file" accept="image/jpeg,image/png,image/webp" className={field} />
        <span className={hint}>
          1200×900 px. Phones use this automatically. Without it, phones show the main image, which may be cropped.
        </span>
        {initial?.mobile_image_url && (
          <span className="mt-2 flex items-center gap-2 text-xs font-normal">
            <input name="remove_mobile" type="checkbox" /> Remove the current phone image
          </span>
        )}
      </label>

      <label className={label}>
        Description (optional)
        <input
          name="alt"
          defaultValue={initial?.alt ?? ""}
          maxLength={200}
          placeholder="e.g. Aurelle Diwali sale: up to 50% off on protein powders"
          className={field}
        />
        <span className={hint}>
          Helps screen readers and Google. If you leave it empty, &quot;Aurelle banner&quot; is used.
        </span>
      </label>

      <label className={label}>
        Page to open when clicked (optional)
        <input name="link_url" defaultValue={initial?.link_url ?? ""} placeholder="/products" className={field} />
      </label>

      <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 sm:pt-6">
        <input name="is_active" type="checkbox" defaultChecked={initial?.is_active ?? true} />
        Show on homepage
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-600 sm:col-span-2">
          {error}
        </p>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <button
          disabled={busy}
          className="inline-flex h-10 items-center rounded-lg bg-navy px-5 text-sm font-medium text-white hover:bg-navy-dark disabled:opacity-50"
        >
          {busy ? "Saving… please wait" : initial ? "Save changes" : "Upload banner"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={busy} className={btn}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export function BannerManager() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<string | null>(null);

  const flash = useCallback((message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 4000);
  }, []);

  const load = useCallback(async () => {
    try {
      setBanners(await call(API));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load banners");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(b: Banner) {
    if (!confirm("Delete this banner and its image/video? This cannot be undone.")) return;
    try {
      await call(`${API}/${b.id}`, { method: "DELETE" });
      flash("Banner deleted.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  async function toggle(b: Banner) {
    const fd = new FormData();
    fd.set("is_active", String(!b.is_active));
    try {
      await call(`${API}/${b.id}`, { method: "PUT", body: fd });
      flash(b.is_active ? "Banner hidden from the homepage." : "Banner is now visible.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= banners.length) return;
    const next = [...banners];
    [next[index], next[target]] = [next[target], next[index]];
    setBanners(next);
    try {
      await call(`${API}/reorder`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next.map((b) => b.id)),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change the order");
      load();
    }
  }

  const visibleCount = banners.filter((b) => b.is_active).length;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl text-navy">Homepage banners</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Visible banners rotate automatically every 5 seconds, in the order shown below. Changes appear on the
            homepage within about 30 seconds. We recommend 3 to 5 banners.
          </p>
        </div>
        <Link href="/" target="_blank" className={btn}>
          View homepage
        </Link>
      </header>

      {notice && (
        <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
          {notice}
        </p>
      )}

      <section>
        <h2 className="mb-2 text-sm font-semibold text-neutral-900">Add a banner</h2>
        <BannerForm
          onSaved={(m) => {
            flash(m);
            load();
          }}
        />
      </section>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-neutral-900">
          Current banners ({visibleCount} visible of {banners.length})
        </h2>
        {loading && <p className="text-sm text-neutral-500">Loading…</p>}
        {!loading && banners.length === 0 && (
          <p className="text-sm text-neutral-500">No banners yet. Until you add one, the default banners are shown.</p>
        )}
        {banners.map((b, i) => (
          <div key={b.id} className="rounded-xl border border-neutral-200 bg-white p-3">
            {editing === b.id ? (
              <BannerForm
                initial={b}
                onCancel={() => setEditing(null)}
                onSaved={(m) => {
                  setEditing(null);
                  flash(m);
                  load();
                }}
              />
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.image_url}
                  alt={b.alt}
                  className={`h-24 w-full rounded-lg object-cover sm:w-64 ${b.is_active ? "" : "opacity-40"}`}
                />
                <div className="flex-1 text-sm">
                  <p className="font-medium text-neutral-900">
                    {i + 1}. {b.alt || "Banner"}
                  </p>
                  <p className="mt-1 flex flex-wrap gap-x-2 text-neutral-500">
                    <span>{b.is_active ? "Visible" : "Hidden"}</span>
                    {b.video_url && <span>· Video</span>}
                    {b.mobile_image_url && <span>· Phone image</span>}
                    <span>· Link: {b.link_url ?? "none"}</span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => move(i, -1)} disabled={i === 0} className={btn} aria-label="Move up">
                      ↑
                    </button>
                    <button
                      onClick={() => move(i, 1)}
                      disabled={i === banners.length - 1}
                      className={btn}
                      aria-label="Move down"
                    >
                      ↓
                    </button>
                    <button onClick={() => setEditing(b.id)} className={btn}>
                      Edit / replace
                    </button>
                    <button onClick={() => toggle(b)} className={btn}>
                      {b.is_active ? "Hide" : "Show"}
                    </button>
                    <button onClick={() => remove(b)} className={`${btn} border-red-300 text-red-600 hover:bg-red-50`}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}