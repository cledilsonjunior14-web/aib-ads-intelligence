import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";

export default function LanguageSettings() {
  const { t, i18n } = useTranslation();

  const handleLanguageChange = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-foreground">{t("settings.language.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("settings.language.description")}</p>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => handleLanguageChange("pt-BR")}
          className={`w-full flex items-center justify-between p-4 rounded-lg border transition-colors ${
            i18n.language === "pt-BR"
              ? "border-primary bg-primary/5"
              : "border-border bg-card hover:border-primary/30"
          }`}
        >
          <div className="text-left">
            <span className="block text-sm font-medium text-foreground">
              {t("settings.language.portuguese")}
            </span>
          </div>
          {i18n.language === "pt-BR" && <Check className="w-4 h-4 text-primary" />}
        </button>

        <button
          onClick={() => handleLanguageChange("en")}
          className={`w-full flex items-center justify-between p-4 rounded-lg border transition-colors ${
            i18n.language === "en"
              ? "border-primary bg-primary/5"
              : "border-border bg-card hover:border-primary/30"
          }`}
        >
          <div className="text-left">
            <span className="block text-sm font-medium text-foreground">
              {t("settings.language.english")}
            </span>
          </div>
          {i18n.language === "en" && <Check className="w-4 h-4 text-primary" />}
        </button>
      </div>
    </div>
  );
}
