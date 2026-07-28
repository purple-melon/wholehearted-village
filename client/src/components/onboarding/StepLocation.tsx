import { LocationAutocomplete } from "../ui/LocationAutocomplete";
import { ReachToggle } from "../ui/ReachToggle";
import type { Reach } from "../../types/domain";

interface StepLocationProps {
  location: string;
  reach: Reach;
  onLocationChange: (location: string) => void;
  onReachChange: (reach: Reach) => void;
}

export function StepLocation({
  location,
  reach,
  onLocationChange,
  onReachChange,
}: StepLocationProps): JSX.Element {
  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl text-ink">Where are you?</h2>
      <LocationAutocomplete
        label="Location (optional)"
        placeholder="e.g. Portland, OR"
        value={location}
        onChange={onLocationChange}
      />

      <ReachToggle reach={reach} onReachChange={onReachChange} />
    </div>
  );
}
