const YOUTUBE_ID_REGEX =
  /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/;

// Extracts the 11-char video ID from any accepted YouTube URL shape and
// returns a ready-to-embed iframe src, or null if the URL doesn't match.
export function getYoutubeEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(YOUTUBE_ID_REGEX);
  if (!match) return null;
  return `https://www.youtube.com/embed/${match[1]}`;
}
