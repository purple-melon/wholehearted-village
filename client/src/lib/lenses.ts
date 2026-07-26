import type { Lens } from "../types/domain";

interface LensMeta {
  label: Lens;
  /** One-line description shown during onboarding's lens picker (PRD 5.1, step 3). */
  description: string;
  /** Tailwind classes for the colored lens tag/chip, using the tokens defined in index.css. */
  tagClassName: string;
  /**
   * Informational subcategories shown in the hover dropdown on the
   * Directory's lens filter chips (not wired to filtering — the data
   * model has no subcategory field). Empty until defined for a lens; the
   * dropdown simply doesn't render when this is empty.
   */
  subcategories: string[];
}

export const LENS_META: Record<Lens, LensMeta> = {
  People: {
    label: "People",
    description: "Your gift is caring for people directly — healing, connection, community.",
    tagClassName: "bg-lens-people/10 text-lens-people border-lens-people/30",
    subcategories: ["Human experience", "Culture", "Psychology", "Power", "Inner life"],
  },
  Planet: {
    label: "Planet",
    description: "Your gift is tending the earth — land, food, sustainability, ecology.",
    tagClassName: "bg-lens-planet/10 text-lens-planet border-lens-planet/30",
    subcategories: ["Earth", "Land", "Ecology", "Living systems", "Regeneration"],
  },
  Prosperity: {
    label: "Prosperity",
    description: "Your gift is building thriving livelihoods — work, money, skills, trade.",
    tagClassName: "bg-lens-prosperity/10 text-lens-prosperity border-lens-prosperity/30",
    subcategories: ["Value exchange", "Economics", "Work", "Technology", "Ownership"],
  },
  Purpose: {
    label: "Purpose",
    description: "Your gift is helping people find meaning — spirit, growth, direction.",
    tagClassName: "bg-lens-purpose/10 text-lens-purpose border-lens-purpose/30",
    subcategories: ["Meaning", "Worldviews", "Ethics", "Consciousness", "Direction"],
  },
};

export const ALL_LENSES: Lens[] = ["People", "Planet", "Prosperity", "Purpose"];
