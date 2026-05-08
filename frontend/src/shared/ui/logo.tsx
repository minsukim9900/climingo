import Image, { type ImageProps } from "next/image";

export interface LogoProps extends Omit<
  ImageProps,
  "alt" | "priority" | "src"
> {
  alt?: string;
}

export function Logo({
  alt = "Climbing GO",
  height = 57,
  preload = false,
  width = 90,
  ...props
}: LogoProps) {
  return (
    <Image
      alt={alt}
      height={height}
      preload={preload}
      src="/logo.png"
      width={width}
      {...props}
    />
  );
}
