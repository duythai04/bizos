export function formatProfileDate(value: string | null): string {
  if (!value) {
    return "Chưa có thông tin";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Chưa có thông tin";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatProfilePhone(phoneNumber: string | null): string {
  return phoneNumber?.trim() || "Chưa cập nhật";
}
