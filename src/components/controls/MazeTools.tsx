"use client";

interface Props {
  generating: boolean;
  shareMessage: string;
  shareLink: string;
  onGenerate: () => void;
  onShare: () => void;
}

export function MazeTools({ generating, shareMessage, shareLink, onGenerate, onShare }: Props) {
  return (
    <>
      <div className="row">
        <button onClick={onGenerate} disabled={generating} title="Carve a new random maze, step by step">
          {generating ? "Carving…" : "Generate maze"}
        </button>
        <button onClick={onShare} title="Copy a link that opens this exact maze">
          Copy share link
        </button>
      </div>
      <p className="field-help" role="status">
        {shareMessage}
      </p>
      {shareLink && (
        <input
          className="share-link"
          readOnly
          value={shareLink}
          aria-label="Share link"
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </>
  );
}
