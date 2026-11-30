import "./VideoSlot.css";
/** Shows a YouTube video when the chapter has one, and nothing at all when it does not. */
export default function VideoSlot({ id, title }: { id: string; title: string }) {
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
  return (
    <div className="video">
      <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={`Video: ${title}`} loading="lazy" allowFullScreen />
    </div>
  );
}
