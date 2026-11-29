/* Film frames decode here: Safari would otherwise stop the page for each one. */
self.onmessage = async ({ data: { i, blob } }) => {
  const image = await createImageBitmap(blob).catch(() => null);
  self.postMessage({ i, image }, image ? [image] : []);
};
