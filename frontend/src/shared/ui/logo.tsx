import Image, { type ImageProps } from "next/image";

export interface LogoProps extends Omit<ImageProps, "alt" | "src"> {
  alt?: string;
}

export function Logo({
  alt = "Climbing GO",
  height = 57,
  priority = false,
  width = 90,
  ...props
}: LogoProps) {
  return (
    <Image
      alt={alt}
      height={height}
      priority={priority}
      src="/logo.png"
      width={width}
      {...props}
    />
  );
}
