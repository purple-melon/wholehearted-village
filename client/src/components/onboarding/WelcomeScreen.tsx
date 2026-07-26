import { Button } from "../ui/Button";

interface WelcomeScreenProps {
  name: string;
  onEnterVillage: () => void;
}

/** PRD 5.1 step 6's warm welcome, shown right after the profile (and its 3-Hour grant) is created. */
export function WelcomeScreen({ name, onEnterVillage }: WelcomeScreenProps): JSX.Element {
  return (
    <div className="space-y-6 text-center">
      <h2 className="font-heading text-3xl text-ink">Welcome to the Village, {name}.</h2>
      <p className="text-ink-muted">
        You're starting with <span className="font-semibold text-hours">3 Hours</span> — enough to
        ask for help today.
      </p>
      <Button onClick={onEnterVillage} className="mx-auto">
        Enter the Village →
      </Button>
    </div>
  );
}
