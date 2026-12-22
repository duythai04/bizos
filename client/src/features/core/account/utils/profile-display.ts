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

export function getAccountInitials(fullName: string): string {
  const words = fullName.normalize("NFC").trim().split(/\s+/u).filter(Boolean);

  const firstName = words[0];

  if (!firstName) {
    return "";
  }

  const firstInitial = Array.from(firstName)[0] ?? "";

  if (words.length === 1) {
    return firstInitial.toLocaleUpperCase("vi-VN");
  }

  const lastName = words[words.length - 1];

  const lastInitial = lastName ? (Array.from(lastName)[0] ?? "") : "";

  return (firstInitial + lastInitial).toLocaleUpperCase("vi-VN");
}
