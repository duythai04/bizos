export const PROFILE_VALIDATION_POLICY = {
  fullName: {
    minLength: 2,

    maxLength: 150,
  },

  phoneNumber: {
    minDigits: 7,

    maxDigits: 15,

    maxLength: 20,

    pattern: /^\+?[0-9]{7,15}$/,
  },
} as const;

export const PROFILE_VALIDATION_MESSAGES = {
  fullName: {
    required: "Họ và tên không được để trống.",

    minLength: "Họ và tên phải có ít nhất 2 ký tự.",

    maxLength: "Họ và tên không được vượt quá 150 ký tự.",

    invalid: "Họ và tên chứa ký tự không hợp lệ.",
  },

  phoneNumber: {
    invalid: "Số điện thoại phải có từ 7 đến 15 chữ số.",

    maxLength: "Số điện thoại không được vượt quá 20 ký tự.",
  },
} as const;
