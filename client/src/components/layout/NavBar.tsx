import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Avatar } from "../ui/Avatar";

const NAV_LINKS = [
  { to: "/directory", label: "Directory" },
  { to: "/offers", label: "Offers Board" },
  { to: "/my-village", label: "My Village" },
  { to: "/membership", label: "Membership" },
];

function navLinkClasses(isActive: boolean): string {
  return `text-sm font-medium transition-colors ${isActive ? "text-hours" : "text-ink-muted hover:text-ink"}`;
}

export function NavBar(): JSX.Element {
  const { profile, logOut } = useAuth();

  return (
    <header className="border-b border-border bg-canvas">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <NavLink to="/directory" className="flex items-baseline gap-2">
          <span className="font-heading text-lg text-ink">WholeHearted Village</span>
          <span className="text-sm font-light lowercase text-ink-muted">directory + exchange</span>
        </NavLink>

        <nav className="flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => navLinkClasses(isActive)}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {profile && (
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold text-hours">{profile.hours_balance} Hours</p>
              <button onClick={logOut} className="text-xs text-ink-muted hover:text-ink">
                Log out
              </button>
            </div>
            <Avatar
              name={profile.name}
              avatarUrl={profile.avatar_url}
              avatarPreset={profile.avatar_preset}
              primaryLens={profile.primary_lens}
              size="small"
            />
          </div>
        )}
      </div>
    </header>
  );
}
