/** Google Drive links are built here only, so the address format lives in one place. */
export const driveView = (id) => `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;

export const driveDownload = (id) =>
    `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;

/** The id of an uploaded file. Folders, Google Docs and Google Sheets have no direct download, so they give null. */
export const driveId = (url) =>
    /^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]+)/.exec(url || '')?.[1] ??
    null;

export const fileSize = (mb) => (mb < 1 ? '<1 MB' : `${Math.round(mb)} MB`);
