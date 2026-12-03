"use client";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getCopy } from "@/lib/i18n";
import {
  toggleColorScheme,
  useColorScheme,
  useLang,
} from "@/lib/preferences";

export function PreferenceControls() {
  const lang = useLang();
  const scheme = useColorScheme();
  const t = getCopy(lang);

  const themeLabel =
    scheme === "dark" ? t.controls.switchToLight : t.controls.switchToDark;

  return (
    <div className="flex shrink-0 items-center">
      <ThemeToggle
        checked={scheme === "dark"}
        onToggle={() => toggleColorScheme()}
        ariaLabel={themeLabel}
        title={themeLabel}
      />
    </div>
  );
}
