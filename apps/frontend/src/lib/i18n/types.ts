// Auto-generated translation types for full type safety
// This file provides autocomplete and compile-time checking for translation keys

// Base translation structure types
export interface TranslationMessages {
  common: CommonTranslations;
  auth: AuthTranslations;
  navigation: NavigationTranslations;
  dashboard: DashboardTranslations;
  clients: ClientsTranslations;
  bookings: BookingsTranslations;
  tours: ToursTranslations;
  hotels: HotelsTranslations;
  guides: GuidesTranslations;
  representatives: RepresentativesTranslations;
  finance: FinanceTranslations;
  campaigns: CampaignsTranslations;
  employees: EmployeesTranslations;
  loyalty: LoyaltyTranslations;
  flights: FlightsTranslations;
  opportunities: OpportunitiesTranslations;
  charts: ChartsTranslations;
  toursComponents: any; // Will be properly typed later
}

// Common translations interface
export interface CommonTranslations {
  welcome: string;
  login: string;
  logout: string;
  email: string;
  password: string;
  confirmPassword: string;
  register: string;
  submit: string;
  cancel: string;
  save: string;
  edit: string;
  delete: string;
  search: string;
  loading: string;
  error: string;
  success: string;
  close: string;
  actions: string;
  view: string;
  add: string;
  create: string;
  update: string;
  remove: string;
  confirm: string;
  yes: string;
  no: string;
  name: string;
  description: string;
  status: string;
  active: string;
  inactive: string;
  date: string;
  time: string;
  total: string;
  price: string;
  amount: string;
  quantity: string;
  type: string;
  category: string;
  address: string;
  phone: string;
  contact: string;
  details: string;
  back: string;
  next: string;
  previous: string;
  finish: string;
  export: string;
  import: string;
  filter: string;
  sort: string;
  refresh: string;
  required: string;
  optional: string;
}

// Auth translations interface
export interface AuthTranslations {
  loginTitle: string;
  loginDescription: string;
  registerTitle: string;
  registerDescription: string;
  forgotPassword: string;
  noAccount: string;
  hasAccount: string;
  loginSuccess: string;
  loginError: string;
  logoutSuccess: string;
  demoAccounts: string;
  adminAccount: string;
  passwordAny: string;
  passwordRequirements: string;
  signingIn: string;
  registering: string;
}

// Navigation translations interface
export interface NavigationTranslations {
  dashboard: string;
  clients: string;
  bookings: string;
  tours: string;
  packages: string;
  attractions: string;
  hotels: string;
  guides: string;
  representatives: string;
  flights: string;
  inspections: string;
  employees: string;
  finance: string;
  expenses: string;
  reports: string;
  payrolls: string;
  balanceSheet: string;
  futureCosts: string;
  cashFlow: string;
  kpi: string;
  expenseForecast: string;
  campaigns: string;
  loyalty: string;
  leads: string;
  opportunities: string;
  forecast: string;
  pipeline: string;
  settings: string;
  profile: string;
  documents: string;
  help: string;
  support: string;
  feedback: string;
  salesPipeline: string;
  customers: string;
  marketing: string;
  products: string;
  operations: string;
  analytics: string;
  team: string;
}

// Dashboard translations interface
export interface DashboardTranslations {
  title: string;
  overview: string;
  analytics: string;
  statistics: string;
  metrics: string;
  performance: string;
  totalClients: string;
  totalBookings: string;
  totalRevenue: string;
  activeGuides: string;
  monthlyRevenue: string;
  yearlyGrowth: string;
  conversionRate: string;
  averageBookingValue: string;
  salesForecast: string;
  winRate: string;
  pipelineAnalysis: string;
  averageDealSize: string;
  topPerformers: string;
  recentActivity: string;
  upcomingTasks: string;
  notifications: string;
  quickActions: string;
}

// Clients translations interface
export interface ClientsTranslations {
  title: string;
  client: string;
  clientManagement: string;
  clientProfile: string;
  clientDetails: string;
  personalInfo: string;
  contactInfo: string;
  preferences: string;
  bookingHistory: string;
  paymentHistory: string;
  loyaltyStatus: string;
  clientType: string;
  vip: string;
  regular: string;
  corporate: string;
  individual: string;
  company: string;
  firstName: string;
  lastName: string;
  fullName: string;
  dateOfBirth: string;
  nationality: string;
  passportNumber: string;
  country: string;
  city: string;
  postalCode: string;
  emergencyContact: string;
  specialRequests: string;
  notes: string;
  source: string;
  referral: string;
  website: string;
  socialMedia: string;
  marketing: string;
  createClient: string;
  editClient: string;
  deleteClient: string;
  clientCreated: string;
  clientUpdated: string;
  clientDeleted: string;
}

// Bookings translations interface
export interface BookingsTranslations {
  title: string;
  booking: string;
  bookingManagement: string;
  bookingDetails: string;
  bookingHistory: string;
  newBooking: string;
  createBooking: string;
  editBooking: string;
  cancelBooking: string;
  confirmBooking: string;
  bookingId: string;
  bookingDate: string;
  checkIn: string;
  checkOut: string;
  duration: string;
  guests: string;
  adults: string;
  children: string;
  infants: string;
  totalAmount: string;
  paidAmount: string;
  remainingAmount: string;
  paymentStatus: string;
  paid: string;
  partiallyPaid: string;
  unpaid: string;
  refunded: string;
  bookingStatus: string;
  pending: string;
  confirmed: string;
  cancelled: string;
  completed: string;
  inProgress: string;
  specialRequests: string;
  roomType: string;
  mealPlan: string;
  transportation: string;
  insurance: string;
  calendar: string;
  availability: string;
  bookingConfirmation: string;
  bookingVoucher: string;
  bookingCreated: string;
  bookingUpdated: string;
  bookingCancelled: string;
}

// Tours translations interface
export interface ToursTranslations {
  title: string;
  tour: string;
  tourManagement: string;
  tourDetails: string;
  tourPackage: string;
  createTour: string;
  editTour: string;
  deleteTour: string;
  destination: string;
  duration: string;
  itinerary: string;
  inclusions: string;
  exclusions: string;
  highlights: string;
  difficulty: string;
  easy: string;
  moderate: string;
  challenging: string;
  extreme: string;
  groupSize: string;
  minParticipants: string;
  maxParticipants: string;
  departureDate: string;
  returnDate: string;
  meetingPoint: string;
  pickupTime: string;
  languages: string;
  guide: string;
  tourGuide: string;
  localGuide: string;
  transportation: string;
  accommodation: string;
  meals: string;
  activities: string;
  equipment: string;
  pricing: string;
  adultPrice: string;
  childPrice: string;
  infantPrice: string;
  seasonalPricing: string;
  discounts: string;
  earlyBird: string;
  groupDiscount: string;
  loyaltyDiscount: string;
  availability: string;
  available: string;
  unavailable: string;
  limitedAvailability: string;
  soldOut: string;
  tourType: string;
  cultural: string;
  adventure: string;
  relaxation: string;
  business: string;
  educational: string;
  religious: string;
  medical: string;
  eco: string;
  tourCreated: string;
  tourUpdated: string;
  tourDeleted: string;
}

// Hotels translations interface
export interface HotelsTranslations {
  title: string;
  hotel: string;
  hotelManagement: string;
  hotelDetails: string;
  createHotel: string;
  editHotel: string;
  deleteHotel: string;
  hotelName: string;
  hotelChain: string;
  category: string;
  rating: string;
  starRating: string;
  location: string;
  checkInTime: string;
  checkOutTime: string;
  facilities: string;
  amenities: string;
  services: string;
  roomTypes: string;
  standardRoom: string;
  deluxeRoom: string;
  suite: string;
  familyRoom: string;
  businessRoom: string;
  capacity: string;
  bedType: string;
  singleBed: string;
  doubleBed: string;
  twinBeds: string;
  kingBed: string;
  queenBed: string;
  roomSize: string;
  view: string;
  seaView: string;
  cityView: string;
  gardenView: string;
  mountainView: string;
  policies: string;
  cancellationPolicy: string;
  paymentPolicy: string;
  childPolicy: string;
  petPolicy: string;
  smokingPolicy: string;
  smokingAllowed: string;
  nonSmoking: string;
  contactPerson: string;
  reservationsManager: string;
  salesManager: string;
  generalManager: string;
  hotelCreated: string;
  hotelUpdated: string;
  hotelDeleted: string;
}

// Guides translations interface
export interface GuidesTranslations {
  title: string;
  guide: string;
  guideManagement: string;
  guideProfile: string;
  createGuide: string;
  editGuide: string;
  deleteGuide: string;
  guideInfo: string;
  experience: string;
  specializations: string;
  languages: string;
  certifications: string;
  license: string;
  licenseNumber: string;
  licenseExpiry: string;
  qualifications: string;
  expertise: string;
  areasOfExpertise: string;
  tourTypes: string;
  availability: string;
  schedule: string;
  workingHours: string;
  daysOff: string;
  vacation: string;
  rates: string;
  hourlyRate: string;
  dailyRate: string;
  groupRate: string;
  privateRate: string;
  reviews: string;
  rating: string;
  clientFeedback: string;
  performance: string;
  toursCompleted: string;
  clientsSatisfied: string;
  repeatBookings: string;
  emergencyContact: string;
  bankDetails: string;
  taxInfo: string;
  insuranceInfo: string;
  medicalInfo: string;
  guideCreated: string;
  guideUpdated: string;
  guideDeleted: string;
}

// Representatives translations interface
export interface RepresentativesTranslations {
  title: string;
  representative: string;
  representativeManagement: string;
  representativeProfile: string;
  createRepresentative: string;
  editRepresentative: string;
  deleteRepresentative: string;
  companyInfo: string;
  partnerCompany: string;
  partnerType: string;
  localOperator: string;
  travelAgent: string;
  hotelPartner: string;
  transportPartner: string;
  serviceProvider: string;
  contactDetails: string;
  businessLicense: string;
  certifications: string;
  serviceArea: string;
  servicesOffered: string;
  paymentTerms: string;
  commission: string;
  commissionRate: string;
  paymentMethod: string;
  contractDetails: string;
  contractStart: string;
  contractEnd: string;
  renewalDate: string;
  performance: string;
  bookingsGenerated: string;
  revenueGenerated: string;
  clientRating: string;
  responseTime: string;
  representativeCreated: string;
  representativeUpdated: string;
  representativeDeleted: string;
}

// Finance translations interface
export interface FinanceTranslations {
  title: string;
  financialManagement: string;
  accounting: string;
  revenue: string;
  expenses: string;
  profit: string;
  loss: string;
  budget: string;
  forecast: string;
  cashFlow: string;
  income: string;
  expenditure: string;
  balance: string;
  assets: string;
  liabilities: string;
  equity: string;
  payables: string;
  receivables: string;
  bankAccount: string;
  cashAccount: string;
  creditCard: string;
  loan: string;
  investment: string;
  tax: string;
  vat: string;
  incomeTax: string;
  businessTax: string;
  paymentMethods: string;
  cash: string;
  card: string;
  transfer: string;
  check: string;
  cryptocurrency: string;
  financialReports: string;
  profitLossStatement: string;
  balanceSheet: string;
  cashFlowStatement: string;
  budgetAnalysis: string;
  costAnalysis: string;
  revenueAnalysis: string;
}

// Campaigns translations interface
export interface CampaignsTranslations {
  title: string;
  campaign: string;
  campaignManagement: string;
  marketingCampaigns: string;
  emailCampaigns: string;
  createCampaign: string;
  editCampaign: string;
  deleteCampaign: string;
  campaignDetails: string;
  campaignName: string;
  campaignType: string;
  emailMarketing: string;
  smsMarketing: string;
  socialMedia: string;
  digitalAdvertising: string;
  printAdvertising: string;
  radioAdvertising: string;
  televisionAdvertising: string;
  targetAudience: string;
  audienceSegment: string;
  demographics: string;
  geography: string;
  interests: string;
  behavior: string;
  campaignGoals: string;
  brandAwareness: string;
  leadGeneration: string;
  salesIncrease: string;
  customerRetention: string;
  marketExpansion: string;
  budget: string;
  campaignBudget: string;
  costPerClick: string;
  costPerImpression: string;
  returnOnInvestment: string;
  schedule: string;
  startDate: string;
  endDate: string;
  frequency: string;
  timing: string;
  content: string;
  campaignMessage: string;
  subject: string;
  emailSubject: string;
  callToAction: string;
  creatives: string;
  images: string;
  videos: string;
  copy: string;
  analytics: string;
  campaignAnalytics: string;
  performance: string;
  impressions: string;
  clicks: string;
  clickThroughRate: string;
  conversions: string;
  conversionRate: string;
  openRate: string;
  bounceRate: string;
  unsubscribeRate: string;
  engagement: string;
  reach: string;
  campaignCreated: string;
  campaignUpdated: string;
  campaignDeleted: string;
}

// Employees translations interface
export interface EmployeesTranslations {
  title: string;
  employee: string;
  employeeManagement: string;
  employeeProfile: string;
  createEmployee: string;
  editEmployee: string;
  deleteEmployee: string;
  personalInformation: string;
  employeeId: string;
  employeeCode: string;
  jobTitle: string;
  department: string;
  position: string;
  role: string;
  permissions: string;
  accessLevel: string;
  administrator: string;
  manager: string;
  supervisor: string;
  operator: string;
  assistant: string;
  intern: string;
  consultant: string;
  specialist: string;
  coordinator: string;
  analyst: string;
  employmentInfo: string;
  hireDate: string;
  employmentType: string;
  fullTime: string;
  partTime: string;
  contract: string;
  temporary: string;
  freelance: string;
  probationPeriod: string;
  workSchedule: string;
  workingHours: string;
  shifts: string;
  overtime: string;
  vacationDays: string;
  sickDays: string;
  employeeStatus: string;
  active: string;
  inactive: string;
  onLeave: string;
  terminated: string;
  suspended: string;
  salary: string;
  baseSalary: string;
  bonus: string;
  commission: string;
  allowances: string;
  deductions: string;
  netSalary: string;
  grossSalary: string;
  payrollInfo: string;
  bankDetails: string;
  taxInfo: string;
  socialSecurity: string;
  healthInsurance: string;
  benefits: string;
  training: string;
  skills: string;
  certifications: string;
  languages: string;
  education: string;
  workExperience: string;
  references: string;
  emergencyContact: string;
  medicalInfo: string;
  notes: string;
  employeeCreated: string;
  employeeUpdated: string;
  employeeDeleted: string;
}

// Loyalty translations interface
export interface LoyaltyTranslations {
  title: string;
  loyaltyProgram: string;
  loyaltyManagement: string;
  membershipTiers: string;
  loyaltyPoints: string;
  rewards: string;
  benefits: string;
  tier: string;
  bronze: string;
  silver: string;
  gold: string;
  platinum: string;
  diamond: string;
  vip: string;
  elite: string;
  pointsBalance: string;
  pointsEarned: string;
  pointsRedeemed: string;
  pointsExpiring: string;
  earnPoints: string;
  redeemPoints: string;
  pointsHistory: string;
  transactionHistory: string;
  memberSince: string;
  nextTier: string;
  tierProgress: string;
  qualifyingSpend: string;
  tierBenefits: string;
  discounts: string;
  exclusiveOffers: string;
  priorityBooking: string;
  freeUpgrades: string;
  bonusPoints: string;
  birthdayBonus: string;
  referralBonus: string;
  welcomeBonus: string;
}

// Flights translations interface
export interface FlightsTranslations {
  title: string;
  flight: string;
  flightManagement: string;
  flightBooking: string;
  flightDetails: string;
  createFlight: string;
  editFlight: string;
  deleteFlight: string;
  flightNumber: string;
  airline: string;
  carrier: string;
  aircraft: string;
  aircraftType: string;
  departure: string;
  arrival: string;
  departureTime: string;
  arrivalTime: string;
  departureAirport: string;
  arrivalAirport: string;
  origin: string;
  destination: string;
  flightDuration: string;
  directFlight: string;
  connectingFlight: string;
  layover: string;
  stopover: string;
  transit: string;
  flightClass: string;
  economy: string;
  premiumEconomy: string;
  business: string;
  first: string;
  seatSelection: string;
  seatNumber: string;
  windowSeat: string;
  aisleSeat: string;
  middleSeat: string;
  baggage: string;
  carryOn: string;
  checkedBaggage: string;
  baggageAllowance: string;
  excessBaggage: string;
  specialMeals: string;
  vegetarian: string;
  halal: string;
  kosher: string;
  diabetic: string;
  glutenFree: string;
  childMeal: string;
  flightStatus: string;
  scheduled: string;
  delayed: string;
  cancelled: string;
  boarding: string;
  departed: string;
  arrived: string;
  gate: string;
  terminal: string;
  checkInTime: string;
  boardingTime: string;
  flightCreated: string;
  flightUpdated: string;
  flightDeleted: string;
}

// Opportunities translations interface
export interface OpportunitiesTranslations {
  title: string;
  opportunity: string;
  opportunityManagement: string;
  salesOpportunity: string;
  pipeline: string;
  createOpportunity: string;
  editOpportunity: string;
  deleteOpportunity: string;
  opportunityName: string;
  opportunityValue: string;
  probability: string;
  stage: string;
  leadSource: string;
  assignedTo: string;
  salesRep: string;
  accountManager: string;
  closingDate: string;
  expectedCloseDate: string;
  actualCloseDate: string;
  salesStage: string;
  prospecting: string;
  qualification: string;
  needsAnalysis: string;
  proposalPresentation: string;
  negotiation: string;
  closedWon: string;
  closedLost: string;
  followUp: string;
  competitor: string;
  competitorAnalysis: string;
  winLossReason: string;
  nextStep: string;
  lastActivity: string;
  activityHistory: string;
  notes: string;
  documents: string;
  proposal: string;
  contract: string;
  quote: string;
  forecast: string;
  revenue: string;
  commission: string;
  margin: string;
  profitability: string;
  opportunityCreated: string;
  opportunityUpdated: string;
  opportunityDeleted: string;
}

// Charts translations interface
export interface ChartsTranslations {
  totalVisitors: string;
  totalVisitorsDescription: string;
  totalVisitorsDescriptionShort: string;
  last3Months: string;
  last30Days: string;
  last7Days: string;
  visitors: string;
  desktop: string;
  mobile: string;
}

// Helper types for type-safe key access
export type TranslationKey<T extends keyof TranslationMessages> = keyof TranslationMessages[T];

export type NestedTranslationKey<T extends keyof TranslationMessages> =
  TranslationMessages[T] extends object
    ? `${T}.${Extract<keyof TranslationMessages[T], string>}`
    : never;

// Union of all possible translation keys
export type AllTranslationKeys = {
  [K in keyof TranslationMessages]: NestedTranslationKey<K>;
}[keyof TranslationMessages];

// Locale type
export type SupportedLocale = 'ru' | 'en' | 'uz';

// Translation function types
export type TranslationFunction<T extends keyof TranslationMessages> =
  (key: TranslationKey<T>, values?: Record<string, any>) => string;

// Typed translation hook return type
export type TypedTranslations<T extends keyof TranslationMessages> =
  TranslationFunction<T> & TranslationMessages[T];

// Export utility types
export type { TranslationMessages as Messages };
export type { TranslationNamespace } from './utils';