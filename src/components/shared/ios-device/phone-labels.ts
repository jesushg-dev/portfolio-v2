/** Texts of the hero phone: drawn on its screen or read by assistive tools. */
export interface PhoneLabels {
  photos: string;
  featuredPhoto: string;
  weather: string;
  high: string;
  low: string;
  projects: string;
  code: string;
  mail: string;
  search: string;
  highlights: string;
  /** Contains `{years}`. */
  experience: string;
  cloud: string;
  distributed: string;
  designSystems: string;
  openSpotify: string;
  openSkills: string;
  openProjects: string;
  openCv: string;
  openBlog: string;
  openGithub: string;
  openLinkedin: string;
  openContact: string;
  toggleWeatherUnit: string;
  /** Keyed by the English names of `mapWmoToCondition`. */
  conditions: Partial<Record<string, string>>;
}

export const DEFAULT_PHONE_LABELS: PhoneLabels = {
  photos: "Photos",
  featuredPhoto: "Featured photo",
  weather: "Weather",
  high: "H",
  low: "L",
  projects: "Projects",
  code: "Code",
  mail: "Mail",
  search: "Search",
  highlights: "Profile highlights",
  experience: "{years}+ years of experience",
  cloud: "Cloud architecture",
  distributed: "Distributed systems",
  designSystems: "Design systems",
  openSpotify: "Open Spotify",
  openSkills: "Go to skills",
  openProjects: "Go to projects",
  openCv: "Go to experience",
  openBlog: "Go to the blog",
  openGithub: "Open the GitHub profile",
  openLinkedin: "Open the LinkedIn profile",
  openContact: "Go to contact",
  toggleWeatherUnit: "Change the temperature unit",
  conditions: {},
};
