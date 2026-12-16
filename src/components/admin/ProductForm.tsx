"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useState, type ChangeEvent, type FormEvent } from "react";
import { saveProduct, type ProductFormState } from "@/app/admin/(dashboard)/products/actions";
import { formatLensOptions } from "@/lib/pricing";
import { shrinkImage } from "@/lib/shrink-image";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { CATEGORIES, type Product } from "@/lib/types";

const MAX_IMAGES = 8;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function ProductForm({ product, uploadsEnabled }: { product?: Product; uploadsEnabled: boolean }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProduct, {});
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fe = state.fieldErrors ?? {};

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    data.set("images", JSON.stringify(images));
    // A transition (rather than <form action>) keeps what was typed if there's an error.
    startTransition(() => action(data));
  }

  async function onFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    setUploadError(null);
    if (files.length === 0) return;
    if (images.length + files.length > MAX_IMAGES) {
      setUploadError(`You can add up to ${MAX_IMAGES} photos per product.`);
      return;
    }

    setUploading(true);
    const supabase = createBrowserSupabase();
    try {
      for (const file of files) {
        if (!IMAGE_TYPES.includes(file.type)) throw new Error(`“${file.name}” isn't a JPG, PNG or WebP photo.`);
        const small = await shrinkImage(file, { maxSide: 1600, type: "image/webp", quality: 0.85 });
        if (small.size > MAX_UPLOAD_BYTES) throw new Error(`“${file.name}” is too large even after resizing.`);
        const ext = small.type === "image/webp" ? "webp" : small.type === "image/png" ? "png" : "jpg";
        const path = `${crypto.randomUUID()}.${ext}`;
        const bucket = supabase.storage.from("product-images");
        const { error } = await bucket.upload(path, small, {
          contentType: small.type,
          cacheControl: "31536000",
          upsert: false,
        });
        if (error) throw new Error(`Upload failed: ${error.message}`);
        const url = bucket.getPublicUrl(path).data.publicUrl;
        setImages((prev) => [...prev, url]);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  const move = (i: number) => setImages((prev) => [prev[i], ...prev.filter((_, j) => j !== i)]);
  const remove = (i: number) => setImages((prev) => prev.filter((_, j) => j !== i));

  const err = (name: string) =>
    fe[name] ? (
      <span className="field-error" id={`${name}-error`}>
        {fe[name]}
      </span>
    ) : null;
  const invalid = (name: string) =>
    fe[name] ? { "aria-invalid": true as const, "aria-describedby": `${name}-error` } : {};

  return (
    <form onSubmit={onSubmit} noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}
      {state.error && (
        <p className="notice notice-error" role="alert" style={{ marginBottom: "1.2rem" }}>
          {state.error}
        </p>
      )}

      <div className="admin-form-grid">
        <div>
          <section className="admin-card form">
            <h2>Details</h2>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" type="text" defaultValue={product?.name} required {...invalid("name")} />
              {err("name")}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="category">Category</label>
                <select id="category" name="category" defaultValue={product?.category ?? "frames"} {...invalid("category")}>
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
                {err("category")}
              </div>
              <div className="form-group">
                <label htmlFor="slug">Web address</label>
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  defaultValue={product?.slug}
                  placeholder="Made from the name if left empty"
                  {...invalid("slug")}
                />
                {err("slug") ?? <span className="hint">eyeambassadorsclinic.com/products/…</span>}
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows={6}
                defaultValue={product?.description}
                {...invalid("description")}
              />
              {err("description")}
            </div>
          </section>

          <section className="admin-card form">
            <h2>Lens options</h2>
            <p className="hint">
              For frames: one option per line as <code>Name | extra price | rx</code>. Add <code>rx</code> when the
              option is made to the customer&apos;s prescription. Leave empty for products sold as they are.
            </p>
            <div className="form-group">
              <label htmlFor="lens_options">Options</label>
              <textarea
                id="lens_options"
                name="lens_options"
                rows={5}
                defaultValue={product ? formatLensOptions(product.lens_options) : ""}
                placeholder={"Frame only (no lenses) | 0\nSingle-vision lenses | 15000 | rx\nBlue-light lenses | 22000 | rx"}
                style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.85rem" }}
                {...invalid("lens_options")}
              />
              {err("lens_options")}
            </div>
          </section>

          <section className="admin-card form">
            <h2>Photos</h2>
            {images.length > 0 ? (
              <ul className="image-list" aria-label="Product photos">
                {images.map((url, i) => (
                  <li key={url} className="image-item">
                    <div className="img">
                      <Image src={url} alt={`Photo ${i + 1}`} fill sizes="120px" />
                    </div>
                    <div className="image-actions">
                      {i === 0 ? (
                        <span className="hint">Main photo</span>
                      ) : (
                        <button type="button" onClick={() => move(i)}>
                          Make main
                        </button>
                      )}
                      <button type="button" onClick={() => remove(i)} className="danger">
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="hint">No photos yet. The clinic logo is shown until you add one.</p>
            )}
            {uploadsEnabled ? (
              <div className="form-group">
                <label htmlFor="photos">Add photos</label>
                <input
                  id="photos"
                  type="file"
                  accept={IMAGE_TYPES.join(",")}
                  multiple
                  onChange={onFiles}
                  disabled={uploading || images.length >= MAX_IMAGES}
                />
                <span className="hint">
                  {uploading
                    ? "Uploading…"
                    : `JPG, PNG or WebP. Square photos on a plain background look best. Up to ${MAX_IMAGES} photos.`}
                </span>
              </div>
            ) : (
              <p className="hint">Connect Supabase to upload photos.</p>
            )}
            {(uploadError || fe.images) && (
              <p className="notice notice-error" role="alert">
                {uploadError ?? fe.images}
              </p>
            )}
          </section>
        </div>

        <div>
          <section className="admin-card form">
            <h2>Price &amp; stock</h2>
            <div className="form-group">
              <label htmlFor="price">Price (₦)</label>
              <input
                id="price"
                name="price"
                type="text"
                inputMode="numeric"
                defaultValue={product?.price}
                required
                {...invalid("price")}
              />
              {err("price") ?? <span className="hint">For frames, the frame-only price.</span>}
            </div>
            <div className="form-group">
              <label htmlFor="compare_at_price">Was price (₦, optional)</label>
              <input
                id="compare_at_price"
                name="compare_at_price"
                type="text"
                inputMode="numeric"
                defaultValue={product?.compare_at_price ?? ""}
                {...invalid("compare_at_price")}
              />
              {err("compare_at_price") ?? <span className="hint">Shows the product as on sale.</span>}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="stock">In stock</label>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  min={0}
                  step={1}
                  defaultValue={product?.stock ?? 0}
                  {...invalid("stock")}
                />
                {err("stock")}
              </div>
              <div className="form-group">
                <label htmlFor="sort_order">Display order</label>
                <input
                  id="sort_order"
                  name="sort_order"
                  type="number"
                  min={0}
                  step={1}
                  defaultValue={product?.sort_order ?? 100}
                  {...invalid("sort_order")}
                />
                {err("sort_order") ?? <span className="hint">Lower shows first.</span>}
              </div>
            </div>
          </section>

          <section className="admin-card form">
            <h2>Visibility</h2>
            <label className="checkbox">
              <input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} />
              <span>
                Show in the shop
                <span className="hint">Untick to hide it without deleting it.</span>
              </span>
            </label>
            <label className="checkbox">
              <input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false} />
              <span>
                Feature on the home page
                <span className="hint">Up to four featured products are shown.</span>
              </span>
            </label>
            <label className="checkbox">
              <input
                type="checkbox"
                name="requires_prescription"
                defaultChecked={product?.requires_prescription ?? false}
              />
              <span>
                Always needs a prescription
                <span className="hint">For contact lenses. Customers must provide one at checkout.</span>
              </span>
            </label>
          </section>

          <div className="admin-actions">
            <button type="submit" className="btn-navy" disabled={pending || uploading}>
              {pending ? "Saving…" : product ? "Save changes" : "Add product"}
            </button>
            <Link href="/admin/products" className="btn-ghost">
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
