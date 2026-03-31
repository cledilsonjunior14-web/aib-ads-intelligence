import { useState } from "react";
import { motion } from "framer-motion";
import { Key, Globe, Bell, Users, Shield, ChevronLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import ApiKeysSettings from "@/components/settings/ApiKeysSettings";
import IntegrationsSettings from "@/components/settings/IntegrationsSettings";
import NotificationsSettings from "@/components/settings/NotificationsSettings";
import TeamSettings from "@/components/settings/TeamSettings";
import SecuritySettings from "@/components/settings/SecuritySettings";
import LanguageSettings from "@/components/settings/LanguageSettings";

const sections = [
  { id: "api-keys", icon: Key, i18nKey: "settings.api_keys" },
  { id: "integrations", icon: Globe, i18nKey: "settings.integrations" },
  { id: "notifications", icon: Bell, i18nKey: "settings.notifications" },
  { id: "team", icon: Users, i18nKey: "settings.team" },
  { id: "security", icon: Shield, i18nKey: "settings.security" },
  { id: "language", icon: Globe, i18nKey: "settings.language" },
];

const sectionComponents: Record<string, React.ComponentType> = {
  "api-keys": ApiKeysSettings,
  integrations: IntegrationsSettings,
  notifications: NotificationsSettings,
  team: TeamSettings,
  security: SecuritySettings,
  language: LanguageSettings,
};

export default function SettingsPage() {
  const { t } = useTranslation();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const ActiveComponent = activeSection ? sectionComponents[activeSection] : null;

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="max-w-3xl mx-auto">
        {activeSection ? (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <button
              onClick={() => setActiveSection(null)}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              {t("settings.back")}
            </button>
            {ActiveComponent && <ActiveComponent />}
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div>
              <h1 className="text-xl font-semibold text-foreground">{t("settings.title")}</h1>
              <p className="text-sm text-muted-foreground mt-0.5">{t("settings.subtitle")}</p>
            </div>

            <div className="space-y-2">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className="flex items-center gap-4 w-full p-4 bg-card border border-border rounded-lg hover:border-primary/30 transition-all text-left group"
                >
                  <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    <section.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-foreground">{t(`${section.i18nKey}.title`)}</h3>
                    <p className="text-xs text-muted-foreground">{t(`${section.i18nKey}.description`)}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
