// Browsers can remember a failed module fetch for this document. Keep the
// site's version and change only the failed module's URL on the next request.
export function optionalModule(file, entry) {
  const url = new URL(file, import.meta.url);
  url.search = new URL(import.meta.url).search;
  let pending, retries = 0;
  return () => pending ??= import(url.href)
    .then(module => entry ? module[entry] : module)
    .catch(error => {
      pending = null;
      url.searchParams.set("retry", ++retries);
      throw error;
    });
}
// The launch lab and the paper share one set of calculations, even after a retry.
export const loadFlightMath = optionalModule("./flight-math.js");
