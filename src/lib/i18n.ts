import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslations from '../locales/en/translation.json';
import ptBRTranslations from '../locales/pt-BR/translation.json';

const resources = {
  en: {
    translation: enTranslations,
  },
  'pt-BR': {
    translation: ptBRTranslations,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'pt-BR', // Default language requested by user
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

export default i18n;
