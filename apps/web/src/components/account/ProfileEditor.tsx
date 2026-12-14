"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, LoaderCircle, MapPin, Save, Upload } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import LocationSelector from "@/components/checkout/LocationSelector";
import { useBilingual } from "@/hooks/useBilingual";
import {
  avatarFileError,
  deliveryAddress,
  fieldsChanged,
  personalDetails,
  trimFields,
  validateAddress,
  validatePersonal,
  type DeliveryAddress,
  type PersonalDetails,
} from "@/lib/profile";
import type { UserProfile } from "@/types/user";

interface ProfileEditorProps {
  profile: UserProfile;
  onSavePersonal: (details: PersonalDetails) => Promise<unknown>;
  onSaveAddress: (address: DeliveryAddress) => Promise<unknown>;
  onUploadAvatar: (file: File) => Promise<{ avatar_url: string }>;
  onRemoveAvatar: () => Promise<{ avatar_url: null }>;
}
type SaveState = "idle" | "saving" | "saved" | "error";

export function ProfileHeading() {
  const { t } = useBilingual();
  return (
    <header className="profile-heading">
      <p className="profile-eyebrow">
        {t("Tài khoản Thiên Phúc", "Your Thiên Phúc account")}
      </p>
      <h1>{t("Hồ sơ của tôi", "My profile")}</h1>
      <p>
        {t(
          "Cập nhật thông tin liên hệ và địa chỉ nhận hàng.",
          "Update your contact details and delivery address.",
        )}
      </p>
    </header>
  );
}

export default function ProfileEditor({
  profile,
  onSavePersonal,
  onSaveAddress,
  onUploadAvatar,
  onRemoveAvatar,
}: ProfileEditorProps) {
  const { t } = useBilingual();
  const [savedPersonal, setSavedPersonal] = useState(() =>
    personalDetails(profile),
  );
  const [personal, setPersonal] = useState(savedPersonal);
  const [savedAddress, setSavedAddress] = useState(() =>
    deliveryAddress(profile),
  );
  const [address, setAddress] = useState(savedAddress);
  const [avatar, setAvatar] = useState(profile.avatar_url || "");
  const [photoState, setPhotoState] = useState<SaveState>("idle");
  const [photoError, setPhotoError] = useState("");
  const [personalState, setPersonalState] = useState<SaveState>("idle");
  const [addressState, setAddressState] = useState<SaveState>("idle");
  const [personalErrors, setPersonalErrors] = useState<
    ReturnType<typeof validatePersonal>
  >({});
  const [addressErrors, setAddressErrors] = useState<
    ReturnType<typeof validateAddress>
  >({});
  const photoInput = useRef<HTMLInputElement>(null);
  const personalDirty = fieldsChanged(personal, savedPersonal);
  const addressDirty = fieldsChanged(address, savedAddress);
  const photoBusy = photoState === "saving";
  const savedName =
    savedPersonal.full_name || t("Tài khoản của bạn", "Your account");

  useEffect(() => {
    if (!personalDirty && !addressDirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [personalDirty, addressDirty]);

  const fieldMessage = (
    field: "name" | "phone" | "province" | "ward" | "street",
  ) =>
    ({
      name: t(
        "Nhập họ và tên, tối đa 120 ký tự.",
        "Enter your full name, up to 120 characters.",
      ),
      phone: t(
        "Nhập số điện thoại hợp lệ, gồm 7–15 chữ số.",
        "Enter a valid phone number with 7–15 digits.",
      ),
      province: t(
        "Chọn hoặc nhập tỉnh/thành phố.",
        "Select or enter your province / city.",
      ),
      ward: t(
        "Chọn hoặc nhập phường/xã.",
        "Select or enter your ward / commune.",
      ),
      street: t(
        "Nhập địa chỉ cụ thể, tối đa 300 ký tự.",
        "Enter your street address, up to 300 characters.",
      ),
    })[field];

  async function savePersonal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!personalDirty || personalState === "saving") return;
    const submitted = trimFields(personal),
      errors = validatePersonal(submitted);
    setPersonalErrors(errors);
    if (Object.keys(errors).length) return;
    setPersonalState("saving");
    try {
      await onSavePersonal(submitted);
      setSavedPersonal(submitted);
      setPersonal(submitted);
      setPersonalState("saved");
    } catch {
      setPersonalState("error");
    }
  }
  async function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!addressDirty || addressState === "saving") return;
    const submitted = trimFields(address),
      errors = validateAddress(submitted);
    setAddressErrors(errors);
    if (Object.keys(errors).length) return;
    setAddressState("saving");
    try {
      await onSaveAddress(submitted);
      setSavedAddress(submitted);
      setAddress((address) => ({ ...address, ...submitted }));
      setAddressState("saved");
    } catch {
      setAddressState("error");
    }
  }
  async function uploadPhoto(file: File) {
    if (photoBusy) return;
    const invalid = avatarFileError(file);
    if (invalid) {
      setPhotoError(
        invalid === "size"
          ? t(
              "Chọn ảnh có dung lượng tối đa 2 MB.",
              "Choose an image up to 2 MB.",
            )
          : t(
              "Hãy chọn ảnh JPG, PNG hoặc WebP.",
              "Choose a JPG, PNG or WebP image.",
            ),
      );
      setPhotoState("error");
      return;
    }
    setPhotoError("");
    setPhotoState("saving");
    try {
      const result = await onUploadAvatar(file);
      setAvatar(result.avatar_url);
      setPhotoState("saved");
    } catch {
      setPhotoState("error");
      setPhotoError(
        t(
          "Chưa cập nhật được ảnh. Hãy thử lại với ảnh JPG, PNG hoặc WebP dưới 2 MB.",
          "Could not update your photo. Try again with a JPG, PNG or WebP image under 2 MB.",
        ),
      );
    }
  }
  async function removePhoto() {
    if (photoBusy) return;
    setPhotoError("");
    setPhotoState("saving");
    try {
      await onRemoveAvatar();
      setAvatar("");
      setPhotoState("saved");
    } catch {
      setPhotoState("error");
      setPhotoError(
        t(
          "Chưa gỡ được ảnh. Hãy thử lại.",
          "Could not remove your photo. Please try again.",
        ),
      );
    }
  }
  const status = (state: SaveState, dirty: boolean) =>
    state === "saving"
      ? t("Đang lưu…", "Saving…")
      : state === "error"
        ? t("Chưa lưu được", "Could not save")
        : dirty
          ? t("Có thay đổi chưa lưu", "Unsaved changes")
          : state === "saved"
            ? t("Đã lưu", "Saved")
            : t("Chưa có thay đổi", "No changes");
  function formFooter(state: SaveState, dirty: boolean, label: string) {
    return (
      <div className="profile-form-footer">
        <p
          className="profile-form-status"
          data-status={
            state === "saving" || state === "error"
              ? state
              : dirty
                ? "dirty"
                : state
          }
          role="status"
          aria-live="polite"
        >
          {state === "saved" && !dirty && (
            <Check size={14} aria-hidden="true" />
          )}
          {status(state, dirty)}
        </p>
        <Button
          data-bare
          type="submit"
          size="sm"
          className="profile-save"
          disabled={!dirty || state === "saving"}
        >
          {state === "saving" ? (
            <LoaderCircle className="profile-spin" aria-hidden="true" />
          ) : (
            <Save aria-hidden="true" />
          )}
          {state === "saving" ? t("Đang lưu…", "Saving…") : label}
        </Button>
      </div>
    );
  }

  return (
    <>
      <section
        className="profile-summary"
        aria-label={t("Tài khoản của bạn", "Your account")}
      >
        <div className="profile-photo" aria-busy={photoBusy}>
          <Avatar
            className="profile-avatar"
            aria-label={t("Ảnh đại diện", "Profile photo")}
          >
            <AvatarImage
              src={avatar || undefined}
              alt=""
              referrerPolicy="no-referrer"
            />
            <AvatarFallback>
              {Array.from(savedName.trim())[0]?.toUpperCase() || "T"}
            </AvatarFallback>
          </Avatar>
          {photoBusy && (
            <span
              className="profile-photo-progress"
              role="status"
              aria-label={t("Đang cập nhật ảnh", "Updating photo")}
            >
              <LoaderCircle className="profile-spin" aria-hidden="true" />
            </span>
          )}
        </div>
        <div className="profile-summary-copy">
          <h2>{savedName}</h2>
          <p className="profile-email-label">
            {t("Email đăng nhập", "Sign-in email")}
          </p>
          <p className="profile-email">{profile.email || "—"}</p>
        </div>
        <div className="profile-photo-controls">
          <div className="profile-photo-actions">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={photoBusy}
              onClick={() => photoInput.current?.click()}
            >
              <Upload aria-hidden="true" />
              {avatar
                ? t("Đổi ảnh", "Change photo")
                : t("Tải ảnh lên", "Upload photo")}
            </Button>
            {avatar && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={photoBusy}
                onClick={() => void removePhoto()}
              >
                {t("Gỡ ảnh", "Remove photo")}
              </Button>
            )}
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            ref={photoInput}
            aria-label={t("Chọn ảnh đại diện", "Choose profile photo")}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void uploadPhoto(file);
            }}
          />
          <p className="profile-photo-help">
            {t(
              "JPG, PNG hoặc WebP · Tối đa 2 MB",
              "JPG, PNG or WebP · Up to 2 MB",
            )}
          </p>
          {photoError && (
            <p className="profile-field-error" role="alert">
              {photoError}
            </p>
          )}
          {photoState === "saved" && (
            <p className="profile-photo-success" role="status">
              {t("Đã cập nhật ảnh đại diện.", "Profile photo updated.")}
            </p>
          )}
        </div>
      </section>

      <div className="profile-grid">
        <form
          noValidate
          onSubmit={savePersonal}
          className="profile-panel"
          aria-labelledby="personal-heading"
          aria-busy={personalState === "saving"}
        >
          <header className="profile-panel-heading">
            <h2 id="personal-heading">
              {t("Thông tin cá nhân", "Personal details")}
            </h2>
            <p>
              {t(
                "Thông tin liên hệ dùng khi bạn đặt hàng.",
                "Contact details for your orders.",
              )}
            </p>
          </header>
          <fieldset
            className="profile-panel-body"
            disabled={personalState === "saving"}
          >
            <div className="profile-field">
              <label htmlFor="profile-full-name">
                {t("Họ và tên", "Full name")}{" "}
                <span className="profile-required" aria-hidden="true">
                  *
                </span>
              </label>
              <Input
                id="profile-full-name"
                data-bare
                name="full_name"
                autoComplete="name"
                required
                maxLength={120}
                value={personal.full_name}
                aria-invalid={!!personalErrors.full_name}
                aria-describedby={
                  personalErrors.full_name ? "profile-name-error" : undefined
                }
                onChange={(e) => {
                  setPersonal((previous) => ({
                    ...previous,
                    full_name: e.target.value,
                  }));
                  setPersonalErrors((previous) => ({
                    ...previous,
                    full_name: undefined,
                  }));
                }}
              />
              {personalErrors.full_name && (
                <p
                  id="profile-name-error"
                  className="profile-field-error"
                  role="alert"
                >
                  {fieldMessage("name")}
                </p>
              )}
            </div>
            <div className="profile-field">
              <label htmlFor="profile-phone">
                {t("Số điện thoại", "Phone number")}
              </label>
              <Input
                id="profile-phone"
                data-bare
                name="phone_number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={32}
                value={personal.phone_number}
                aria-invalid={!!personalErrors.phone_number}
                aria-describedby={
                  personalErrors.phone_number
                    ? "profile-phone-error"
                    : "profile-phone-help"
                }
                onChange={(e) => {
                  setPersonal((previous) => ({
                    ...previous,
                    phone_number: e.target.value,
                  }));
                  setPersonalErrors((previous) => ({
                    ...previous,
                    phone_number: undefined,
                  }));
                }}
              />
              {personalErrors.phone_number ? (
                <p
                  id="profile-phone-error"
                  className="profile-field-error"
                  role="alert"
                >
                  {fieldMessage("phone")}
                </p>
              ) : (
                <p id="profile-phone-help" className="profile-hint">
                  {t(
                    "Dùng để liên hệ về đơn hàng.",
                    "Used to contact you about orders.",
                  )}
                </p>
              )}
            </div>
          </fieldset>
          {personalState === "error" && (
            <Notice tone="error" className="profile-save-error">
              {t(
                "Chưa lưu được thông tin. Thay đổi của bạn vẫn được giữ ở đây. Hãy thử lại.",
                "Could not save your details. Your changes are still here. Please try again.",
              )}
            </Notice>
          )}
          {formFooter(
            personalState,
            personalDirty,
            t("Lưu thông tin", "Save details"),
          )}
        </form>

        <form
          noValidate
          onSubmit={saveAddress}
          className="profile-panel"
          aria-labelledby="address-heading"
          aria-busy={addressState === "saving"}
        >
          <header className="profile-panel-heading">
            <h2 id="address-heading">
              {t("Địa chỉ nhận hàng", "Delivery address")}
            </h2>
            <p>
              {t(
                "Địa chỉ này được điền sẵn khi bạn đặt hàng.",
                "This address is filled in at checkout.",
              )}
            </p>
          </header>
          <fieldset
            className="profile-panel-body"
            disabled={addressState === "saving"}
          >
            <LocationSelector
              variant="select"
              disabled={addressState === "saving"}
              initialProvince={address.province}
              initialDistrict={address.district}
              initialWard={address.ward}
              errors={{
                province: addressErrors.province
                  ? fieldMessage("province")
                  : undefined,
                ward: addressErrors.ward ? fieldMessage("ward") : undefined,
              }}
              onLocationChange={(location) => {
                setAddress((previous) => ({
                  ...previous,
                  province: location.province,
                  district: location.district,
                  ward: location.ward,
                }));
                setAddressErrors((previous) => ({
                  ...previous,
                  province: undefined,
                  ward: undefined,
                }));
              }}
            />
            <div className="profile-field">
              <label htmlFor="profile-street">
                {t("Địa chỉ cụ thể", "Street address")}
              </label>
              <Input
                id="profile-street"
                data-bare
                name="street_address"
                autoComplete="shipping street-address"
                required
                maxLength={300}
                value={address.street_address}
                aria-invalid={!!addressErrors.street_address}
                aria-describedby={
                  addressErrors.street_address
                    ? "profile-street-error"
                    : "profile-street-help"
                }
                onChange={(e) => {
                  setAddress((previous) => ({
                    ...previous,
                    street_address: e.target.value,
                  }));
                  setAddressErrors((previous) => ({
                    ...previous,
                    street_address: undefined,
                  }));
                }}
              />
              {addressErrors.street_address ? (
                <p
                  className="profile-field-error"
                  id="profile-street-error"
                  role="alert"
                >
                  {fieldMessage("street")}
                </p>
              ) : (
                <p id="profile-street-help" className="profile-hint">
                  {t(
                    "Số nhà, tên đường hoặc hướng dẫn tìm địa chỉ.",
                    "House number, street name or directions.",
                  )}
                </p>
              )}
            </div>
            <div className="profile-address-preview">
              <MapPin size={18} aria-hidden="true" />
              <div>
                <strong>{t("Địa chỉ nhận hàng", "Delivery address")}</strong>
                <p>
                  {[
                    address.street_address,
                    address.ward,
                    address.district,
                    address.province,
                  ]
                    .filter(Boolean)
                    .join(", ") ||
                    t(
                      "Chưa có địa chỉ. Thêm địa chỉ để dùng khi đặt hàng.",
                      "No saved address. Add one to use at checkout.",
                    )}
                </p>
              </div>
            </div>
          </fieldset>
          {addressState === "error" && (
            <Notice tone="error" className="profile-save-error">
              {t(
                "Chưa lưu được địa chỉ. Thay đổi của bạn vẫn được giữ ở đây. Hãy thử lại.",
                "Could not save your address. Your changes are still here. Please try again.",
              )}
            </Notice>
          )}
          {formFooter(
            addressState,
            addressDirty,
            t("Lưu địa chỉ", "Save address"),
          )}
        </form>
      </div>
      <p className="profile-bottom-note">
        {t(
          "Thông tin và địa chỉ được lưu riêng để dùng cho lần đặt hàng sau.",
          "Your details and address are saved separately for future orders.",
        )}
      </p>
    </>
  );
}
