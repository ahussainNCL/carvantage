// Shrinks a photo in the browser before upload. Redrawing it also strips the hidden
// data phones add, including the GPS location of where it was taken.
const load = file => new Promise((ok, no) => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { ok(img); setTimeout(() => URL.revokeObjectURL(url), 5e3); };
  img.onerror = () => { URL.revokeObjectURL(url); no(new Error((file.name || "That file") + " isn't a photo this browser can open. Try a JPEG.")); };
  img.src = url;
});
const draw = (img, max, q) => new Promise((ok, no) => {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height);
  c.toBlob(b => b ? ok({ blob: b, w: c.width, h: c.height }) : no(new Error("That photo couldn't be prepared. Try again.")), "image/jpeg", q);
});
export const shrink = async (file, max = 1600, q = .82) => draw(await load(file), max, q);
export const twoSizes = async (file, big = 1600, small = 720) => { const img = await load(file); return { large: await draw(img, big, .82), small: await draw(img, small, .78) }; };
