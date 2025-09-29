import { faker } from "@faker-js/faker";
import type { EmailCampaign, EmailTemplate, CampaignAnalytics } from "../schemas/email-campaign.schema";
import { CampaignStatus, CampaignType, AudienceSegment } from "../schemas/email-campaign.schema";

export const generateEmailTemplate = (): EmailTemplate => {
  const templates = [
    {
      name: "Welcome Email",
      subject: "Welcome to Tour Adventures!",
      type: CampaignType.WELCOME,
      htmlContent: `
        <h1>Welcome {{firstName}}!</h1>
        <p>Thank you for joining Tour Adventures. We're excited to have you on board!</p>
        <p>Start exploring our exclusive tour packages and earn loyalty points with every booking.</p>
        <a href="#">Browse Tours</a>
      `,
      variables: ["firstName", "email"]
    },
    {
      name: "Summer Sale",
      subject: "🌴 Summer Sale: Up to 30% Off Select Tours!",
      type: CampaignType.PROMOTIONAL,
      htmlContent: `
        <h2>Hot Summer Deals!</h2>
        <p>Dear {{firstName}},</p>
        <p>Don't miss our exclusive summer sale with discounts up to 30% off on selected tours.</p>
        <ul>
          <li>Mediterranean Cruise - 25% off</li>
          <li>Safari Adventure - 30% off</li>
          <li>Asian Discovery - 20% off</li>
        </ul>
        <a href="#">Book Now</a>
      `,
      variables: ["firstName"]
    },
    {
      name: "Booking Confirmation",
      subject: "Your Booking is Confirmed - {{tourName}}",
      type: CampaignType.TRANSACTIONAL,
      htmlContent: `
        <h2>Booking Confirmation</h2>
        <p>Hi {{firstName}},</p>
        <p>Your booking for {{tourName}} has been confirmed!</p>
        <p>Booking Reference: {{bookingReference}}</p>
        <p>Date: {{tourDate}}</p>
        <p>Participants: {{participants}}</p>
      `,
      variables: ["firstName", "tourName", "bookingReference", "tourDate", "participants"]
    },
    {
      name: "Monthly Newsletter",
      subject: "Your Monthly Travel Inspiration",
      type: CampaignType.NEWSLETTER,
      htmlContent: `
        <h1>Travel News & Inspiration</h1>
        <p>Discover new destinations and travel tips in this month's newsletter.</p>
        <article>
          <h3>Featured Destination: Santorini</h3>
          <p>Experience the magic of Greek islands...</p>
        </article>
      `,
      variables: []
    },
    {
      name: "Booking Reminder",
      subject: "Don't forget your upcoming tour!",
      type: CampaignType.REMINDER,
      htmlContent: `
        <h2>Tour Reminder</h2>
        <p>Hi {{firstName}},</p>
        <p>Just a reminder that your {{tourName}} tour is coming up on {{tourDate}}!</p>
        <p>Please make sure to:</p>
        <ul>
          <li>Check your passport validity</li>
          <li>Complete any remaining payments</li>
          <li>Review the itinerary</li>
        </ul>
      `,
      variables: ["firstName", "tourName", "tourDate"]
    }
  ];

  const template = faker.helpers.arrayElement(templates);

  return {
    id: faker.string.uuid(),
    name: template.name,
    subject: template.subject,
    htmlContent: template.htmlContent,
    textContent: template.htmlContent.replace(/<[^>]*>/g, ''), // Simple HTML to text
    type: template.type,
    variables: template.variables,
    createdAt: faker.date.past({ years: 1 }),
    updatedAt: faker.date.recent()
  };
};

export const generateEmailCampaign = (): EmailCampaign => {
  const status = faker.helpers.arrayElement(Object.values(CampaignStatus));
  const type = faker.helpers.arrayElement(Object.values(CampaignType));
  const audienceSegment = faker.helpers.arrayElement(Object.values(AudienceSegment));

  const sent = status === CampaignStatus.SENT ? faker.number.int({ min: 500, max: 5000 }) : 0;
  const delivered = sent > 0 ? Math.floor(sent * faker.number.float({ min: 0.95, max: 0.99 })) : 0;
  const opened = delivered > 0 ? Math.floor(delivered * faker.number.float({ min: 0.15, max: 0.45 })) : 0;
  const clicked = opened > 0 ? Math.floor(opened * faker.number.float({ min: 0.1, max: 0.3 })) : 0;
  const bounced = sent > 0 ? Math.floor(sent * faker.number.float({ min: 0.01, max: 0.05 })) : 0;
  const unsubscribed = opened > 0 ? Math.floor(opened * faker.number.float({ min: 0.001, max: 0.02 })) : 0;
  const complained = opened > 0 ? Math.floor(opened * faker.number.float({ min: 0, max: 0.005 })) : 0;

  const campaignNames = [
    "Summer Sale Campaign",
    "Welcome Series - New Clients",
    "VIP Exclusive Offers",
    "Last Minute Deals Alert",
    "Birthday Month Special",
    "Loyalty Program Update",
    "New Destinations Launch",
    "Holiday Season Promotions",
    "Flash Sale - 48 Hours Only",
    "Monthly Newsletter - Travel Tips"
  ];

  return {
    id: faker.string.uuid(),
    name: faker.helpers.arrayElement(campaignNames),
    subject: faker.lorem.sentence(),
    templateId: faker.datatype.boolean() ? faker.string.uuid() : undefined,
    htmlContent: `<h1>${faker.lorem.sentence()}</h1><p>${faker.lorem.paragraphs(3)}</p>`,
    textContent: faker.lorem.paragraphs(3),
    type,
    status,
    audienceSegment,
    audienceCount: faker.number.int({ min: 100, max: 10000 }),

    scheduledAt: status === CampaignStatus.SCHEDULED ? faker.date.future() : undefined,
    sentAt: status === CampaignStatus.SENT ? faker.date.recent() : undefined,

    sent,
    delivered,
    opened,
    clicked,
    bounced,
    unsubscribed,
    complained,

    openRate: delivered > 0 ? (opened / delivered) * 100 : 0,
    clickRate: opened > 0 ? (clicked / opened) * 100 : 0,
    bounceRate: sent > 0 ? (bounced / sent) * 100 : 0,
    unsubscribeRate: delivered > 0 ? (unsubscribed / delivered) * 100 : 0,
    conversionRate: clicked > 0 ? faker.number.float({ min: 1, max: 10 }) : 0,

    fromName: "Tour Adventures",
    fromEmail: "noreply@touradventures.com",
    replyTo: "support@touradventures.com",

    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    createdBy: faker.string.uuid()
  };
};

export const generateCampaignAnalytics = (campaignId: string): CampaignAnalytics => {
  // Generate hourly stats for the last 24 hours
  const hourlyStats = Array.from({ length: 24 }, (_, i) => {
    const hour = new Date();
    hour.setHours(hour.getHours() - (23 - i));

    return {
      hour,
      sent: faker.number.int({ min: 0, max: 500 }),
      opened: faker.number.int({ min: 0, max: 200 }),
      clicked: faker.number.int({ min: 0, max: 50 })
    };
  });

  // Generate link clicks
  const linkClicks = Array.from({ length: faker.number.int({ min: 3, max: 8 }) }, () => ({
    url: faker.internet.url(),
    clicks: faker.number.int({ min: 10, max: 500 }),
    uniqueClicks: faker.number.int({ min: 5, max: 300 })
  }));

  // Generate geographic stats
  const geoStats = Array.from({ length: faker.number.int({ min: 5, max: 15 }) }, () => ({
    country: faker.location.country(),
    region: faker.datatype.boolean() ? faker.location.state() : undefined,
    city: faker.datatype.boolean() ? faker.location.city() : undefined,
    opens: faker.number.int({ min: 10, max: 500 }),
    clicks: faker.number.int({ min: 1, max: 100 })
  }));

  return {
    campaignId,
    hourlyStats,
    deviceStats: {
      desktop: faker.number.int({ min: 100, max: 1000 }),
      mobile: faker.number.int({ min: 200, max: 1500 }),
      tablet: faker.number.int({ min: 50, max: 300 }),
      other: faker.number.int({ min: 0, max: 50 })
    },
    clientStats: {
      windows: faker.number.int({ min: 100, max: 800 }),
      mac: faker.number.int({ min: 100, max: 600 }),
      linux: faker.number.int({ min: 10, max: 100 }),
      ios: faker.number.int({ min: 200, max: 1000 }),
      android: faker.number.int({ min: 300, max: 1200 }),
      other: faker.number.int({ min: 0, max: 50 })
    },
    linkClicks,
    geoStats,
    updatedAt: new Date()
  };
};

// Generate mock data
export const mockEmailTemplates: EmailTemplate[] = Array.from({ length: 10 }, generateEmailTemplate);
export const mockEmailCampaigns: EmailCampaign[] = Array.from({ length: 20 }, generateEmailCampaign);
export const mockCampaignAnalytics: CampaignAnalytics[] = mockEmailCampaigns
  .filter(c => c.status === CampaignStatus.SENT)
  .map(c => generateCampaignAnalytics(c.id));