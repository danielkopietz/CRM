"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

export type DealImageSummary = { id: string; field: string; name: string };

export function DealImageField({ images, uploadAction, deleteAction }: {
  images: DealImageSummary[];
  uploadAction: (formData: FormData) => Promise<void>;
  deleteAction: (id: string) => Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLButtonElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  function submit(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files);
    if (list.length > 5 || list.some((file) => !["image/png", "image/jpeg", "image/gif", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) ||
      list.reduce((sum, file) => sum + file.size, 0) > 7 * 1024 * 1024) {
      setError("PNG, JPEG, GIF oder WebP; maximal 5 Bilder, 5 MB je Bild und 7 MB insgesamt.");
      return;
    }
    setError("");
    if (inputRef.current) {
      const transfer = new DataTransfer();
      list.forEach((file) => transfer.items.add(file));
      inputRef.current.files = transfer.files;
      uploadRef.current?.form?.requestSubmit(uploadRef.current);
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    submit(event.dataTransfer.files);
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) { submit(event.target.files); }

  return (
    <div className="min-w-0 space-y-2">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {images.map((image) => (
          <div key={image.id} className="relative min-w-0 overflow-hidden rounded-md border border-[#e4ddd2] bg-white">
            <a href={`/api/deal-images/${image.id}`} target="_blank" rel="noopener noreferrer" title={image.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/deal-images/${image.id}`} alt={image.name} className="h-28 w-full object-contain" />
            </a>
            <div className="flex items-center justify-between gap-1 border-t border-[#e4ddd2] px-2 py-1">
              <span className="truncate text-xs" title={image.name}>{image.name}</span>
              <button type="submit" formAction={deleteAction.bind(null, image.id)} aria-label={`${image.name} entfernen`} title="Bild entfernen" className="shrink-0 text-rose-700"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>
      <div onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop}
        className={`rounded-md border border-dashed p-3 text-center text-sm ${dragging ? "border-[#4f6138] bg-[#efeee5]" : "border-[#ded4c6] bg-[#faf8f3]"}`}>
        <ImagePlus size={19} className="mx-auto mb-1 text-[#4f6138]" />
        <span>Bilder hier ablegen oder </span>
        <button type="button" onClick={() => inputRef.current?.click()} className="font-semibold text-[#4f6138] underline">Bilder auswählen</button>
        <input ref={inputRef} name="images" type="file" accept="image/png,image/jpeg,image/gif,image/webp" multiple onChange={onChange} className="sr-only" tabIndex={-1} />
        <button ref={uploadRef} type="submit" formAction={uploadAction} className="hidden" tabIndex={-1}>Hochladen</button>
      </div>
      {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
    </div>
  );
}
