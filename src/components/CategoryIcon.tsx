"use client";

import {
  Buildings,
  Lightning,
  Wrench,
  HardHat,
  Drop,
  Crane,
  Desktop,
  Toolbox,
  Package,
  Plugs,
  Gauge,
  Pipe,
  Flame,
  Hammer,
  ShieldCheck,
  GearSix,
  Flask,
  type IconProps,
} from "@phosphor-icons/react";
import type { ComponentType } from "react";

// Product-division icons, mapped from the `icon` field in products.json to the
// Phosphor icon family (one consistent line family, standardised weight).
const map: Record<string, ComponentType<IconProps>> = {
  construction: Buildings,
  electrical: Lightning,
  fabrication: Wrench,
  ppe: HardHat,
  pumping: Drop,
  lifting: Crane,
  office: Desktop,
  hardware: Toolbox,
  // Catalogue groups
  plugs: Plugs,
  gauge: Gauge,
  pipe: Pipe,
  flame: Flame,
  hammer: Hammer,
  shield: ShieldCheck,
  gear: GearSix,
  flask: Flask,
};

export function CategoryIcon({
  name,
  className = "h-7 w-7",
}: {
  name: string;
  className?: string;
}) {
  const Icon = map[name] ?? Package;
  return <Icon className={className} weight="duotone" aria-hidden="true" />;
}
