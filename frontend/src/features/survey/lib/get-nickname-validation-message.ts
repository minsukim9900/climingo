import { userValidation } from "@/entities/user";

export function getNicknameValidationMessage(nickname: string) {
  if (nickname.length === 0) {
    return "닉네임을 입력해 주세요.";
  }

  if (
    nickname.length < userValidation.nickname.minLength ||
    nickname.length > userValidation.nickname.maxLength
  ) {
    return "닉네임은 2자 이상 20자 이하여야 합니다.";
  }

  if (!userValidation.nickname.pattern.test(nickname)) {
    return "닉네임은 한글, 영문, 숫자, 언더스코어만 사용할 수 있습니다.";
  }

  return null;
}
