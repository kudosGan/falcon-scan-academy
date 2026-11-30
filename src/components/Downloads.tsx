import "./Downloads.css";
/** Practice files from public/practice. */
export default function Downloads({ files }: { files: { file: string; label: string }[] }) {
  return (
    <p className="downloads">
      {files.map((f) => <a key={f.file} href={`./practice/${f.file}`} download>{f.label}</a>)}
    </p>
  );
}
