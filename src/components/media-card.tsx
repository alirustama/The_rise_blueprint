import Image from "next/image";
import type { MediaItem, MediaType } from "@prisma/client";

export function MediaCard({ item }: { item: Pick<MediaItem, "id" | "title" | "description" | "mediaType" | "mediaUrl" | "imageUrl"> }) {
  return (
    <article className="media-card">
      <a className="media-card-image" href={item.mediaUrl} target="_blank" rel="noopener noreferrer" aria-label={`${item.mediaType === "PODCAST" ? "Listen to" : "Watch"} ${item.title}`}>
        {item.imageUrl ? <Image src={item.imageUrl} alt="" fill sizes="(max-width: 700px) 100vw, 33vw" unoptimized /> : <span aria-hidden="true">{item.mediaType === "PODCAST" ? "◖))" : "▶"}</span>}
        <span className="media-type-label">{mediaLabels[item.mediaType]}</span>
      </a>
      <div className="media-card-copy"><h3>{item.title}</h3><p>{item.description}</p><a className="section-link" href={item.mediaUrl} target="_blank" rel="noopener noreferrer">{item.mediaType === "PODCAST" ? "Listen" : "Watch"} <span aria-hidden="true">↗</span></a></div>
    </article>
  );
}

export const mediaLabels: Record<MediaType, string> = {
  PODCAST: "Podcast",
  VIDEO: "Video",
};
