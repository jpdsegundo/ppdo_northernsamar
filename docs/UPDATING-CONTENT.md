# Updating plans, orders and downloads

Files are kept in Google Drive. The website keeps only each file's title, details and link, so staff never need to touch the code.

## Google Drive folders

Owner: ppdo.northernsamar@gmail.com

| Folder in `00PPDOWebAssets` | Holds | Who can open it |
| --- | --- | --- |
| `Downloads/01 Development Plans` | Approved plans | Anyone with the link, view only |
| `Downloads/02 Executive Orders and Resolutions` | Signed copies, one folder per year | Anyone with the link, view only |
| `Downloads/03 Statistics`, `04 Maps`, `05 Forms`, `06 Reports` | Library documents | Anyone with the link, view only |
| `Data Sources` | Excel files behind the dashboards, projects and maps | Office only |
| `Site Images` | Originals of photos and covers | Office only |
| `Drafts`, `Archive` | Unsigned or unapproved files, old editions | Office only |

Never put household records or lists with names and contact details in this folder.

## A corrected version of a file already on the site

1. In Google Drive, right-click the file and choose **Manage versions**, then **Upload new version**.
2. Open the file from the website to check it. The link stays the same, so nothing changes on the site.
3. If the size or number of pages changed, update them in `/admin`.

Do not delete the file and upload it again. That gives it a new link, and the button on the site stops working.

## A new document

1. Upload the PDF or Excel file to its folder in `Downloads`.
2. Right-click it, choose **Share**, then **Copy link**.
3. Sign in at `/admin` and choose **Development plans**, **Executive orders** or **Library documents**, then **Add**.
4. Fill in the form, paste the link, and choose **Save**. Clear **Show on the site** to keep it hidden until it is ready.

Excel files must stay as `.xlsx`. A file converted to Google Sheets opens in the browser instead of downloading.

## Replacing or removing a document

- New edition, such as AIP 2028: add it as a new plan. Older plans move to "Completed" by themselves when their last year ends.
- Withdrawn document: edit it and clear **Show on the site**. Delete it only if it was added by mistake.

## What still needs a developer

Project records, CBMS and MPI figures, map layers, and cover images. Without a cover image, the site draws one from the plan's title.
