import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { TextInput } from "../ui/TextInput";
import { LocationAutocomplete } from "../ui/LocationAutocomplete";
import { ReachToggle } from "../ui/ReachToggle";
import { AvatarPicker } from "../ui/AvatarPicker";
import type { AvatarValue } from "../ui/AvatarPicker";
import { StepLens } from "../onboarding/StepLens";
import { StepIntention } from "../onboarding/StepIntention";
import { updateMyProfile } from "../../api/profiles";
import { ApiError } from "../../api/client";
import type { ProfileWithDetails } from "../../types/domain";

interface EditProfileModalProps {
  profile: ProfileWithDetails;
  /** Called after a successful save, and when the modal is dismissed without saving — the caller refetches either way. */
  onClose: () => void;
}

/** "Edit profile" from My Village (PRD 5.6). Reuses the lens picker from onboarding. */
export function EditProfileModal({ profile, onClose }: EditProfileModalProps): JSX.Element {
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState<AvatarValue>({
    avatarUrl: profile.avatar_url,
    avatarPreset: profile.avatar_preset,
  });
  const [intention, setIntention] = useState(profile.intention);
  const [values, setValues] = useState(profile.values);
  const [location, setLocation] = useState(profile.location ?? "");
  const [reach, setReach] = useState(profile.reach);
  const [websiteUrl, setWebsiteUrl] = useState(profile.website_url ?? "");
  const [instagramHandle, setInstagramHandle] = useState(profile.instagram_handle ?? "");
  const [youtubeChannel, setYoutubeChannel] = useState(profile.youtube_channel ?? "");
  const [whatsappPhone, setWhatsappPhone] = useState(profile.whatsapp_phone ?? "");
  const [primaryLens, setPrimaryLens] = useState(profile.primary_lens);
  const [threadLenses, setThreadLenses] = useState(profile.thread_lenses);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSave(): Promise<void> {
    setError(null);
    setIsSubmitting(true);
    try {
      await updateMyProfile({
        name: name.trim(),
        avatar_url: avatar.avatarUrl?.trim() || null,
        avatar_preset: avatar.avatarPreset,
        intention: intention.trim(),
        values,
        location: location.trim() || null,
        reach,
        website_url: websiteUrl.trim() || null,
        instagram_handle: instagramHandle.trim() || null,
        youtube_channel: youtubeChannel.trim() || null,
        whatsapp_phone: whatsappPhone.trim() || null,
        primary_lens: primaryLens,
        thread_lenses: threadLenses,
      });
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save your profile");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title="Edit profile" onClose={onClose}>
      <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
        <AvatarPicker name={name} primaryLens={primaryLens} value={avatar} onChange={setAvatar} />
        <TextInput label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <StepIntention
          intention={intention}
          values={values}
          onIntentionChange={setIntention}
          onValuesChange={setValues}
        />
        <LocationAutocomplete label="Location" value={location} onChange={setLocation} />
        <ReachToggle reach={reach} onReachChange={setReach} />
        <StepLens
          primaryLens={primaryLens}
          threadLenses={threadLenses}
          onPrimaryLensChange={setPrimaryLens}
          onThreadLensesChange={setThreadLenses}
        />

        <div className="space-y-4 border-t border-border pt-4">
          <p className="text-sm font-medium text-ink-muted">Links (optional)</p>
          <TextInput
            label="Website"
            type="url"
            placeholder="https://example.com"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
          />
          <TextInput
            label="Instagram"
            placeholder="@yourhandle"
            value={instagramHandle}
            onChange={(e) => setInstagramHandle(e.target.value)}
          />
          <TextInput
            label="YouTube"
            placeholder="@yourchannel"
            value={youtubeChannel}
            onChange={(e) => setYoutubeChannel(e.target.value)}
          />
          <TextInput
            label="WhatsApp"
            type="tel"
            placeholder="+1 555 123 4567"
            value={whatsappPhone}
            onChange={(e) => setWhatsappPhone(e.target.value)}
          />
        </div>

        {error && <p className="text-sm text-red-700">{error}</p>}
        <Button onClick={handleSave} disabled={isSubmitting} className="w-full">
          Save changes
        </Button>
      </div>
    </Modal>
  );
}
