// Core configuration
export { locales, defaultLocale, localeNames } from "./config";
export type { Locale } from "./config";

// Advanced utilities and helpers
export {
  useTypedTranslations,
  createSafeTranslator,
  getNestedTranslation,
  formatTranslationWithValues,
  validateTranslationKeys,
  pluralize,
  formatTranslatedDate,
  formatTranslatedTime,
  formatTranslatedCurrency,
  formatTranslatedNumber,
  generateTranslationTypes,
  getCachedTranslation,
  clearTranslationCache,
  withTranslationErrorBoundary,
  commonTranslations,
  formTranslations,
} from "./utils";

// TypeScript types for full type safety
export type {
  TranslationNamespace,
  TranslationContextValue,
} from "./utils";

export type {
  TranslationMessages,
  CommonTranslations,
  AuthTranslations,
  NavigationTranslations,
  DashboardTranslations,
  ClientsTranslations,
  BookingsTranslations,
  ToursTranslations,
  HotelsTranslations,
  GuidesTranslations,
  RepresentativesTranslations,
  FinanceTranslations,
  CampaignsTranslations,
  EmployeesTranslations,
  LoyaltyTranslations,
  FlightsTranslations,
  OpportunitiesTranslations,
  TranslationKey,
  NestedTranslationKey,
  AllTranslationKeys,
  SupportedLocale,
  TranslationFunction,
  TypedTranslations,
  Messages,
} from "./types";
