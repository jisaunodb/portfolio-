import { useEffect, useState } from 'react';
import { AboutSection } from '../components/AboutSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';
import { Hero } from '../components/Hero';
import { Navbar } from '../components/Navbar';
import { ServicesSection } from '../components/ServicesSection';
import { WhatsAppFloat } from '../components/WhatsAppFloat';
import { WorkShowcase } from '../components/WorkShowcase';
import { DEFAULT_EDITABLE_STATS } from '../data/portfolioData';
import { publicApi } from '../services/api';
import type {
  ExperienceItem,
  ProjectItem,
  PublicProfile,
  PublicSettings,
  ServiceItem,
  SkillItem,
} from '../types/portfolio';

const FALLBACK_PROFILE: PublicProfile = {
  fullName: 'FOYJUR RAHMAN',
  professionalTitle: 'MERN Stack Developer | Full-Stack Web Developer',
  profilePicture: { url: '', publicId: '' },
  shortIntroduction:
    'I build scalable, modern, and high-performance web applications with clean architecture, intuitive user experiences, and powerful backend systems.',
  aboutDescription:
    'I focus on building scalable, maintainable, and user-friendly applications—bridging thoughtful frontend craft with dependable backend engineering across the full MERN stack.',
  email: 'mdjisaun86@gmail.com',
  location: 'Remote / Worldwide',
  githubUrl: 'https://github.com/jisaunodb',
  linkedinUrl: '',
  facebookUrl: 'https://www.facebook.com/md.jisaun.3',
  whatsappNumber: '8801873992652',
  resumePdfUrl: '',
  availabilityStatus: 'AVAILABLE FOR PROJECTS',
  portfolioStats: DEFAULT_EDITABLE_STATS,
};

const FALLBACK_SETTINGS: PublicSettings = {
  whatsappNumber: '8801873992652',
  whatsappEnabled: true,
  whatsappDefaultMessage:
    'Hello FOYJUR RAHMAN, I visited your portfolio and would like to discuss a project.',
};

export function HomePage() {
  const [profile, setProfile] = useState<PublicProfile>(FALLBACK_PROFILE);
  const [settings, setSettings] = useState<PublicSettings>(FALLBACK_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [selectedService, setSelectedService] = useState('');

  useEffect(() => {
    document.documentElement.classList.add('dark');

    let active = true;
    async function loadPortfolio() {
      try {
        const [profileRes, settingsRes, servicesRes, skillsRes, expRes, projectsRes] =
          await Promise.all([
            publicApi.getProfile(),
            publicApi.getSettings(),
            publicApi.getServices(),
            publicApi.getSkills(),
            publicApi.getExperiences(),
            publicApi.getProjects(),
          ]);

        if (!active) return;
        setProfile(profileRes.profile);
        setSettings(settingsRes.settings);
        setServices(servicesRes.services);
        setSkills(skillsRes.skills);
        setExperiences(expRes.experiences);
        setProjects(projectsRes.projects);
      } catch {
        // Keep baseline layout readable if API is unreachable
      } finally {
        if (active) setProjectsLoading(false);
      }
    }

    loadPortfolio();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#07090F] text-[#E6EAF2]">
      <Navbar profile={profile} />
      <main>
        <Hero profile={profile} />
        <AboutSection profile={profile} experiences={experiences} skills={skills} />
        <ServicesSection
          services={services}
          onSelectService={(title) => setSelectedService(title)}
        />
        <WorkShowcase projects={projects} loading={projectsLoading} />
        <ContactSection
          profile={profile}
          settings={settings}
          services={services}
          selectedService={selectedService}
        />
      </main>
      <Footer profile={profile} />
      <WhatsAppFloat settings={settings} />
    </div>
  );
}
