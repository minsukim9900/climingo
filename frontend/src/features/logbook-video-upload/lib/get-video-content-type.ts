const allowedVideoContentTypes = new Set([
  "video/mp4",
  "video/quicktime",
  "video/webm",
]);

const videoContentTypesByExtension: Record<string, string> = {
  mov: "video/quicktime",
  mp4: "video/mp4",
  qt: "video/quicktime",
  webm: "video/webm",
};

export function getVideoContentType(file: File) {
  if (allowedVideoContentTypes.has(file.type)) {
    return file.type;
  }

  const extension = file.name.split(".").pop()?.toLowerCase();

  return extension ? (videoContentTypesByExtension[extension] ?? "") : "";
}
