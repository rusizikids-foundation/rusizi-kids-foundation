import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  PageId,
  WebsiteSettings,
  Program,
  ChildProfile,
  Announcement,
  Donor,
  Partner,
  GalleryItem,
  LeadershipMember,
  ChildRegistration,
  AdultMembership,
  ContactMessage,
  DonorInquiry,
  PartnershipInquiry,
  ShowcaseSlide,
} from '../types';
import {
  initialSettings,
  initialPrograms,
  initialChildren,
  initialAnnouncements,
  initialDonors,
  initialPartners,
  initialGallery,
  initialLeadership,
  initialShowcaseSlides,
} from '../constants/initialData';
import {
  changeAdminPasswordServer,
  computeSiteDataHash,
  fetchAdminAuthStatus,
  fetchLiveCmsState,
  fetchRemoteSiteData,
  fetchServerInquiries,
  GITHUB_TOKEN_STORAGE_KEY,
  IndexNowPingResult,
  loginAdminServer,
  publishSiteDataToGitHub,
  saveLiveCmsState,
  setupInitialAdminServer,
  SiteDataPayload,
  triggerIndexNowPing,
} from '../utils/cloudSync';
import {
  FALLBACK_LOGO_URL,
  FALLBACK_MENTORSHIP_URL,
  FALLBACK_PHOTO_URL,
  sanitizeImageUrl,
} from '../utils/imageFallback';
import {
  applyRouteSeoMetadata,
  getPathForPage,
  resolveRoute,
  syncStructuredDataJsonLd,
} from '../utils/routing';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface DataContextType {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  activeSection: string | null;
  navigateToPath: (path: string) => void;
  selectedProgramId: string | null;
  setSelectedProgramId: (id: string | null) => void;

  settings: WebsiteSettings;
  updateSettings: (settings: WebsiteSettings) => void;
  deleteImpactStat: (id: string) => void;
  deleteCoreValue: (id: string) => void;
  deleteFaq: (id: string) => void;

  programs: Program[];
  addProgram: (program: Omit<Program, 'id'>) => void;
  updateProgram: (id: string, program: Partial<Program>) => void;
  deleteProgram: (id: string) => void;

  children: ChildProfile[];
  addChild: (child: Omit<ChildProfile, 'id'>) => void;
  updateChild: (id: string, child: Partial<ChildProfile>) => void;
  deleteChild: (id: string) => void;

  announcements: Announcement[];
  addAnnouncement: (announcement: Omit<Announcement, 'id'>) => void;
  updateAnnouncement: (id: string, announcement: Partial<Announcement>) => void;
  deleteAnnouncement: (id: string) => void;

  donors: Donor[];
  addDonor: (donor: Omit<Donor, 'id'>) => void;
  updateDonor: (id: string, donor: Partial<Donor>) => void;
  deleteDonor: (id: string) => void;

  partners: Partner[];
  addPartner: (partner: Omit<Partner, 'id'>) => void;
  updatePartner: (id: string, partner: Partial<Partner>) => void;
  deletePartner: (id: string) => void;

  gallery: GalleryItem[];
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => void;
  updateGalleryItem: (id: string, item: Partial<GalleryItem>) => void;
  deleteGalleryItem: (id: string) => void;

  leadership: LeadershipMember[];
  addLeadership: (member: Omit<LeadershipMember, 'id'>) => void;
  updateLeadership: (id: string, member: Partial<LeadershipMember>) => void;
  deleteLeadership: (id: string) => void;

  childRegistrations: ChildRegistration[];
  submitChildRegistration: (
    reg: Omit<ChildRegistration, 'id' | 'dateSubmitted' | 'status'>
  ) => boolean;
  updateChildRegStatus: (id: string, status: ChildRegistration['status']) => void;
  deleteChildReg: (id: string) => void;

  adultMemberships: AdultMembership[];
  submitAdultMembership: (
    mem: Omit<AdultMembership, 'id' | 'dateSubmitted' | 'status'>
  ) => boolean;
  updateAdultMemStatus: (id: string, status: AdultMembership['status']) => void;
  deleteAdultMem: (id: string) => void;

  contactMessages: ContactMessage[];
  submitContactMessage: (msg: Omit<ContactMessage, 'id' | 'dateSubmitted' | 'read'>) => boolean;
  markContactRead: (id: string) => void;
  deleteContactMessage: (id: string) => void;

  donorInquiries: DonorInquiry[];
  submitDonorInquiry: (inq: Omit<DonorInquiry, 'id' | 'dateSubmitted' | 'status'>) => boolean;
  updateDonorInquiryStatus: (id: string, status: DonorInquiry['status']) => void;
  deleteDonorInquiry: (id: string) => void;

  partnershipInquiries: PartnershipInquiry[];
  submitPartnershipInquiry: (
    inq: Omit<PartnershipInquiry, 'id' | 'dateSubmitted' | 'status'>
  ) => boolean;
  updatePartnershipInquiryStatus: (id: string, status: PartnershipInquiry['status']) => void;
  deletePartnershipInquiry: (id: string) => void;

  showcaseSlides: ShowcaseSlide[];
  addShowcaseSlide: (slide: Omit<ShowcaseSlide, 'id'>) => void;
  updateShowcaseSlide: (id: string, slide: Partial<ShowcaseSlide>) => void;
  deleteShowcaseSlide: (id: string) => void;

  isEditModeActive: boolean;
  setIsEditModeActive: (active: boolean) => void;
  toggleEditMode: () => void;
  adminTargetTab: string | null;
  setAdminTargetTab: (tab: string | null) => void;
  openAdminTab: (tab: string) => void;

  isAdminAuthenticated: boolean;
  adminEmail: string | null;
  checkAuthStatus: () => Promise<{
    needsInitialSetup: boolean;
    authenticated: boolean;
    email: string | null;
  }>;
  setupInitialAdmin: (
    email: string,
    pass: string
  ) => Promise<{ success: boolean; message: string }>;
  loginAdmin: (
    email: string,
    pass: string
  ) => Promise<{ success: boolean; message?: string; needsInitialSetup?: boolean }>;
  changeAdminPassword: (
    currentPass: string,
    newPass: string
  ) => Promise<{ success: boolean; message: string }>;
  logoutAdmin: () => void;

  toasts: Toast[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  resetAllData: () => void;

  // Real-Time Cloud DB, Dynamic AI Sync & IndexNow + Optional GitHub Backup
  cloudBackend: 'supabase' | 'server-db';
  indexNowKeyLocation: string;
  lastIndexNow: IndexNowPingResult | null;
  isPingingIndexNow: boolean;
  pingIndexNowNow: () => Promise<{
    success: boolean;
    message: string;
    indexNow?: IndexNowPingResult;
  }>;
  githubToken: string;
  setGithubToken: (token: string) => void;
  isPublishingLive: boolean;
  lastPublishedAt: string | null;
  hasUnpublishedChanges: boolean;
  publishLiveToAllDevices: (tokenOverride?: string) => Promise<{
    success: boolean;
    message: string;
    commitUrl?: string;
  }>;
  downloadSiteDataJson: () => void;
}

const DataContext = createContext<DataContextType | null>(null);

const STORAGE_KEYS = {
  SETTINGS: 'rkf_settings_v1',
  PROGRAMS: 'rkf_programs_v1',
  CHILDREN: 'rkf_children_v1',
  ANNOUNCEMENTS: 'rkf_announcements_v1',
  DONORS: 'rkf_donors_v1',
  PARTNERS: 'rkf_partners_v1',
  GALLERY: 'rkf_gallery_v1',
  LEADERSHIP: 'rkf_leadership_v1',
  CHILD_REGS: 'rkf_child_regs_v1',
  ADULT_MEMS: 'rkf_adult_mems_v1',
  CONTACT_MSGS: 'rkf_contact_msgs_v1',
  DONOR_INQS: 'rkf_donor_inqs_v1',
  PARTNER_INQS: 'rkf_partner_inqs_v1',
  SHOWCASE_SLIDES: 'rkf_slides_v1',
  LAST_SYNCED_AT: 'rkf_last_synced_at_v1',
  LAST_LOCAL_PUBLISH_AT: 'rkf_last_local_publish_at_v1',
  LAST_SERVER_HASH: 'rkf_last_server_hash_v1',
  HAS_UNPUBLISHED: 'rkf_has_unpublished_v1',
};

function mergeById<T extends { id: string }>(primary: T[], secondary: T[]): T[] {
  const seen = new Set(primary.map((item) => item.id));
  return [...primary, ...secondary.filter((item) => !seen.has(item.id))];
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRoute =
    typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : resolveRoute('/');

  // Admin auth token stays strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const adminTokenRef = useRef<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const isAdminAuthenticated = Boolean(adminToken);

  const [activePage, setActivePageRaw] = useState<PageId>(() =>
    initialRoute.page === 'admin' ? 'home' : initialRoute.page
  );
  const [activeSection, setActiveSection] = useState<string | null>(
    initialRoute.sectionId || null
  );
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);

  const navigateToPath = (rawPath: string) => {
    const resolved = resolveRoute(rawPath);
    const targetPath = resolved.path;
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState(
        { page: resolved.page, sectionId: resolved.sectionId || null },
        '',
        targetPath
      );
    }
    setActivePageRaw(resolved.page);
    setActiveSection(resolved.sectionId || null);
    applyRouteSeoMetadata(targetPath);
    if (!resolved.sectionId && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const setActivePage = (page: PageId) => {
    const targetPath = getPathForPage(page);
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({ page, sectionId: null }, '', targetPath);
    }
    setActivePageRaw(page);
    setActiveSection(null);
    applyRouteSeoMetadata(targetPath);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Purge legacy client-stored credential flags if present
    try {
      localStorage.removeItem('rkf_admin_auth_v1');
      localStorage.removeItem('rkf_admin_pass_v1');
    } catch {
      // ignore
    }

    applyRouteSeoMetadata(window.location.pathname);

    const handlePopState = () => {
      const resolved = resolveRoute(window.location.pathname);
      if (resolved.page === 'admin' && !adminTokenRef.current) {
        setActivePageRaw('home');
        setActiveSection(null);
        applyRouteSeoMetadata('/');
        return;
      }
      setActivePageRaw(resolved.page);
      setActiveSection(resolved.sectionId || null);
      applyRouteSeoMetadata(resolved.path);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadStored = <T,>(key: string, fallback: T): T => {
    try {
      const saved = localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

  const persistImmediate = (key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage quota errors
    }
  };

  const normalizeSettings = (raw?: Partial<WebsiteSettings>): WebsiteSettings => {
    const merged: WebsiteSettings = { ...initialSettings, ...(raw || {}) };
    merged.primaryLogo = sanitizeImageUrl(merged.primaryLogo, FALLBACK_LOGO_URL);
    merged.emblemLogo = sanitizeImageUrl(
      merged.emblemLogo || merged.primaryLogo,
      merged.primaryLogo || FALLBACK_LOGO_URL
    );
    merged.heroImage = sanitizeImageUrl(
      merged.heroImage,
      initialSettings.heroImage || FALLBACK_PHOTO_URL
    );
    merged.aboutHeroImage = sanitizeImageUrl(
      merged.aboutHeroImage,
      initialSettings.aboutHeroImage || FALLBACK_MENTORSHIP_URL
    );
    if (!Array.isArray(merged.stats)) {
      merged.stats = initialSettings.stats;
    }
    if (!Array.isArray(merged.officialPhones) || merged.officialPhones.length === 0) {
      merged.officialPhones = initialSettings.officialPhones;
    } else {
      merged.officialPhones = merged.officialPhones
        .map((p) => (typeof p === 'string' ? p.trim() : ''))
        .filter(Boolean);
    }
    // Migrate stale cached legacy phone list if present from older browser storage
    const hasLegacyOldNumber = merged.officialPhones.some((p) =>
      p.replace(/\s+/g, '').includes('794228258')
    );
    if (hasLegacyOldNumber) {
      merged.officialPhones = initialSettings.officialPhones;
    }
    if (
      !merged.donationAirtelPhone ||
      merged.donationAirtelPhone.replace(/\s+/g, '').includes('794228258')
    ) {
      merged.donationAirtelPhone = initialSettings.donationAirtelPhone;
    }
    if (!Array.isArray(merged.aboutCoreValues)) {
      merged.aboutCoreValues = initialSettings.aboutCoreValues;
    }
    if (!Array.isArray(merged.aboutStoryParagraphs)) {
      merged.aboutStoryParagraphs = initialSettings.aboutStoryParagraphs;
    }
    if (!Array.isArray(merged.faqs)) {
      merged.faqs = initialSettings.faqs;
    }
    return merged;
  };

  const [settings, setSettings] = useState<WebsiteSettings>(() => {
    const loaded = loadStored<Partial<WebsiteSettings>>(STORAGE_KEYS.SETTINGS, initialSettings);
    const merged = normalizeSettings(loaded);
    if (!merged.registrationWhatsAppUrl) {
      merged.registrationWhatsAppUrl = initialSettings.registrationWhatsAppUrl;
    }
    if (!merged.registrationWhatsAppTitle) {
      merged.registrationWhatsAppTitle = initialSettings.registrationWhatsAppTitle;
    }
    if (!merged.registrationWhatsAppSubtitle) {
      merged.registrationWhatsAppSubtitle = initialSettings.registrationWhatsAppSubtitle;
    }
    if (!merged.registrationWhatsAppMessage) {
      merged.registrationWhatsAppMessage = initialSettings.registrationWhatsAppMessage;
    }
    if (!merged.registrationWhatsAppButtonText) {
      merged.registrationWhatsAppButtonText = initialSettings.registrationWhatsAppButtonText;
    }
    if (!merged.adultWhatsAppTitle) {
      merged.adultWhatsAppTitle = initialSettings.adultWhatsAppTitle;
    }
    if (!merged.adultWhatsAppSubtitle) {
      merged.adultWhatsAppSubtitle = initialSettings.adultWhatsAppSubtitle;
    }
    if (!merged.adultWhatsAppMessage) {
      merged.adultWhatsAppMessage = initialSettings.adultWhatsAppMessage;
    }
    if (!merged.adultWhatsAppButtonText) {
      merged.adultWhatsAppButtonText = initialSettings.adultWhatsAppButtonText;
    }
    if (merged.socialLinks && !merged.socialLinks.whatsAppGroup) {
      merged.socialLinks.whatsAppGroup = 'https://chat.whatsapp.com/FysXKjXF5GG3eW5kSPy044';
    }
    if (!merged.googleMapsShareUrl) {
      merged.googleMapsShareUrl = initialSettings.googleMapsShareUrl;
    }
    if (
      !merged.googleMapsEmbedUrl ||
      merged.googleMapsEmbedUrl.includes('q=Rusizi,%20Western%20Province,%20Rwanda')
    ) {
      merged.googleMapsEmbedUrl = initialSettings.googleMapsEmbedUrl;
    }
    if (!merged.donationMomoUssdCode) {
      merged.donationMomoUssdCode = initialSettings.donationMomoUssdCode;
    }
    if (!merged.donationMomoPhone) {
      merged.donationMomoPhone = initialSettings.donationMomoPhone;
    }
    if (!merged.donationAirtelPhone) {
      merged.donationAirtelPhone = initialSettings.donationAirtelPhone;
    }
    if (!merged.donationAccountName) {
      merged.donationAccountName = initialSettings.donationAccountName;
    }
    return merged;
  });

  const normalizeSlides = (items: ShowcaseSlide[]): ShowcaseSlide[] =>
    items.map((slide, idx) => {
      const seed =
        initialShowcaseSlides.find((item) => item.id === slide.id) ||
        initialShowcaseSlides[idx % initialShowcaseSlides.length];
      return {
        ...seed,
        ...slide,
        image: sanitizeImageUrl(slide.image, seed.image),
      };
    });

  const normalizePrograms = (items: Program[]): Program[] =>
    items.map((prog, idx) => {
      const seed =
        initialPrograms.find((item) => item.id === prog.id) ||
        initialPrograms[idx % initialPrograms.length];
      return {
        ...prog,
        image: sanitizeImageUrl(prog.image, seed.image),
      };
    });

  const normalizeChildren = (items: ChildProfile[]): ChildProfile[] =>
    items.map((child, idx) => {
      const seed =
        initialChildren.find((item) => item.id === child.id) ||
        initialChildren[idx % initialChildren.length];
      return {
        ...child,
        photo: sanitizeImageUrl(child.photo, seed.photo),
      };
    });

  const normalizeAnnouncements = (items: Announcement[]): Announcement[] =>
    items.map((ann, idx) => {
      const seed =
        initialAnnouncements.find((item) => item.id === ann.id) ||
        initialAnnouncements[idx % initialAnnouncements.length];
      return {
        ...ann,
        image: sanitizeImageUrl(ann.image, seed.image),
      };
    });

  const normalizeDonors = (items: Donor[]): Donor[] =>
    items.map((d, idx) => {
      const seed =
        initialDonors.find((item) => item.id === d.id) ||
        initialDonors[idx % initialDonors.length];
      const normalizedPhoto = sanitizeImageUrl(d.photo || d.logo, seed.photo);
      return {
        ...seed,
        ...d,
        photo: normalizedPhoto,
        logo: d.logo ? sanitizeImageUrl(d.logo, normalizedPhoto) : d.logo,
        role: d.role || d.tier || seed.role,
        contribution: d.contribution || seed.contribution || d.description,
        contributionDate: d.contributionDate || seed.contributionDate,
      };
    });

  const normalizePartners = (items: Partner[]): Partner[] =>
    items.map((p, idx) => {
      const seed =
        initialPartners.find((item) => item.id === p.id) ||
        initialPartners[idx % initialPartners.length];
      const normalizedPhoto = sanitizeImageUrl(p.photo || p.logo, seed.photo);
      return {
        ...seed,
        ...p,
        photo: normalizedPhoto,
        logo: p.logo ? sanitizeImageUrl(p.logo, normalizedPhoto) : p.logo,
        role: p.role || seed.role,
        contribution: p.contribution || seed.contribution || p.description,
        contributionDate: p.contributionDate || seed.contributionDate,
      };
    });

  const normalizeGallery = (items: GalleryItem[]): GalleryItem[] =>
    items.map((item, idx) => {
      const seed =
        initialGallery.find((g) => g.id === item.id) ||
        initialGallery[idx % initialGallery.length];
      return {
        ...item,
        url: sanitizeImageUrl(item.url, seed.url),
      };
    });

  const normalizeLeadership = (items: LeadershipMember[]): LeadershipMember[] =>
    items.map((member, idx) => {
      const seed =
        initialLeadership.find((l) => l.id === member.id) ||
        initialLeadership[idx % initialLeadership.length];
      return {
        ...member,
        photo: sanitizeImageUrl(member.photo, seed.photo),
      };
    });

  const [showcaseSlides, setShowcaseSlides] = useState<ShowcaseSlide[]>(() => {
    const loaded = loadStored<ShowcaseSlide[]>(STORAGE_KEYS.SHOWCASE_SLIDES, initialShowcaseSlides);
    return Array.isArray(loaded) ? normalizeSlides(loaded) : initialShowcaseSlides;
  });

  const [isEditModeActive, setIsEditModeActive] = useState<boolean>(false);
  const [adminTargetTab, setAdminTargetTab] = useState<string | null>(null);

  const toggleEditMode = () => {
    setIsEditModeActive((prev) => !prev);
    addToast(
      !isEditModeActive
        ? 'Live Edit Mode Active: Quick edit badges enabled across the site'
        : 'Live Edit Mode Deactivated',
      'info'
    );
  };

  const openAdminTab = (tab: string) => {
    setAdminTargetTab(tab);
    setActivePage('admin');
  };

  const [programs, setPrograms] = useState<Program[]>(() => {
    const loaded = loadStored<Program[]>(STORAGE_KEYS.PROGRAMS, initialPrograms);
    return Array.isArray(loaded) ? normalizePrograms(loaded) : initialPrograms;
  });
  const [childrenList, setChildrenList] = useState<ChildProfile[]>(() => {
    const loaded = loadStored<ChildProfile[]>(STORAGE_KEYS.CHILDREN, initialChildren);
    return Array.isArray(loaded) ? normalizeChildren(loaded) : initialChildren;
  });
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const loaded = loadStored<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, initialAnnouncements);
    return Array.isArray(loaded) ? normalizeAnnouncements(loaded) : initialAnnouncements;
  });
  const [donors, setDonors] = useState<Donor[]>(() => {
    const loaded = loadStored<Donor[]>(STORAGE_KEYS.DONORS, initialDonors);
    return Array.isArray(loaded) ? normalizeDonors(loaded) : initialDonors;
  });
  const [partners, setPartners] = useState<Partner[]>(() => {
    const loaded = loadStored<Partner[]>(STORAGE_KEYS.PARTNERS, initialPartners);
    return Array.isArray(loaded) ? normalizePartners(loaded) : initialPartners;
  });
  const [gallery, setGallery] = useState<GalleryItem[]>(() => {
    const loaded = loadStored<GalleryItem[]>(STORAGE_KEYS.GALLERY, initialGallery);
    return Array.isArray(loaded) ? normalizeGallery(loaded) : initialGallery;
  });
  const [leadership, setLeadership] = useState<LeadershipMember[]>(() => {
    const loaded = loadStored<LeadershipMember[]>(STORAGE_KEYS.LEADERSHIP, initialLeadership);
    if (!Array.isArray(loaded)) {
      return initialLeadership;
    }
    const legacyNames = ['Amissa Bora', 'Jean Paul N.', 'Claudine M.', 'Eric K.'];
    const isExactLegacySeed =
      loaded.length === 4 &&
      loaded.every((m, idx) => m.id === `lead-${idx + 1}` && legacyNames.includes(m.name));
    return isExactLegacySeed ? initialLeadership : normalizeLeadership(loaded);
  });

  // Registrations & inquiries
  const [childRegistrations, setChildRegistrations] = useState<ChildRegistration[]>(() =>
    loadStored(STORAGE_KEYS.CHILD_REGS, [
      {
        id: 'reg-demo-1',
        childName: 'Jean Paul M.',
        age: 12,
        school: 'GS Rusizi',
        classLevel: 'Primary 6',
        fatherName: 'Michel M.',
        motherName: 'Beata N.',
        caregiverIdNumber: '1198480012345678',
        caregiverPhone: '+250 788 123 456',
        activitiesInterest: ['Dance', 'Traditional Dance'],
        parentConsent: true,
        dateSubmitted: '2026-03-02',
        status: 'approved',
      },
    ])
  );

  const [adultMemberships, setAdultMemberships] = useState<AdultMembership[]>(() =>
    loadStored(STORAGE_KEYS.ADULT_MEMS, [
      {
        id: 'mem-demo-1',
        applicantName: 'Clarisse Uwase',
        age: 26,
        province: 'Western Province',
        district: 'Rusizi',
        idNumber: '1199880098765432',
        email: 'clarisse.u@gmail.com',
        phone: '+250 783 654 321',
        membershipCategory: 'Volunteer Mentor',
        motivation:
          'Passionate about mentoring young girls in traditional arts and secondary school tuition.',
        dateSubmitted: '2026-03-05',
        status: 'approved',
      },
    ])
  );

  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    loadStored(STORAGE_KEYS.CONTACT_MSGS, [
      {
        id: 'msg-demo-1',
        name: 'Pastor Emmanuel',
        email: 'emmanuel@faithchurch.rw',
        phone: '+250 788 445 566',
        subject: 'Youth Arts Collaboration in Rusizi',
        message:
          'We appreciate the noble work of Rusizi Kids Foundation. We would like to host a joint cultural celebration.',
        dateSubmitted: '2026-03-08',
        read: false,
      },
    ])
  );

  const [donorInquiries, setDonorInquiries] = useState<DonorInquiry[]>(() =>
    loadStored(STORAGE_KEYS.DONOR_INQS, [])
  );
  const [partnershipInquiries, setPartnershipInquiries] = useState<PartnershipInquiry[]>(() =>
    loadStored(STORAGE_KEYS.PARTNER_INQS, [])
  );

  // Cloud DB, IndexNow & GitHub Sync states
  const [cloudBackend, setCloudBackend] = useState<'supabase' | 'server-db'>('server-db');
  const [indexNowKeyLocation, setIndexNowKeyLocation] = useState<string>('');
  const [lastIndexNow, setLastIndexNow] = useState<IndexNowPingResult | null>(null);
  const [isPingingIndexNow, setIsPingingIndexNow] = useState<boolean>(false);

  const [githubToken, setGithubTokenState] = useState<string>(() => {
    try {
      return localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [isPublishingLive, setIsPublishingLive] = useState<boolean>(false);
  const [lastPublishedAt, setLastPublishedAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.LAST_SYNCED_AT);
    } catch {
      return null;
    }
  });
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState<boolean>(() =>
    loadStored(STORAGE_KEYS.HAS_UNPUBLISHED, false)
  );

  const autoSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activePublishPromiseRef = useRef<Promise<{
    success: boolean;
    message: string;
    commitUrl?: string;
  }> | null>(null);
  const pendingRevisionRef = useRef<number>(0);

  const latestDataRef = useRef({
    settings,
    showcaseSlides,
    programs,
    childrenList,
    announcements,
    donors,
    partners,
    gallery,
    leadership,
    githubToken,
  });

  latestDataRef.current = {
    settings,
    showcaseSlides,
    programs,
    childrenList,
    announcements,
    donors,
    partners,
    gallery,
    leadership,
    githubToken,
  };

  useEffect(() => {
    return () => {
      if (autoSyncTimerRef.current) {
        clearTimeout(autoSyncTimerRef.current);
      }
    };
  }, []);

  // Keep client-side FAQPage + NGO JSON-LD synchronized dynamically with live CMS settings & programs
  useEffect(() => {
    syncStructuredDataJsonLd({
      foundationName: settings.foundationName,
      abbreviation: settings.abbreviation,
      slogan: settings.slogan,
      mission: settings.mission,
      location: settings.location,
      officialEmail: settings.officialEmail,
      officialPhones: settings.officialPhones,
      socialLinks: settings.socialLinks,
      faqs: settings.faqs,
      programs,
    });
  }, [settings, programs]);

  const applyServerSnapshot = (remote: SiteDataPayload) => {
    const nextSettings = normalizeSettings(remote.settings);
    const nextSlides = Array.isArray(remote.showcaseSlides)
      ? normalizeSlides(remote.showcaseSlides)
      : initialShowcaseSlides;
    const nextPrograms = Array.isArray(remote.programs)
      ? normalizePrograms(remote.programs)
      : initialPrograms;
    const nextChildren = Array.isArray(remote.children)
      ? normalizeChildren(remote.children)
      : initialChildren;
    const nextAnnouncements = Array.isArray(remote.announcements)
      ? normalizeAnnouncements(remote.announcements)
      : initialAnnouncements;
    const nextDonors = Array.isArray(remote.donors)
      ? normalizeDonors(remote.donors)
      : initialDonors;
    const nextPartners = Array.isArray(remote.partners)
      ? normalizePartners(remote.partners)
      : initialPartners;
    const nextGallery = Array.isArray(remote.gallery)
      ? normalizeGallery(remote.gallery)
      : initialGallery;
    const nextLeadership = Array.isArray(remote.leadership)
      ? normalizeLeadership(remote.leadership)
      : initialLeadership;

    const serverHash = computeSiteDataHash(remote);
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(nextSettings));
      localStorage.setItem(STORAGE_KEYS.SHOWCASE_SLIDES, JSON.stringify(nextSlides));
      localStorage.setItem(STORAGE_KEYS.PROGRAMS, JSON.stringify(nextPrograms));
      localStorage.setItem(STORAGE_KEYS.CHILDREN, JSON.stringify(nextChildren));
      localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(nextAnnouncements));
      localStorage.setItem(STORAGE_KEYS.DONORS, JSON.stringify(nextDonors));
      localStorage.setItem(STORAGE_KEYS.PARTNERS, JSON.stringify(nextPartners));
      localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(nextGallery));
      localStorage.setItem(STORAGE_KEYS.LEADERSHIP, JSON.stringify(nextLeadership));
      localStorage.setItem(STORAGE_KEYS.LAST_SERVER_HASH, serverHash);
      localStorage.setItem(STORAGE_KEYS.HAS_UNPUBLISHED, JSON.stringify(false));
      if (remote.publishedAt) {
        localStorage.setItem(STORAGE_KEYS.LAST_SYNCED_AT, remote.publishedAt);
      }
    } catch {
      // ignore storage quota errors
    }

    latestDataRef.current = {
      ...latestDataRef.current,
      settings: nextSettings,
      showcaseSlides: nextSlides,
      programs: nextPrograms,
      childrenList: nextChildren,
      announcements: nextAnnouncements,
      donors: nextDonors,
      partners: nextPartners,
      gallery: nextGallery,
      leadership: nextLeadership,
    };

    setSettings(nextSettings);
    setShowcaseSlides(nextSlides);
    setPrograms(nextPrograms);
    setChildrenList(nextChildren);
    setAnnouncements(nextAnnouncements);
    setDonors(nextDonors);
    setPartners(nextPartners);
    setGallery(nextGallery);
    setLeadership(nextLeadership);
    if (remote.publishedAt) {
      setLastPublishedAt(remote.publishedAt);
    }
    setHasUnpublishedChanges(false);
  };

  const executeCloudPublish = async (
    tokenOverride?: string,
    isAuto: boolean = false,
    suppressSuccessToast: boolean = false
  ): Promise<{ success: boolean; message: string; commitUrl?: string }> => {
    if (autoSyncTimerRef.current) {
      clearTimeout(autoSyncTimerRef.current);
      autoSyncTimerRef.current = null;
    }

    const activeAdminToken = adminTokenRef.current?.trim() || '';
    const activeGithubToken = (tokenOverride ?? latestDataRef.current.githubToken).trim();

    if (!activeAdminToken && !activeGithubToken) {
      const msg =
        'Sign in as Administrator (or add an optional GitHub Sync Token) to sync changes live.';
      if (!isAuto) {
        addToast(msg, 'error');
      }
      return { success: false, message: msg };
    }

    if (activePublishPromiseRef.current) {
      await activePublishPromiseRef.current.catch(() => undefined);
    }

    const run = async () => {
      const startRevision = pendingRevisionRef.current;
      const snap = latestDataRef.current;
      const payload: SiteDataPayload = {
        version: 1,
        publishedAt: new Date().toISOString(),
        settings: snap.settings,
        showcaseSlides: snap.showcaseSlides,
        programs: snap.programs,
        children: snap.childrenList,
        announcements: snap.announcements,
        donors: snap.donors,
        partners: snap.partners,
        gallery: snap.gallery,
        leadership: snap.leadership,
      };

      setIsPublishingLive(true);

      let serverSuccess = false;
      let serverMessage = '';
      if (activeAdminToken) {
        const cloudRes = await saveLiveCmsState(payload, activeAdminToken);
        serverSuccess = cloudRes.success;
        serverMessage = cloudRes.message;
        if (cloudRes.cloudBackend) {
          setCloudBackend(cloudRes.cloudBackend);
        }
        if (cloudRes.indexNow) {
          setLastIndexNow(cloudRes.indexNow);
        }
        if (cloudRes.data?.publishedAt) {
          payload.publishedAt = cloudRes.data.publishedAt;
        }
      }

      let githubRes: { success: boolean; message: string; commitUrl?: string } | null = null;
      if (activeGithubToken) {
        githubRes = await publishSiteDataToGitHub(payload, activeGithubToken);
      }

      setIsPublishingLive(false);

      const overallSuccess = serverSuccess || Boolean(githubRes?.success);
      const finalMessage =
        githubRes?.success && serverSuccess
          ? `${serverMessage} Also pushed to GitHub.`
          : serverSuccess
          ? serverMessage
          : githubRes?.message || serverMessage || 'Sync failed.';

      if (overallSuccess) {
        setLastPublishedAt(payload.publishedAt);
        try {
          localStorage.setItem(STORAGE_KEYS.LAST_SYNCED_AT, payload.publishedAt);
          localStorage.setItem(STORAGE_KEYS.LAST_LOCAL_PUBLISH_AT, payload.publishedAt);
          localStorage.setItem(STORAGE_KEYS.LAST_SERVER_HASH, computeSiteDataHash(payload));
        } catch {
          // ignore
        }

        if (pendingRevisionRef.current === startRevision) {
          setHasUnpublishedChanges(false);
          try {
            localStorage.setItem(STORAGE_KEYS.HAS_UNPUBLISHED, JSON.stringify(false));
          } catch {
            // ignore
          }
          if (!suppressSuccessToast) {
            addToast(
              isAuto
                ? 'Synced live to Cloud DB, /llms.txt, /sitemap.xml & IndexNow'
                : finalMessage,
              'success'
            );
          }
        } else {
          autoSyncTimerRef.current = setTimeout(() => {
            void executeCloudPublish(undefined, true, false);
          }, 500);
        }
      } else {
        addToast(isAuto ? `Sync warning: ${finalMessage}` : finalMessage, 'error');
      }

      return {
        success: overallSuccess,
        message: finalMessage,
        commitUrl: githubRes?.commitUrl,
      };
    };

    const promise = run().finally(() => {
      if (activePublishPromiseRef.current === promise) {
        activePublishPromiseRef.current = null;
      }
    });
    activePublishPromiseRef.current = promise;
    return promise;
  };

  const setGithubToken = (token: string) => {
    setGithubTokenState(token);
    latestDataRef.current.githubToken = token;
    try {
      if (token.trim()) {
        localStorage.setItem(GITHUB_TOKEN_STORAGE_KEY, token.trim());
      } else {
        localStorage.removeItem(GITHUB_TOKEN_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const markLocalChangesPending = (
    immediate: boolean = false,
    suppressSuccessToast: boolean = false
  ) => {
    pendingRevisionRef.current += 1;
    setHasUnpublishedChanges(true);
    try {
      localStorage.setItem(STORAGE_KEYS.HAS_UNPUBLISHED, JSON.stringify(true));
      localStorage.setItem(STORAGE_KEYS.LAST_LOCAL_PUBLISH_AT, new Date().toISOString());
    } catch {
      // ignore
    }

    if (adminTokenRef.current?.trim() || latestDataRef.current.githubToken.trim()) {
      if (autoSyncTimerRef.current) {
        clearTimeout(autoSyncTimerRef.current);
        autoSyncTimerRef.current = null;
      }
      if (immediate) {
        void executeCloudPublish(undefined, true, suppressSuccessToast);
      } else {
        autoSyncTimerRef.current = setTimeout(() => {
          void executeCloudPublish(undefined, true, suppressSuccessToast);
        }, 450);
      }
    }
  };

  // Real-time fetch from /api/cms + EventSource (/api/cms/stream) + fallback /site-data.json
  useEffect(() => {
    let active = true;
    let eventSource: EventSource | null = null;

    const syncFromServer = async () => {
      const liveState = await fetchLiveCmsState();
      if (!active) return;

      let remote: SiteDataPayload | null = null;
      if (liveState) {
        setCloudBackend(liveState.cloudBackend);
        if (liveState.indexNowKeyLocation) {
          setIndexNowKeyLocation(liveState.indexNowKeyLocation);
        }
        if (liveState.lastIndexNow) {
          setLastIndexNow(liveState.lastIndexNow);
        }
        remote = liveState.data;
      } else {
        remote = await fetchRemoteSiteData();
      }

      if (!active || !remote) return;

      const lastLocalPublishAt = (() => {
        try {
          return localStorage.getItem(STORAGE_KEYS.LAST_LOCAL_PUBLISH_AT);
        } catch {
          return null;
        }
      })();
      if (lastLocalPublishAt && remote.publishedAt) {
        const remoteTs = Date.parse(remote.publishedAt);
        const localPublishTs = Date.parse(lastLocalPublishAt);
        if (!Number.isNaN(remoteTs) && !Number.isNaN(localPublishTs) && remoteTs < localPublishTs) {
          return;
        }
      }

      const serverHash = computeSiteDataHash(remote);
      const storedServerHash = (() => {
        try {
          return localStorage.getItem(STORAGE_KEYS.LAST_SERVER_HASH);
        } catch {
          return null;
        }
      })();
      const localHasEdits = loadStored<boolean>(STORAGE_KEYS.HAS_UNPUBLISHED, false);

      if (storedServerHash !== serverHash || !localHasEdits) {
        applyServerSnapshot(remote);
      }
    };

    void syncFromServer();

    // Subscribe to real-time server push events so public visitors receive Admin edits live
    if (typeof EventSource !== 'undefined') {
      try {
        eventSource = new EventSource('/api/cms/stream');
        eventSource.addEventListener('cms-update', (evt) => {
          if (!active) return;
          try {
            const payload = JSON.parse((evt as MessageEvent).data) as SiteDataPayload;
            if (!payload || !payload.settings) return;
            // Do not clobber newer local edits currently saving/unpublished
            const localHasEdits = loadStored<boolean>(STORAGE_KEYS.HAS_UNPUBLISHED, false);
            if (localHasEdits) return;
            const lastLocalPublishAt = (() => {
              try {
                return localStorage.getItem(STORAGE_KEYS.LAST_LOCAL_PUBLISH_AT);
              } catch {
                return null;
              }
            })();
            if (lastLocalPublishAt && payload.publishedAt) {
              const remoteTs = Date.parse(payload.publishedAt);
              const localTs = Date.parse(lastLocalPublishAt);
              if (!Number.isNaN(remoteTs) && !Number.isNaN(localTs) && remoteTs < localTs) {
                return;
              }
            }
            applyServerSnapshot(payload);
          } catch {
            // ignore malformed event payload
          }
        });
      } catch {
        // ignore if EventSource unavailable
      }
    }

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        void syncFromServer();
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void syncFromServer();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      active = false;
      eventSource?.close();
      window.removeEventListener('pageshow', handlePageShow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Persist local caches for offline resilience
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.PROGRAMS, programs);
  }, [programs]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.CHILDREN, childrenList);
  }, [childrenList]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.ANNOUNCEMENTS, announcements);
  }, [announcements]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.DONORS, donors);
  }, [donors]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.PARTNERS, partners);
  }, [partners]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.GALLERY, gallery);
  }, [gallery]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.LEADERSHIP, leadership);
  }, [leadership]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.CHILD_REGS, childRegistrations);
  }, [childRegistrations]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.ADULT_MEMS, adultMemberships);
  }, [adultMemberships]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.CONTACT_MSGS, contactMessages);
  }, [contactMessages]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.DONOR_INQS, donorInquiries);
  }, [donorInquiries]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.PARTNER_INQS, partnershipInquiries);
  }, [partnershipInquiries]);
  useEffect(() => {
    persistImmediate(STORAGE_KEYS.SHOWCASE_SLIDES, showcaseSlides);
  }, [showcaseSlides]);

  // Settings
  const updateSettings = (newSettings: WebsiteSettings) => {
    const normalizedPhones = Array.isArray(newSettings.officialPhones)
      ? newSettings.officialPhones
          .map((p) => (typeof p === 'string' ? p.trim() : ''))
          .filter(Boolean)
      : initialSettings.officialPhones;
    const cleaned: WebsiteSettings = {
      ...newSettings,
      officialPhones: normalizedPhones,
    };
    latestDataRef.current.settings = cleaned;
    persistImmediate(STORAGE_KEYS.SETTINGS, cleaned);
    setSettings(cleaned);
    markLocalChangesPending(true);
    addToast(
      adminTokenRef.current
        ? 'Website settings saved & syncing to Cloud DB...'
        : 'Website settings saved locally.',
      'success'
    );
  };

  const deleteImpactStat = (id: string) => {
    const current = latestDataRef.current.settings;
    const nextStats = (current.stats || []).filter((s) => s.id !== id);
    const nextSettings: WebsiteSettings = { ...current, stats: nextStats };
    latestDataRef.current.settings = nextSettings;
    persistImmediate(STORAGE_KEYS.SETTINGS, nextSettings);
    setSettings(nextSettings);
    markLocalChangesPending(true, true);
    addToast('Permanently deleted and synced.', 'success');
  };

  const deleteCoreValue = (id: string) => {
    const current = latestDataRef.current.settings;
    const nextValues = (current.aboutCoreValues || []).filter((v) => v.id !== id);
    const nextSettings: WebsiteSettings = { ...current, aboutCoreValues: nextValues };
    latestDataRef.current.settings = nextSettings;
    persistImmediate(STORAGE_KEYS.SETTINGS, nextSettings);
    setSettings(nextSettings);
    markLocalChangesPending(true, true);
    addToast('Permanently deleted and synced.', 'success');
  };

  const deleteFaq = (id: string) => {
    const current = latestDataRef.current.settings;
    const nextFaqs = (current.faqs || []).filter((f) => f.id !== id);
    const nextSettings: WebsiteSettings = { ...current, faqs: nextFaqs };
    latestDataRef.current.settings = nextSettings;
    persistImmediate(STORAGE_KEYS.SETTINGS, nextSettings);
    setSettings(nextSettings);
    markLocalChangesPending(true, true);
    addToast('FAQ deleted and synced to live schema.', 'success');
  };

  // Showcase Slides CRUD
  const addShowcaseSlide = (slide: Omit<ShowcaseSlide, 'id'>) => {
    const id = 'slide-' + Date.now();
    const next = [...latestDataRef.current.showcaseSlides, { ...slide, id }];
    latestDataRef.current.showcaseSlides = next;
    persistImmediate(STORAGE_KEYS.SHOWCASE_SLIDES, next);
    setShowcaseSlides(next);
    markLocalChangesPending();
    addToast('Homepage photo slide added successfully', 'success');
  };

  const updateShowcaseSlide = (id: string, updated: Partial<ShowcaseSlide>) => {
    const next = latestDataRef.current.showcaseSlides.map((s) =>
      s.id === id ? { ...s, ...updated } : s
    );
    latestDataRef.current.showcaseSlides = next;
    persistImmediate(STORAGE_KEYS.SHOWCASE_SLIDES, next);
    setShowcaseSlides(next);
    markLocalChangesPending();
    addToast('Homepage photo slide updated live', 'success');
  };

  const deleteShowcaseSlide = (id: string) => {
    const next = latestDataRef.current.showcaseSlides.filter((s) => s.id !== id);
    latestDataRef.current.showcaseSlides = next;
    persistImmediate(STORAGE_KEYS.SHOWCASE_SLIDES, next);
    setShowcaseSlides(next);
    markLocalChangesPending(true, true);
    addToast('Permanently deleted and synced.', 'success');
  };

  // Programs CRUD
  const addProgram = (item: Omit<Program, 'id'>) => {
    const id = 'prog-' + Date.now();
    const next = [{ ...item, id }, ...latestDataRef.current.programs];
    latestDataRef.current.programs = next;
    persistImmediate(STORAGE_KEYS.PROGRAMS, next);
    setPrograms(next);
    markLocalChangesPending();
    addToast('New program created', 'success');
  };

  const updateProgram = (id: string, updated: Partial<Program>) => {
    const next = latestDataRef.current.programs.map((p) =>
      p.id === id ? { ...p, ...updated } : p
    );
    latestDataRef.current.programs = next;
    persistImmediate(STORAGE_KEYS.PROGRAMS, next);
    setPrograms(next);
    markLocalChangesPending();
    addToast('Program updated', 'success');
  };

  const deleteProgram = (id: string) => {
    const next = latestDataRef.current.programs.filter((p) => p.id !== id);
    latestDataRef.current.programs = next;
    persistImmediate(STORAGE_KEYS.PROGRAMS, next);
    setPrograms(next);
    markLocalChangesPending(true, true);
    addToast('Permanently deleted and synced.', 'success');
  };

  // Children Profiles CRUD
  const addChild = (item: Omit<ChildProfile, 'id'>) => {
    const id = 'child-' + Date.now();
    const next = [{ ...item, id }, ...latestDataRef.current.childrenList];
    latestDataRef.current.childrenList = next;
    persistImmediate(STORAGE_KEYS.CHILDREN, next);
    setChildrenList(next);
    markLocalChangesPending();
    addToast('Child profile added with privacy consent', 'success');
  };

  const updateChild = (id: string, updated: Partial<ChildProfile>) => {
    const next = latestDataRef.current.childrenList.map((c) =>
      c.id === id ? { ...c, ...updated } : c
    );
    latestDataRef.current.childrenList = next;
    persistImmediate(STORAGE_KEYS.CHILDREN, next);
    setChildrenList(next);
    markLocalChangesPending();
    addToast('Child profile updated', 'success');
  };

  const deleteChild = (id: string) => {
    const next = latestDataRef.current.childrenList.filter((c) => c.id !== id);
    latestDataRef.current.childrenList = next;
    persistImmediate(STORAGE_KEYS.CHILDREN, next);
    setChildrenList(next);
    markLocalChangesPending(true, true);
    addToast('Permanently deleted and synced.', 'success');
  };

  // Announcements CRUD
  const addAnnouncement = (item: Omit<Announcement, 'id'>) => {
    const id = 'ann-' + Date.now();
    const next = [{ ...item, id }, ...latestDataRef.current.announcements];
    latestDataRef.current.announcements = next;
    persistImmediate(STORAGE_KEYS.ANNOUNCEMENTS, next);
    setAnnouncements(next);
    markLocalChangesPending();
    addToast('Announcement published', 'success');
  };

  const updateAnnouncement = (id: string, updated: Partial<Announcement>) => {
    const next = latestDataRef.current.announcements.map((a) =>
      a.id === id ? { ...a, ...updated } : a
    );
    latestDataRef.current.announcements = next;
    persistImmediate(STORAGE_KEYS.ANNOUNCEMENTS, next);
    setAnnouncements(next);
    markLocalChangesPending();
    addToast('Announcement updated', 'success');
  };

  const deleteAnnouncement = (id: string) => {
    const next = latestDataRef.current.announcements.filter((a) => a.id !== id);
    latestDataRef.current.announcements = next;
    persistImmediate(STORAGE_KEYS.ANNOUNCEMENTS, next);
    setAnnouncements(next);
    markLocalChangesPending(true, true);
    addToast('Permanently deleted and synced.', 'success');
  };

  // Donors CRUD
  const addDonor = (item: Omit<Donor, 'id'>) => {
    const id = 'donor-' + Date.now();
    const next = [{ ...item, id }, ...latestDataRef.current.donors];
    latestDataRef.current.donors = next;
    persistImmediate(STORAGE_KEYS.DONORS, next);
    setDonors(next);
    markLocalChangesPending();
    addToast('Donor added', 'success');
  };

  const updateDonor = (id: string, updated: Partial<Donor>) => {
    const next = latestDataRef.current.donors.map((d) =>
      d.id === id ? { ...d, ...updated } : d
    );
    latestDataRef.current.donors = next;
    persistImmediate(STORAGE_KEYS.DONORS, next);
    setDonors(next);
    markLocalChangesPending();
    addToast('Donor updated', 'success');
  };

  const deleteDonor = (id: string) => {
    const next = latestDataRef.current.donors.filter((d) => d.id !== id);
    latestDataRef.current.donors = next;
    persistImmediate(STORAGE_KEYS.DONORS, next);
    setDonors(next);
    markLocalChangesPending(true, true);
    addToast('Permanently deleted and synced.', 'success');
  };

  // Partners CRUD
  const addPartner = (item: Omit<Partner, 'id'>) => {
    const id = 'partner-' + Date.now();
    const next = [{ ...item, id }, ...latestDataRef.current.partners];
    latestDataRef.current.partners = next;
    persistImmediate(STORAGE_KEYS.PARTNERS, next);
    setPartners(next);
    markLocalChangesPending();
    addToast('Partner added', 'success');
  };

  const updatePartner = (id: string, updated: Partial<Partner>) => {
    const next = latestDataRef.current.partners.map((p) =>
      p.id === id ? { ...p, ...updated } : p
    );
    latestDataRef.current.partners = next;
    persistImmediate(STORAGE_KEYS.PARTNERS, next);
    setPartners(next);
    markLocalChangesPending();
    addToast('Partner updated', 'success');
  };

  const deletePartner = (id: string) => {
    const next = latestDataRef.current.partners.filter((p) => p.id !== id);
    latestDataRef.current.partners = next;
    persistImmediate(STORAGE_KEYS.PARTNERS, next);
    setPartners(next);
    markLocalChangesPending(true, true);
    addToast('Permanently deleted and synced.', 'success');
  };

  // Gallery CRUD
  const addGalleryItem = (item: Omit<GalleryItem, 'id'>) => {
    const id = 'gal-' + Date.now();
    const next = [{ ...item, id }, ...latestDataRef.current.gallery];
    latestDataRef.current.gallery = next;
    persistImmediate(STORAGE_KEYS.GALLERY, next);
    setGallery(next);
    markLocalChangesPending();
    addToast('Media uploaded to gallery', 'success');
  };

  const updateGalleryItem = (id: string, updated: Partial<GalleryItem>) => {
    const next = latestDataRef.current.gallery.map((g) =>
      g.id === id ? { ...g, ...updated } : g
    );
    latestDataRef.current.gallery = next;
    persistImmediate(STORAGE_KEYS.GALLERY, next);
    setGallery(next);
    markLocalChangesPending();
    addToast('Media details updated', 'success');
  };

  const deleteGalleryItem = (id: string) => {
    const next = latestDataRef.current.gallery.filter((g) => g.id !== id);
    latestDataRef.current.gallery = next;
    persistImmediate(STORAGE_KEYS.GALLERY, next);
    setGallery(next);
    markLocalChangesPending(true, true);
    addToast('Permanently deleted and synced.', 'success');
  };

  // Leadership CRUD
  const addLeadership = (item: Omit<LeadershipMember, 'id'>) => {
    const id = 'lead-' + Date.now();
    const next = [...latestDataRef.current.leadership, { ...item, id }];
    latestDataRef.current.leadership = next;
    persistImmediate(STORAGE_KEYS.LEADERSHIP, next);
    setLeadership(next);
    markLocalChangesPending();
    addToast('Leadership profile added', 'success');
  };

  const updateLeadership = (id: string, updated: Partial<LeadershipMember>) => {
    const next = latestDataRef.current.leadership.map((l) =>
      l.id === id ? { ...l, ...updated } : l
    );
    latestDataRef.current.leadership = next;
    persistImmediate(STORAGE_KEYS.LEADERSHIP, next);
    setLeadership(next);
    markLocalChangesPending();
    addToast('Leadership profile updated', 'success');
  };

  const deleteLeadership = (id: string) => {
    const next = latestDataRef.current.leadership.filter((l) => l.id !== id);
    latestDataRef.current.leadership = next;
    persistImmediate(STORAGE_KEYS.LEADERSHIP, next);
    setLeadership(next);
    markLocalChangesPending(true, true);
    addToast('Permanently deleted and synced.', 'success');
  };

  // Background inquiry API helper
  const postInquiryToServer = (endpoint: string, payload: unknown) => {
    void fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => undefined);
  };

  const syncInquiryActionToServer = (
    method: 'PATCH' | 'DELETE',
    type: string,
    id: string,
    body?: unknown
  ) => {
    const token = adminTokenRef.current;
    if (!token) return;
    void fetch(`/api/inquiries/${encodeURIComponent(type)}/${encodeURIComponent(id)}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    }).catch(() => undefined);
  };

  const hydrateInquiriesFromServer = async (token: string) => {
    const bundle = await fetchServerInquiries(token);
    if (!bundle) return;
    setChildRegistrations((prev) => mergeById(bundle.childRegistrations, prev));
    setAdultMemberships((prev) => mergeById(bundle.adultMemberships, prev));
    setContactMessages((prev) => mergeById(bundle.contactMessages, prev));
    setDonorInquiries((prev) => mergeById(bundle.donorInquiries, prev));
    setPartnershipInquiries((prev) => mergeById(bundle.partnershipInquiries, prev));
  };

  // Form Submissions
  const submitChildRegistration = (
    reg: Omit<ChildRegistration, 'id' | 'dateSubmitted' | 'status'>
  ) => {
    const id = 'reg-' + Date.now();
    const dateSubmitted = new Date().toISOString().split('T')[0];
    const isSelfUnaccompanied = reg.registrationType === 'self_unaccompanied';
    const newRecord: ChildRegistration = {
      ...reg,
      registrationType: reg.registrationType || 'guardian',
      needsWelfareFollowUp: isSelfUnaccompanied || Boolean(reg.needsWelfareFollowUp),
      id,
      dateSubmitted,
      status: 'pending',
    };
    setChildRegistrations((prev) => {
      const next = [newRecord, ...prev];
      persistImmediate(STORAGE_KEYS.CHILD_REGS, next);
      return next;
    });
    postInquiryToServer('/api/inquiries/child', newRecord);
    addToast(
      isSelfUnaccompanied
        ? 'Registration submitted! Our Welfare & Safeguarding Team will reach out to support you.'
        : 'Registration submitted successfully! Our team will contact the parent, guardian, or caregiver.',
      'success'
    );
    return true;
  };

  const updateChildRegStatus = (id: string, status: ChildRegistration['status']) => {
    setChildRegistrations((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, status } : r));
      persistImmediate(STORAGE_KEYS.CHILD_REGS, next);
      return next;
    });
    syncInquiryActionToServer('PATCH', 'child', id, { status });
    addToast(`Registration status set to ${status}`, 'info');
  };

  const deleteChildReg = (id: string) => {
    setChildRegistrations((prev) => {
      const next = prev.filter((r) => r.id !== id);
      persistImmediate(STORAGE_KEYS.CHILD_REGS, next);
      return next;
    });
    syncInquiryActionToServer('DELETE', 'child', id);
    addToast('Permanently deleted and synced.', 'success');
  };

  const submitAdultMembership = (
    mem: Omit<AdultMembership, 'id' | 'dateSubmitted' | 'status'>
  ) => {
    const id = 'mem-' + Date.now();
    const dateSubmitted = new Date().toISOString().split('T')[0];
    const newRecord: AdultMembership = {
      ...mem,
      id,
      dateSubmitted,
      status: 'pending',
    };
    setAdultMemberships((prev) => {
      const next = [newRecord, ...prev];
      persistImmediate(STORAGE_KEYS.ADULT_MEMS, next);
      return next;
    });
    postInquiryToServer('/api/inquiries/adult', newRecord);
    addToast('Membership application submitted! Our coordinator will review your application.', 'success');
    return true;
  };

  const updateAdultMemStatus = (id: string, status: AdultMembership['status']) => {
    setAdultMemberships((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, status } : m));
      persistImmediate(STORAGE_KEYS.ADULT_MEMS, next);
      return next;
    });
    syncInquiryActionToServer('PATCH', 'adult', id, { status });
    addToast(`Membership status updated to ${status}`, 'info');
  };

  const deleteAdultMem = (id: string) => {
    setAdultMemberships((prev) => {
      const next = prev.filter((m) => m.id !== id);
      persistImmediate(STORAGE_KEYS.ADULT_MEMS, next);
      return next;
    });
    syncInquiryActionToServer('DELETE', 'adult', id);
    addToast('Permanently deleted and synced.', 'success');
  };

  const submitContactMessage = (msg: Omit<ContactMessage, 'id' | 'dateSubmitted' | 'read'>) => {
    const id = 'msg-' + Date.now();
    const dateSubmitted = new Date().toISOString().split('T')[0];
    const newRecord: ContactMessage = {
      ...msg,
      id,
      dateSubmitted,
      read: false,
    };
    setContactMessages((prev) => {
      const next = [newRecord, ...prev];
      persistImmediate(STORAGE_KEYS.CONTACT_MSGS, next);
      return next;
    });
    postInquiryToServer('/api/inquiries/contact', newRecord);
    addToast('Thank you! Your message has been sent to Rusizi Kids Foundation.', 'success');
    return true;
  };

  const markContactRead = (id: string) => {
    setContactMessages((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, read: true } : m));
      persistImmediate(STORAGE_KEYS.CONTACT_MSGS, next);
      return next;
    });
    syncInquiryActionToServer('PATCH', 'contact', id, { read: true });
  };

  const deleteContactMessage = (id: string) => {
    setContactMessages((prev) => {
      const next = prev.filter((m) => m.id !== id);
      persistImmediate(STORAGE_KEYS.CONTACT_MSGS, next);
      return next;
    });
    syncInquiryActionToServer('DELETE', 'contact', id);
    addToast('Permanently deleted and synced.', 'success');
  };

  const submitDonorInquiry = (inq: Omit<DonorInquiry, 'id' | 'dateSubmitted' | 'status'>) => {
    const id = 'dinq-' + Date.now();
    const dateSubmitted = new Date().toISOString().split('T')[0];
    const newRecord: DonorInquiry = {
      ...inq,
      id,
      dateSubmitted,
      status: 'new',
    };
    setDonorInquiries((prev) => {
      const next = [newRecord, ...prev];
      persistImmediate(STORAGE_KEYS.DONOR_INQS, next);
      return next;
    });
    postInquiryToServer('/api/inquiries/donor', newRecord);
    addToast('Thank you for your generous inquiry! Our director will get in touch.', 'success');
    return true;
  };

  const updateDonorInquiryStatus = (id: string, status: DonorInquiry['status']) => {
    setDonorInquiries((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, status } : d));
      persistImmediate(STORAGE_KEYS.DONOR_INQS, next);
      return next;
    });
    syncInquiryActionToServer('PATCH', 'donor', id, { status });
  };

  const deleteDonorInquiry = (id: string) => {
    setDonorInquiries((prev) => {
      const next = prev.filter((d) => d.id !== id);
      persistImmediate(STORAGE_KEYS.DONOR_INQS, next);
      return next;
    });
    syncInquiryActionToServer('DELETE', 'donor', id);
    addToast('Permanently deleted and synced.', 'success');
  };

  const submitPartnershipInquiry = (
    inq: Omit<PartnershipInquiry, 'id' | 'dateSubmitted' | 'status'>
  ) => {
    const id = 'pinq-' + Date.now();
    const dateSubmitted = new Date().toISOString().split('T')[0];
    const newRecord: PartnershipInquiry = {
      ...inq,
      id,
      dateSubmitted,
      status: 'new',
    };
    setPartnershipInquiries((prev) => {
      const next = [newRecord, ...prev];
      persistImmediate(STORAGE_KEYS.PARTNER_INQS, next);
      return next;
    });
    postInquiryToServer('/api/inquiries/partner', newRecord);
    addToast('Partnership proposal received! We look forward to collaborating.', 'success');
    return true;
  };

  const updatePartnershipInquiryStatus = (
    id: string,
    status: PartnershipInquiry['status']
  ) => {
    setPartnershipInquiries((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, status } : p));
      persistImmediate(STORAGE_KEYS.PARTNER_INQS, next);
      return next;
    });
    syncInquiryActionToServer('PATCH', 'partner', id, { status });
  };

  const deletePartnershipInquiry = (id: string) => {
    setPartnershipInquiries((prev) => {
      const next = prev.filter((p) => p.id !== id);
      persistImmediate(STORAGE_KEYS.PARTNER_INQS, next);
      return next;
    });
    syncInquiryActionToServer('DELETE', 'partner', id);
    addToast('Permanently deleted and synced.', 'success');
  };

  // Server-backed Admin Authentication (no passwords or tokens persisted to localStorage)
  const checkAuthStatus = async () => {
    return fetchAdminAuthStatus(adminTokenRef.current || undefined);
  };

  const setupInitialAdmin = async (
    email: string,
    pass: string
  ): Promise<{ success: boolean; message: string }> => {
    const res = await setupInitialAdminServer(email, pass);
    if (res.success && res.token) {
      adminTokenRef.current = res.token;
      setAdminToken(res.token);
      setAdminEmail(res.email || email.trim().toLowerCase());
      addToast('Super Admin account initialized securely', 'success');
      void hydrateInquiriesFromServer(res.token);
    }
    return { success: res.success, message: res.message };
  };

  const loginAdmin = async (
    email: string,
    pass: string
  ): Promise<{ success: boolean; message?: string; needsInitialSetup?: boolean }> => {
    const res = await loginAdminServer(email, pass);
    if (res.success && res.token) {
      adminTokenRef.current = res.token;
      setAdminToken(res.token);
      setAdminEmail(res.email || email.trim().toLowerCase());
      addToast('Super Admin authenticated successfully', 'success');
      void hydrateInquiriesFromServer(res.token);
      return { success: true };
    }
    return {
      success: false,
      message: res.message || 'Authentication failed.',
      needsInitialSetup: res.needsInitialSetup,
    };
  };

  const changeAdminPassword = async (
    currentPass: string,
    newPass: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!adminTokenRef.current) {
      return { success: false, message: 'Administrator session required.' };
    }
    const res = await changeAdminPasswordServer(currentPass, newPass, adminTokenRef.current);
    if (res.success) {
      addToast('Super Admin password updated securely on server', 'success');
    }
    return res;
  };

  const logoutAdmin = () => {
    adminTokenRef.current = null;
    setAdminToken(null);
    setAdminEmail(null);
    setIsEditModeActive(false);
    if (activePage === 'admin') {
      setActivePage('home');
    }
    addToast('Administrator logged out safely', 'info');
  };

  const pingIndexNowNow = async () => {
    const token = adminTokenRef.current;
    if (!token) {
      const msg = 'Administrator sign-in required to trigger IndexNow.';
      addToast(msg, 'error');
      return { success: false, message: msg };
    }
    setIsPingingIndexNow(true);
    const res = await triggerIndexNowPing(token);
    setIsPingingIndexNow(false);
    if (res.indexNow) {
      setLastIndexNow(res.indexNow);
    }
    addToast(res.message, res.success ? 'info' : 'error');
    return res;
  };

  const buildSiteDataPayload = (): SiteDataPayload => ({
    version: 1,
    publishedAt: new Date().toISOString(),
    settings,
    showcaseSlides,
    programs,
    children: childrenList,
    announcements,
    donors,
    partners,
    gallery,
    leadership,
  });

  const publishLiveToAllDevices = async (tokenOverride?: string) => {
    return executeCloudPublish(tokenOverride, false);
  };

  const downloadSiteDataJson = () => {
    const payload = buildSiteDataPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'site-data.json';
    a.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded site-data.json', 'success');
  };

  const resetAllData = () => {
    localStorage.clear();
    latestDataRef.current = {
      ...latestDataRef.current,
      settings: initialSettings,
      showcaseSlides: initialShowcaseSlides,
      programs: initialPrograms,
      childrenList: initialChildren,
      announcements: initialAnnouncements,
      donors: initialDonors,
      partners: initialPartners,
      gallery: initialGallery,
      leadership: initialLeadership,
    };
    setSettings(initialSettings);
    setShowcaseSlides(initialShowcaseSlides);
    setPrograms(initialPrograms);
    setChildrenList(initialChildren);
    setAnnouncements(initialAnnouncements);
    setDonors(initialDonors);
    setPartners(initialPartners);
    setGallery(initialGallery);
    setLeadership(initialLeadership);
    markLocalChangesPending(true, true);
    addToast('Website reset to default official data & synced', 'info');
  };

  return (
    <DataContext.Provider
      value={{
        activePage,
        setActivePage,
        activeSection,
        navigateToPath,
        selectedProgramId,
        setSelectedProgramId,
        settings,
        updateSettings,
        deleteImpactStat,
        deleteCoreValue,
        deleteFaq,
        programs,
        addProgram,
        updateProgram,
        deleteProgram,
        children: childrenList,
        addChild,
        updateChild,
        deleteChild,
        announcements,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        donors,
        addDonor,
        updateDonor,
        deleteDonor,
        partners,
        addPartner,
        updatePartner,
        deletePartner,
        gallery,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        leadership,
        addLeadership,
        updateLeadership,
        deleteLeadership,
        childRegistrations,
        submitChildRegistration,
        updateChildRegStatus,
        deleteChildReg,
        adultMemberships,
        submitAdultMembership,
        updateAdultMemStatus,
        deleteAdultMem,
        contactMessages,
        submitContactMessage,
        markContactRead,
        deleteContactMessage,
        donorInquiries,
        submitDonorInquiry,
        updateDonorInquiryStatus,
        deleteDonorInquiry,
        partnershipInquiries,
        submitPartnershipInquiry,
        updatePartnershipInquiryStatus,
        deletePartnershipInquiry,
        showcaseSlides,
        addShowcaseSlide,
        updateShowcaseSlide,
        deleteShowcaseSlide,
        isEditModeActive,
        setIsEditModeActive,
        toggleEditMode,
        adminTargetTab,
        setAdminTargetTab,
        openAdminTab,
        isAdminAuthenticated,
        adminEmail,
        checkAuthStatus,
        setupInitialAdmin,
        loginAdmin,
        changeAdminPassword,
        logoutAdmin,
        toasts,
        addToast,
        removeToast,
        resetAllData,
        cloudBackend,
        indexNowKeyLocation,
        lastIndexNow,
        isPingingIndexNow,
        pingIndexNowNow,
        githubToken,
        setGithubToken,
        isPublishingLive,
        lastPublishedAt,
        hasUnpublishedChanges,
        publishLiveToAllDevices,
        downloadSiteDataJson,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
