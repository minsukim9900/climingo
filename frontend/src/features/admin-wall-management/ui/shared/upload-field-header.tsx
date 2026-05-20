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
      <h3 className="text-semantic-text-neutral-primary text-body leading-body font-body-strong">
        {title}
      </h3>
      <p className="text-semantic-text-neutral-secondary text-body-sm leading-body-sm mt-1">
        {description}
      </p>
    </div>
  );
}
