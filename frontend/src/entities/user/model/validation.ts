export const userValidation = {
  nickname: {
    minLength: 2,
    maxLength: 20,
    pattern: /^[가-힣a-zA-Z0-9_]+$/,
  },
  gender: ["M", "F"],
  height: {
    min: 100,
    max: 250,
  },
  weight: {
    min: 30,
    max: 200,
  },
  reach: {
    min: 100,
    max: 250,
  },
} as const;
