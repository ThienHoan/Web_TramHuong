import type { UserProfile } from "@/types/user";

export type PersonalDetails = { full_name: string; phone_number: string };
export type DeliveryAddress = {
  province: string;
  district: string;
  ward: string;
  street_address: string;
};
export type ProfileUpdate = Partial<PersonalDetails & DeliveryAddress>;
export type ProfileFieldError = "required" | "tooLong" | "phone";
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function personalDetails(
  profile: Partial<UserProfile>,
): PersonalDetails {
  return {
    full_name: profile.full_name || "",
    phone_number: profile.phone_number || "",
  };
}
export function deliveryAddress(
  profile: Partial<UserProfile>,
): DeliveryAddress {
  return {
    province: profile.province || "",
    district: profile.district || "",
    ward: profile.ward || "",
    street_address: profile.street_address || "",
  };
}
export function trimFields<T extends Record<string, string>>(fields: T): T {
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [key, value.trim()]),
  ) as T;
}
export function fieldsChanged<T extends Record<string, string>>(
  draft: T,
  saved: T,
): boolean {
  return Object.keys(saved).some(
    (key) => draft[key].trim() !== saved[key].trim(),
  );
}
export function validatePersonal(
  details: PersonalDetails,
): Partial<Record<keyof PersonalDetails, ProfileFieldError>> {
  const errors: Partial<Record<keyof PersonalDetails, ProfileFieldError>> = {};
  if (!details.full_name.trim()) errors.full_name = "required";
  else if (details.full_name.trim().length > 120) errors.full_name = "tooLong";
  const phone = details.phone_number.trim();
  if (
    phone &&
    (!/^\+?[\d ().-]+$/.test(phone) ||
      phone.replace(/\D/g, "").length < 7 ||
      phone.replace(/\D/g, "").length > 15 ||
      phone.length > 32)
  )
    errors.phone_number = "phone";
  return errors;
}
export function validateAddress(
  address: DeliveryAddress,
): Partial<Record<keyof DeliveryAddress, ProfileFieldError>> {
  const errors: Partial<Record<keyof DeliveryAddress, ProfileFieldError>> = {};
  for (const key of ["province", "ward", "street_address"] as const) {
    if (!address[key].trim()) errors[key] = "required";
    else if (
      address[key].trim().length > (key === "street_address" ? 300 : 200)
    )
      errors[key] = "tooLong";
  }
  return errors;
}
export function avatarFileError(
  file: Pick<File, "type" | "size">,
): "type" | "size" | null {
  if (!AVATAR_TYPES.includes(file.type)) return "type";
  if (!file.size || file.size > MAX_AVATAR_BYTES) return "size";
  return null;
}
