interface SelectedImageListProps {
  files: File[];
}

export function SelectedImageList({ files }: SelectedImageListProps) {
  if (files.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl bg-(--color-semantic-surface-container-muted) p-3">
      <p className="text-xs leading-4 font-semibold text-(--color-semantic-text-neutral-secondary)">
        선택된 이미지 {files.length}장
      </p>
      <ul className="mt-2 space-y-1">
        {files.map((file) => (
          <SelectedImageListItem
            file={file}
            key={`${file.name}-${file.lastModified}`}
          />
        ))}
      </ul>
    </div>
  );
}

function SelectedImageListItem({ file }: { file: File }) {
  return (
    <li className="truncate text-sm leading-5 text-(--color-semantic-text-neutral-primary)">
      {file.name}
    </li>
  );
}
