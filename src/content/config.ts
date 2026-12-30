import { defineCollection, z } from 'astro:content';

const langEnum = z.enum(['ko', 'en']);

const projects = defineCollection({
  type: 'data',
  schema: z.object({
    company: z.string(),
    role: z.string(),
    period: z.string(),
    location: z.string().optional(),
    icon: z.string().optional(),
    title: z.string().optional(),
    summary: z.string().optional(),
    bullets: z.array(z.string()).max(4).optional(),
    metric: z.string().optional(),
    metricValue: z.string().optional(),
    metricLabel: z.string().optional(),
    flow: z.array(z.string()).max(6).optional(),
    links: z.array(z.object({
      label: z.string(),
      url: z.string().url(),
    })).optional(),
    tags: z.array(z.string()).default([]),
    lang: langEnum,
    order: z.number(),
  }),
});

const sideProjects = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    tech: z.string(),
    description: z.string(),
    url: z.string().url().optional(),
    badge: z.string().optional(),
    lang: langEnum,
    order: z.number(),
  }),
});

const about = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    title: z.string(),
    tagline: z.string(),
    location: z.string(),
    links: z.object({
      github: z.string().url(),
      blog: z.string().url(),
      linkedin: z.string().url(),
      email: z.string().email(),
    }),
    intro: z.string(),
    bullets: z.array(z.string()),
    careerOverview: z.object({
      summary: z.string(),
      responsibilities: z.array(z.string()),
      stack: z.array(z.object({
        category: z.string(),
        items: z.array(z.string()),
      })),
    }).optional(),
    experienceAreas: z.array(z.string()).optional(),
    activities: z.array(z.object({
      name: z.string(),
      url: z.string().url(),
      description: z.string(),
      role: z.string().optional(),
      icon: z.string().optional(),
      links: z.array(z.object({
        label: z.string(),
        url: z.string().url(),
      })).optional(),
    })).optional(),
    status: z.string(),
    activityStatus: z.string(),
    affiliation: z.string(),
    work: z.string(),
    interests: z.string(),
    strengths: z.string(),
    whereabouts: z.string(),
    lang: langEnum,
  }),
});

const education = defineCollection({
  type: 'data',
  schema: z.object({
    school: z.string(),
    department: z.string(),
    period: z.string(),
    detail: z.string(),
    icon: z.string().optional(),
    courses: z
      .array(
        z.object({
          category: z.string(),
          items: z.array(z.string()),
        })
      )
      .optional(),
    languages: z.array(z.object({
      name: z.string(),
      level: z.string(),
    })).optional(),
    lang: langEnum,
    order: z.number(),
  }),
});

const certifications = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    issuer: z.string().optional(),
    date: z.string().optional(),
    lang: langEnum,
    order: z.number(),
  }),
});

const skills = defineCollection({
  type: 'data',
  schema: z.object({
    category: z.string(),
    items: z.array(z.string()),
    lang: langEnum,
    order: z.number(),
  }),
});

export const collections = {
  projects,
  sideProjects,
  about,
  education,
  certifications,
  skills,
};
