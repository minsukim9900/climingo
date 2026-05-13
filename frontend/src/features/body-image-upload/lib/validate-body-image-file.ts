const ALLOWED_MIME_TYPES: readonly string[] = ["image/png", "image/jpeg"];
const ALLOWED_EXTENSIONS: readonly string[] = ["png", "jpg", "jpeg"];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export type BodyImageValidationError =
  | "UNSUPPORTED_FILE_TYPE"
  | "FILE_SIZE_EXCEEDED";

export function validateBodyImageFile(
  file: File,
): BodyImageValidationError | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (
    !ALLOWED_MIME_TYPES.includes(file.type) ||
    !ALLOWED_EXTENSIONS.includes(ext)
  ) {
    return "UNSUPPORTED_FILE_TYPE";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "FILE_SIZE_EXCEEDED";
  }

  return null;
}

export function getBodyImageValidationMessage(
  error: BodyImageValidationError,
): string {
  if (error === "UNSUPPORTED_FILE_TYPE") {
    return "PNG 또는 JPG 형식의 이미지만 업로드할 수 있어요.";
  }

  return "10MB 이하의 이미지만 업로드할 수 있어요.";
}
