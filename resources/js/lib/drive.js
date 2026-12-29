/** Google Drive links are built here only, so the address format lives in one place. */
export const driveView = (id) => `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;

export const driveDownload = (id) =>
    `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;

export const driveId = (url) => /\/d\/([\w-]+)/.exec(url || '')?.[1] ?? null;

export const fileSize = (mb) => (mb < 1 ? '<1 MB' : `${Math.round(mb)} MB`);
