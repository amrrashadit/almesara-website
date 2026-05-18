import { db, jobTypesTable, experienceLevelsTable, clientsTable, servicesTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import { logger } from "./logger";

const JOB_TYPES = [
  ["فني تركيب كاميرات مراقبة", "CCTV Installation Technician"],
  ["فني أنظمة إنذار وأمن", "Alarm & Security Systems Technician"],
  ["فني شبكات وكابلات", "Network & Cabling Technician"],
  ["فني ألياف بصرية", "Fiber Optic Technician"],
  ["فني UPS وأنظمة الطاقة", "UPS & Power Systems Technician"],
  ["فني دعم تقنية المعلومات", "IT Support Technician"],
  ["مهندس شبكات", "Network Engineer"],
  ["مهندس أنظمة أمنية ومراقبة", "Security & Surveillance Systems Engineer"],
  ["مهندس مراكز بيانات وسيرفرات", "Data Center & Server Engineer"],
  ["مهندس بنية تحتية", "Infrastructure Engineer"],
  ["مهندس ما قبل البيع", "Presales Engineer"],
  ["مسؤول شبكات وأنظمة", "Network & Systems Administrator"],
  ["أخصائي دعم فني", "Technical Support Specialist"],
  ["استشاري تقنية معلومات", "IT Consultant"],
  ["مطور ويب وتطبيقات", "Web & App Developer"],
  ["مندوب مبيعات", "Sales Representative"],
  ["مدير مبيعات", "Sales Manager"],
  ["مدير مشاريع", "Project Manager"],
  ["محاسب", "Accountant"],
  ["موظف إداري", "Administrative Officer"],
  ["أخرى", "Other"],
] as const;

const EXPERIENCE_LEVELS = [
  ["أقل من سنة", "Less than 1 year"],
  ["1 - 2 سنة", "1 - 2 years"],
  ["3 - 5 سنوات", "3 - 5 years"],
  ["6 - 9 سنوات", "6 - 9 years"],
  ["10 - 14 سنة", "10 - 14 years"],
  ["+15 سنة", "+15 years"],
] as const;

const SERVICES = [
  {
    nameAr: "أنظمة الأمن والمراقبة",
    nameEn: "Security & Surveillance Systems",
    descriptionAr: "توريد وتركيب كاميرات المراقبة بأحدث التقنيات لضمان أعلى مستويات الأمان لمنشآتك.",
    descriptionEn: "Supply and installation of surveillance cameras using the latest technology.",
    category: "security", icon: "camera",
    imageUrl: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&h=500&fit=crop&q=80",
    sortOrder: 1,
  },
  {
    nameAr: "أنظمة الإنذار",
    nameEn: "Fire Alarm Systems",
    descriptionAr: "تصميم وتركيب أنظمة إنذار الحريق والاقتحام مع عقود صيانة دورية.",
    descriptionEn: "Design and installation of fire and intrusion alarm systems.",
    category: "security", icon: "bell",
    imageUrl: "/api/storage/objects/media/3832b4a3-0cc4-4800-be13-5d1855d24b20.webp",
    sortOrder: 2,
  },
  {
    nameAr: "أجهزة البصمة والحضور",
    nameEn: "Fingerprint & Attendance Devices",
    descriptionAr: "توريد وتركيب أجهزة البصمة وأنظمة الحضور والانصراف والتحكم في الدخول.",
    descriptionEn: "Supply and installation of fingerprint and access control systems.",
    category: "access", icon: "fingerprint",
    imageUrl: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&h=500&fit=crop&q=80",
    sortOrder: 3,
  },
  {
    nameAr: "شبكات الحاسب والبنية التحتية",
    nameEn: "Computer Networks & Infrastructure",
    descriptionAr: "تصميم وتنفيذ شبكات LAN/WAN وتركيب البنية التحتية للاتصالات بأعلى معايير الجودة.",
    descriptionEn: "Design and implementation of LAN/WAN networks and communications infrastructure.",
    category: "network", icon: "network",
    imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=500&fit=crop&q=80",
    sortOrder: 4,
  },
  {
    nameAr: "تجهيز غرف الداتا والسيرفرات",
    nameEn: "Data Centers & Server Rooms",
    descriptionAr: "تصميم وتجهيز غرف الخوادم ومراكز البيانات بمعدات احترافية وأنظمة تبريد وطاقة.",
    descriptionEn: "Design and setup of server rooms and data centers.",
    category: "datacenter", icon: "server",
    imageUrl: "https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?w=800&h=500&fit=crop&q=80",
    sortOrder: 5,
  },
  {
    nameAr: "أجهزة UPS وإمداد الطاقة",
    nameEn: "UPS & Power Supply",
    descriptionAr: "توريد وتركيب أجهزة UPS وحلول إمداد الطاقة غير المنقطعة لحماية معداتك.",
    descriptionEn: "Supply and installation of UPS and uninterruptible power solutions.",
    category: "power", icon: "zap",
    imageUrl: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&h=500&fit=crop&q=80",
    sortOrder: 6,
  },
  {
    nameAr: "خدمات تقنية المعلومات",
    nameEn: "IT Services",
    descriptionAr: "دعم فني شامل، صيانة الحاسبات، وحلول تقنية المعلومات للشركات والمؤسسات.",
    descriptionEn: "Comprehensive technical support, computer maintenance, and IT solutions.",
    category: "it", icon: "monitor",
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&q=80",
    sortOrder: 7,
  },
  {
    nameAr: "عقود الصيانة الدورية",
    nameEn: "Maintenance Contracts",
    descriptionAr: "عقود صيانة دورية شاملة لجميع الأنظمة المثبتة لضمان استمرارية العمل.",
    descriptionEn: "Comprehensive periodic maintenance contracts for all installed systems.",
    category: "maintenance", icon: "wrench",
    imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=500&fit=crop&q=80",
    sortOrder: 8,
  },
  {
    nameAr: "أعمال الكهرباء",
    nameEn: "Electrical Works",
    descriptionAr: "تصميم وتنفيذ أعمال الكهرباء للمنشآت التجارية والصناعية، من لوحات الكهرباء والأسلاك الكهربائية وأنظمة الإضاءة وصولاً إلى التأريض والحماية الكهربائية.",
    descriptionEn: "Design and implementation of electrical works for commercial and industrial facilities.",
    category: "electrical", icon: "zap",
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=500&fit=crop&q=80",
    sortOrder: 9,
  },
  {
    nameAr: "تصميم المواقع وتطبيقات الجوال",
    nameEn: "Web Design & Mobile Application",
    descriptionAr: "تصميم المواقع وتطبيقات الجوال بواجهات عصرية وسهلة الاستخدام تتناسب مع هوية النشاط واحتياجات العملاء.",
    descriptionEn: "Web and mobile application design with modern, user-friendly interfaces tailored to business identity.",
    category: "it", icon: "code-2",
    imageUrl: "/api/storage/objects/media/87d30c82-07e9-4800-815e-60d9e56e5ac5.webp",
    sortOrder: 10,
  },
] as const;

const CLIENTS = [
  {
    nameAr: "شركة هلا اوتو",
    nameEn: "Hala Auto Co.",
    logoUrl: "/api/storage/objects/media/9bb49514-8ee0-4608-bc48-062593f1fef5.png",
    website: null,
    sortOrder: 1,
    active: true,
  },
  {
    nameAr: "شركة مفروشات المطلق",
    nameEn: "Almutlaq Furniture Co.",
    logoUrl: "/api/storage/objects/media/4b14df37-e226-4611-8651-50bbbbca1a85.png",
    website: null,
    sortOrder: 2,
    active: true,
  },
] as const;


export async function seedDefaultData(): Promise<void> {
  try {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(jobTypesTable);
    if (count === 0) {
      await db.insert(jobTypesTable).values(JOB_TYPES.map(([nameAr, nameEn]) => ({ nameAr, nameEn })));
      logger.info({ count: JOB_TYPES.length }, "Job types seed complete");
    } else {
      logger.info({ count }, "Job types already seeded, skipping");
    }
  } catch (err) {
    logger.error({ err }, "Failed to seed job types");
  }

  try {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(experienceLevelsTable);
    if (count === 0) {
      await db.insert(experienceLevelsTable).values(EXPERIENCE_LEVELS.map(([nameAr, nameEn]) => ({ nameAr, nameEn })));
      logger.info({ count: EXPERIENCE_LEVELS.length }, "Experience levels seed complete");
    } else {
      logger.info({ count }, "Experience levels already seeded, skipping");
    }
  } catch (err) {
    logger.error({ err }, "Failed to seed experience levels");
  }

  try {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(servicesTable);
    if (count === 0) {
      await db.insert(servicesTable).values(
        SERVICES.map(s => ({
          nameAr: s.nameAr, nameEn: s.nameEn,
          descriptionAr: s.descriptionAr, descriptionEn: s.descriptionEn,
          category: s.category, icon: s.icon,
          imageUrl: s.imageUrl, sortOrder: s.sortOrder,
          featuresAr: "[]", featuresEn: "[]", active: true,
        }))
      );
      logger.info({ count: SERVICES.length }, "Services seed complete");
    } else {
      logger.info({ count }, "Services already seeded, skipping");
    }
  } catch (err) {
    logger.error({ err }, "Failed to seed services");
  }

  try {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(clientsTable);
    if (count === 0) {
      await db.insert(clientsTable).values(
        CLIENTS.map(c => ({
          nameAr: c.nameAr, nameEn: c.nameEn,
          logoUrl: c.logoUrl, website: c.website,
          sortOrder: c.sortOrder, active: c.active,
        }))
      );
      logger.info({ count: CLIENTS.length }, "Clients seed complete");
    } else {
      logger.info({ count }, "Clients already seeded, skipping");
    }
  } catch (err) {
    logger.error({ err }, "Failed to seed clients");
  }

}
