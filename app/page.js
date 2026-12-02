import { existsSync } from "node:fs";
import { join } from "node:path";
import Portfolio from "../components/Portfolio";
import { featuredCases, heroTopics, jobs, projects } from "../lib/data";

const exists = (image) => existsSync(join(process.cwd(), "public", image));

export default function Page() {
  const galleryIds = new Set([
    ...featuredCases.map(({ id }) => id),
    ...heroTopics.map(({ projectId }) => projectId),
  ]);
  const galleries = Object.fromEntries(projects
    .filter(({ id }) => galleryIds.has(id))
    .map(({ id, images }) => [id, images.filter(exists)]));

  // Foto untuk Journal: hanya yang benar-benar ada di folder public/
  const journalPhotos = {
    ...Object.fromEntries(jobs.map(({ id, images = [] }) => [`job:${id}`, images.filter(exists)])),
    ...Object.fromEntries(projects.map(({ id, images = [] }) => [`project:${id}`, images.filter(exists)])),
  };
  const ribbonThumbnails = Object.fromEntries(projects.map(({ id }) => [
    id,
    ["webp", "jpg", "png", "jpeg", "avif"]
      .map((extension) => `/projects/${id}/thumbnail.${extension}`)
      .find(exists) ?? journalPhotos[`project:${id}`][0] ?? null,
  ]));

  return <Portfolio galleries={galleries} journalPhotos={journalPhotos} ribbonThumbnails={ribbonThumbnails} />;
}
