interface UploadFieldHeaderProps {
  description: string;
  title: string;
}

export function UploadFieldHeader({
  description,
  title,
}: UploadFieldHeaderProps) {
  return (
    <div>
      <h3 className="text-base leading-6 font-semibold text-(--color-semantic-text-neutral-primary)">
        {title}
      </h3>
      <p className="mt-1 text-sm leading-5 text-(--color-semantic-text-neutral-secondary)">
        {description}
      </p>
    </div>
  );
}
