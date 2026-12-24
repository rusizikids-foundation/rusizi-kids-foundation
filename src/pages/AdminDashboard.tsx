import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import {
  Program,
  ChildProfile,
  Announcement,
  Donor,
  Partner,
  GalleryItem,
  LeadershipMember,
  WebsiteSettings,
  ShowcaseSlide,
} from '../types';
import { ImageUploadInput } from '../components/ImageUploadInput';
import { FALLBACK_LOGO_URL, FALLBACK_PHOTO_URL, handleImageError } from '../utils/imageFallback';
import {
  Shield,
  Users,
  UserCheck,
  Mail,
  Settings,
  Award,
  Bell,
  HeartHandshake,
  Image as ImageIcon,
  Check,
  Trash2,
  Edit2,
  Plus,
  Eye,
  EyeOff,
  LogOut,
  Download,
  RotateCcw,
  Sparkles,
  BookOpen,
  Layout,
  CheckCircle2,
  KeyRound,
  MessageCircle,
  Lock,
  TrendingUp,
  Smartphone,
  Landmark,
  CloudUpload,
  Loader2,
  ExternalLink,
  AlertCircle,
  User,
  X,
  Database,
  Globe,
  Send,
  HelpCircle,
  Snowflake,
  Calendar,
} from 'lucide-react';
import { GITHUB_SYNC_CONFIG } from '../utils/cloudSync';
import { formatExpiryLabelCAT, isAnnouncementExpired } from '../utils/announcementExpiry';
import {
  getHolidayGreeting,
  isHolidayThemeActive,
  isHolidayWindowActive,
  type HolidayThemeMode,
} from '../utils/holidayTheme';

type AdminTab =
  | 'overview'
  | 'branding_security'
  | 'hero_slideshow'
  | 'impact_stats'
  | 'about_content'
  | 'programs'
  | 'children'
  | 'announcements'
  | 'gallery'
  | 'leadership'
  | 'donors_partners'
  | 'contact_footer_nav'
  | 'child_regs'
  | 'adult_mems'
  | 'messages';

const INPUT_CLASS =
  'w-full px-3 py-2 rounded-lg border border-[#D9A62E]/30 bg-[#120B08] text-xs text-[#F9F5F0] placeholder:text-[#A89585] focus:outline-none focus:ring-2 focus:ring-[#D9A62E]';
const LABEL_CLASS = 'block text-xs font-semibold text-[#D6C7B8] mb-1';
const CARD_CLASS = 'bg-[#1D120D] rounded-2xl border border-[#D9A62E]/30 p-6 shadow-xl';
const INNER_CARD_CLASS = 'p-4 rounded-xl border border-[#D9A62E]/25 bg-[#281912]';
const GOLD_BTN_CLASS =
  'px-4 py-2 bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] hover:from-[#F2C14E] hover:to-[#D9A62E] text-[#120B08] text-xs font-bold uppercase tracking-wider rounded-lg shadow-md flex items-center gap-1.5 transition-all';

export const AdminDashboard: React.FC = () => {
  const {
    setActivePage,
    settings,
    updateSettings,
    deleteImpactStat,
    deleteCoreValue,
    deleteFaq,
    programs,
    addProgram,
    updateProgram,
    deleteProgram,
    children,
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
    updateChildRegStatus,
    deleteChildReg,
    adultMemberships,
    updateAdultMemStatus,
    deleteAdultMem,
    contactMessages,
    markContactRead,
    deleteContactMessage,
    donorInquiries,
    updateDonorInquiryStatus,
    deleteDonorInquiry,
    partnershipInquiries,
    updatePartnershipInquiryStatus,
    deletePartnershipInquiry,
    showcaseSlides,
    addShowcaseSlide,
    updateShowcaseSlide,
    deleteShowcaseSlide,
    adminTargetTab,
    setAdminTargetTab,
    changeAdminPassword,
    logoutAdmin,
    addToast,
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
  } = useData();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [tokenInput, setTokenInput] = useState<string>(githubToken || '');
  const [showToken, setShowToken] = useState<boolean>(false);
  const [publishResult, setPublishResult] = useState<{
    success: boolean;
    message: string;
    commitUrl?: string;
  } | null>(null);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passFeedback, setPassFeedback] = useState<{ success: boolean; message: string } | null>(
    null
  );
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    label: string;
    onConfirm: () => void;
  } | null>(null);

  const requestDelete = (label: string, onConfirm: () => void) => {
    setPendingDelete({ label, onConfirm });
  };

  // Handle jump-to-tab from live edit links
  useEffect(() => {
    if (adminTargetTab) {
      setActiveTab(adminTargetTab as AdminTab);
      setAdminTargetTab(null);
    }
  }, [adminTargetTab, setAdminTargetTab]);

  // Form states for Settings & General Content
  const [settingsForm, setSettingsForm] = useState<WebsiteSettings>(settings);
  const isSettingsDirtyRef = React.useRef(false);

  // Sync settingsForm from context only when no unsaved edits are in progress
  useEffect(() => {
    if (!isSettingsDirtyRef.current) {
      setSettingsForm(settings);
    }
  }, [settings]);

  const patchSettingsForm = (next: WebsiteSettings) => {
    isSettingsDirtyRef.current = true;
    setSettingsForm(next);
  };

  // Modals & Edit states
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [isAddingProgram, setIsAddingProgram] = useState(false);
  const [editingChild, setEditingChild] = useState<ChildProfile | null>(null);
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [isAddingAnnouncement, setIsAddingAnnouncement] = useState(false);
  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);
  const [isAddingGallery, setIsAddingGallery] = useState(false);
  const [editingLeader, setEditingLeader] = useState<LeadershipMember | null>(null);
  const [isAddingLeader, setIsAddingLeader] = useState(false);
  const [editingDonor, setEditingDonor] = useState<Donor | null>(null);
  const [isAddingDonor, setIsAddingDonor] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [isAddingPartner, setIsAddingPartner] = useState(false);

  // Showcase Slides Edit states
  const [editingSlide, setEditingSlide] = useState<ShowcaseSlide | null>(null);
  const [isAddingSlide, setIsAddingSlide] = useState(false);

  // Core Values & FAQ Editor
  const [newValueTitle, setNewValueTitle] = useState('');
  const [newValueDesc, setNewValueDesc] = useState('');
  const [newFaqQuestion, setNewFaqQuestion] = useState('');
  const [newFaqAnswer, setNewFaqAnswer] = useState('');

  // Filter terms
  const [childRegFilter, setChildRegFilter] = useState<string>('all');
  const [adultMemFilter, setAdultMemFilter] = useState<string>('all');
  const [previewApplicantPhoto, setPreviewApplicantPhoto] = useState<{
    url: string;
    name: string;
  } | null>(null);

  const pendingChildRegs = childRegistrations.filter((r) => r.status === 'pending').length;
  const welfareFollowUpCount = childRegistrations.filter((r) => r.needsWelfareFollowUp).length;
  const pendingAdultMems = adultMemberships.filter((m) => m.status === 'pending').length;
  const unreadMessages = contactMessages.filter((m) => !m.read).length;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhones = (settingsForm.officialPhones || [])
      .map((p) => (typeof p === 'string' ? p.trim() : ''))
      .filter(Boolean);
    const nextSettings: WebsiteSettings = {
      ...settingsForm,
      officialPhones: cleanedPhones,
    };
    isSettingsDirtyRef.current = false;
    setSettingsForm(nextSettings);
    updateSettings(nextSettings);
  };

  const handlePublishLive = async () => {
    setPublishResult(null);
    if (tokenInput.trim() !== githubToken.trim()) {
      setGithubToken(tokenInput.trim());
    }
    const res = await publishLiveToAllDevices(tokenInput.trim());
    setPublishResult(res);
  };

  const handleExportJson = () => {
    const backup = {
      settings,
      showcaseSlides,
      programs,
      children,
      announcements,
      donors,
      partners,
      gallery,
      leadership,
      childRegistrations,
      adultMemberships,
      contactMessages,
      donorInquiries,
      partnershipInquiries,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rkf_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    addToast('Complete database exported successfully', 'success');
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassFeedback(null);
    if (newPass.trim() !== confirmPass.trim()) {
      setPassFeedback({ success: false, message: 'New passwords do not match.' });
      return;
    }
    const res = await changeAdminPassword(currentPass, newPass);
    setPassFeedback(res);
    if (res.success) {
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
    }
  };

  const navTabs: {
    id: AdminTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge: number | null;
  }[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: Layout, badge: null },
    { id: 'branding_security', label: 'Website Settings & Cloud Sync', icon: CloudUpload, badge: null },
    {
      id: 'hero_slideshow',
      label: 'Hero & Showcase Photos',
      icon: Sparkles,
      badge: showcaseSlides.length,
    },
    {
      id: 'impact_stats',
      label: 'Impact Stats',
      icon: TrendingUp,
      badge: (settings.stats || []).length,
    },
    { id: 'about_content', label: 'About Us, Mission & Story', icon: BookOpen, badge: null },
    { id: 'programs', label: 'Talent Programs', icon: Award, badge: programs.length },
    { id: 'children', label: 'Children Showcase', icon: Users, badge: children.length },
    { id: 'announcements', label: 'Announcements & News', icon: Bell, badge: announcements.length },
    {
      id: 'donors_partners',
      label: 'Donors & Partners',
      icon: HeartHandshake,
      badge: donors.length + partners.length,
    },
    { id: 'gallery', label: 'Media Gallery', icon: ImageIcon, badge: gallery.length },
    { id: 'leadership', label: 'Staff & Team', icon: Shield, badge: leadership.length },
    { id: 'contact_footer_nav', label: 'Contact, Footer & Nav', icon: Settings, badge: null },
    {
      id: 'child_regs',
      label: 'Child Registrations (5-17)',
      icon: Users,
      badge: pendingChildRegs > 0 ? pendingChildRegs : null,
    },
    {
      id: 'adult_mems',
      label: 'Adult Memberships (18+)',
      icon: UserCheck,
      badge: pendingAdultMems > 0 ? pendingAdultMems : null,
    },
    {
      id: 'messages',
      label: 'Messages & Inquiries',
      icon: Mail,
      badge: unreadMessages > 0 ? unreadMessages : null,
    },
  ];

  return (
    <div className="min-h-screen bg-[#120B08] text-[#F9F5F0] pb-20">
      {/* Top Luxury Dark Chocolate Admin Header */}
      <div className="bg-[#1D120D] text-[#F9F5F0] border-b border-[#D9A62E]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#120B08] border border-[#D9A62E]/60 p-1 flex items-center justify-center shrink-0 shadow-md overflow-hidden">
              <img
                src={settings.primaryLogo || '/logo.png'}
                alt="RKF Monogram Logo"
                loading="eager"
                decoding="async"
                className="w-full h-full object-contain rounded-full"
                referrerPolicy="no-referrer"
                onError={(e) => handleImageError(e, FALLBACK_LOGO_URL)}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg font-bold text-[#F9F5F0] tracking-tight">
                  RKF Super Admin CMS
                </h1>
                <span className="text-[10px] text-[#F2C14E] font-mono uppercase tracking-widest font-bold">
                  · Active Session
                </span>
              </div>
              <span className="text-xs text-[#A89585]">
                Executive Director Portal · Rusizi District, Rwanda
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                void handlePublishLive();
              }}
              disabled={isPublishingLive}
              className="px-3.5 py-1.5 bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] hover:brightness-110 text-[#120B08] text-xs font-extrabold uppercase tracking-wider rounded-lg transition-all shadow-md flex items-center gap-1.5 disabled:opacity-60"
            >
              {isPublishingLive ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CloudUpload className="w-3.5 h-3.5" />
              )}
              <span>
                {isPublishingLive
                  ? 'Syncing Live...'
                  : hasUnpublishedChanges
                  ? 'Syncing Cloud & AI...'
                  : 'Sync Live & Ping IndexNow'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('home')}
              className="px-3.5 py-1.5 bg-[#281912] hover:bg-[#3A241A] text-[#F9F5F0] text-xs font-semibold rounded-lg transition-colors border border-[#D9A62E]/35 flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 text-[#F2C14E]" />
              <span>View Public Website</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="px-3.5 py-1.5 bg-[#281912] hover:bg-[#3A241A] text-[#F2C14E] text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 border border-[#D9A62E]/35"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="px-3.5 py-1.5 bg-red-950/70 hover:bg-red-900 text-red-200 border border-red-700/60 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Nav */}
          <div className="lg:col-span-3 space-y-3">
            <div className="bg-[#1D120D] rounded-2xl border border-[#D9A62E]/30 p-3 shadow-xl space-y-1">
              {navTabs.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] text-[#120B08] shadow-md font-bold'
                        : 'text-[#D6C7B8] hover:bg-[#281912] hover:text-[#F2C14E]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#120B08]' : 'text-[#D9A62E]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge !== null && (
                      <span
                        className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded font-bold ml-1 shrink-0 ${
                          isActive
                            ? 'bg-[#120B08]/15 text-[#120B08]'
                            : 'bg-[#281912] text-[#F2C14E] border border-[#D9A62E]/30'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick Reset Button */}
            <div className="p-3 bg-[#1D120D] rounded-2xl border border-[#D9A62E]/25 shadow-xl text-center space-y-2">
              {confirmingReset ? (
                <div className="space-y-2 p-1">
                  <p className="text-[11px] text-[#F2C14E] font-semibold">
                    Reset all CMS content to defaults?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="flex-1 py-1.5 text-xs font-semibold text-[#D6C7B8] border border-[#D9A62E]/30 rounded-lg hover:bg-[#281912]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetAllData();
                        setConfirmingReset(false);
                      }}
                      className="flex-1 py-1.5 text-xs font-bold bg-red-800 hover:bg-red-700 text-white rounded-lg"
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="w-full py-2 text-xs font-medium text-[#A89585] hover:text-[#F2C14E] border border-[#D9A62E]/25 hover:border-[#D9A62E]/60 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default Data</span>
                </button>
              )}
            </div>
          </div>

          {/* Main Dashboard Content Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* 1. OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className={CARD_CLASS}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F9F5F0] tracking-tight">
                        Welcome, Executive Director Amissa Bora
                      </h2>
                      <p className="text-xs text-[#D6C7B8] mt-1">
                        Complete super-administrator control of the Rusizi Kids Foundation website. Edit every headline, section, photo, program, child talent, and incoming registration in real-time.
                      </p>
                    </div>
                    <span className="hidden sm:inline-flex px-3 py-1 bg-[#281912] text-[#F2C14E] text-xs font-bold rounded-lg border border-[#D9A62E]/40 shrink-0">
                      Full CMS Control
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                    <div className={INNER_CARD_CLASS}>
                      <span className="text-[11px] font-bold text-[#F2C14E] uppercase tracking-wide block">
                        Child Registrations
                      </span>
                      <span className="text-2xl font-mono font-bold tabular-nums text-[#F9F5F0] block mt-1">
                        {childRegistrations.length}
                      </span>
                      <span className="text-[11px] text-[#A89585]">
                        {pendingChildRegs} awaiting review
                      </span>
                    </div>

                    <div className={INNER_CARD_CLASS}>
                      <span className="text-[11px] font-bold text-[#F2C14E] uppercase tracking-wide block">
                        Showcase Slides
                      </span>
                      <span className="text-2xl font-mono font-bold tabular-nums text-[#F9F5F0] block mt-1">
                        {showcaseSlides.length}
                      </span>
                      <span className="text-[11px] text-[#A89585]">Active animated photos</span>
                    </div>

                    <div className={INNER_CARD_CLASS}>
                      <span className="text-[11px] font-bold text-[#F2C14E] uppercase tracking-wide block">
                        Talent Programs
                      </span>
                      <span className="text-2xl font-mono font-bold tabular-nums text-[#F9F5F0] block mt-1">
                        {programs.length}
                      </span>
                      <span className="text-[11px] text-[#A89585]">Disciplines in Rusizi</span>
                    </div>

                    <div className={INNER_CARD_CLASS}>
                      <span className="text-[11px] font-bold text-[#F2C14E] uppercase tracking-wide block">
                        Inquiries / Messages
                      </span>
                      <span className="text-2xl font-mono font-bold tabular-nums text-[#F9F5F0] block mt-1">
                        {contactMessages.length}
                      </span>
                      <span className="text-[11px] text-[#A89585]">
                        {unreadMessages} unread messages
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick actions row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('hero_slideshow')}
                    className="luxury-card p-5 rounded-2xl text-left flex items-start justify-between group"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                        Visual Showcase
                      </span>
                      <h4 className="text-sm font-bold text-[#F9F5F0] mt-1">
                        Edit Hero &amp; Photos
                      </h4>
                      <p className="text-xs text-[#A89585] mt-0.5">
                        Update animated slides, hero titles, &amp; stats
                      </p>
                    </div>
                    <Sparkles className="w-5 h-5 text-[#F2C14E] group-hover:scale-110 transition-transform shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('child_regs')}
                    className="luxury-card p-5 rounded-2xl text-left flex items-start justify-between group"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                        Action Required
                      </span>
                      <h4 className="text-sm font-bold text-[#F9F5F0] mt-1">
                        Review Child Registrations
                      </h4>
                      <p className="text-xs text-[#A89585] mt-0.5">
                        {pendingChildRegs} new child applications from Rusizi
                      </p>
                    </div>
                    <Users className="w-5 h-5 text-[#F2C14E] group-hover:scale-110 transition-transform shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('branding_security')}
                    className="luxury-card p-5 rounded-2xl text-left flex items-start justify-between group"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                        Branding &amp; Access
                      </span>
                      <h4 className="text-sm font-bold text-[#F9F5F0] mt-1">
                        Logo, WhatsApp &amp; Password
                      </h4>
                      <p className="text-xs text-[#A89585] mt-0.5">
                        Upload site logo, edit parent WhatsApp invite, or change password
                      </p>
                    </div>
                    <KeyRound className="w-5 h-5 text-[#F2C14E] group-hover:scale-110 transition-transform shrink-0" />
                  </button>
                </div>
              </div>
            )}

            {/* 1B. WEBSITE SETTINGS, GLOBAL CLOUD SYNC, LOGO & SECURITY TAB */}
            {activeTab === 'branding_security' && (
              <div className="space-y-6">
                {/* Real-Time Cloud DB, Dynamic AI (/llms.txt, /sitemap.xml, JSON-LD) & IndexNow Sync */}
                <div className={`${CARD_CLASS} space-y-5 border-2 border-[#D9A62E]/50`}>
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D9A62E]/25 pb-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <Database className="w-4 h-4 text-[#F2C14E]" />
                        <h3 className="text-base font-bold text-[#F9F5F0]">
                          Real-Time Cloud Database &amp; Dynamic AI / Search Sync
                        </h3>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                          {cloudBackend === 'supabase'
                            ? 'Supabase Cloud DB Active'
                            : 'Live Server DB + SSE Active'}
                        </span>
                      </div>
                      <p className="text-xs text-[#D6C7B8] leading-relaxed">
                        Every Save, Add, Update, or Delete action persists immediately to the Cloud Database, pushes live updates to all connected visitors via SSE, regenerates dynamic{' '}
                        <code className="font-mono text-[#F2C14E] bg-[#120B08] px-1.5 py-0.5 rounded">/llms.txt</code>,{' '}
                        <code className="font-mono text-[#F2C14E] bg-[#120B08] px-1.5 py-0.5 rounded">/sitemap.xml</code>, and JSON-LD schemas, and triggers an automatic{' '}
                        <span className="font-semibold text-[#F9F5F0]">IndexNow</span> search engine ping.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          void pingIndexNowNow();
                        }}
                        disabled={isPingingIndexNow}
                        className="px-3.5 py-2.5 rounded-lg bg-[#281912] hover:bg-[#362218] text-[#F2C14E] border border-[#D9A62E]/45 text-xs font-bold flex items-center gap-1.5 disabled:opacity-60 transition-colors"
                      >
                        {isPingingIndexNow ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        <span>{isPingingIndexNow ? 'Pinging...' : 'Ping IndexNow Now'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          void handlePublishLive();
                        }}
                        disabled={isPublishingLive}
                        className={`${GOLD_BTN_CLASS} py-2.5 px-5 disabled:opacity-60`}
                      >
                        {isPublishingLive ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CloudUpload className="w-4 h-4" />
                        )}
                        <span>
                          {isPublishingLive ? 'Syncing Live...' : 'Sync Cloud DB & AI Now'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Crawler & IndexNow Live Status Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <a
                      href="/llms.txt"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${INNER_CARD_CLASS} hover:border-[#D9A62E] transition-colors flex items-start justify-between gap-2`}
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                          Dynamic AI Endpoint
                        </span>
                        <span className="text-xs font-mono font-bold text-[#F9F5F0] block mt-0.5">
                          /llms.txt
                        </span>
                        <span className="text-[11px] text-[#A89585] block mt-0.5">
                          Live stats, programs, leadership &amp; FAQs
                        </span>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-[#D9A62E] shrink-0 mt-0.5" />
                    </a>

                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${INNER_CARD_CLASS} hover:border-[#D9A62E] transition-colors flex items-start justify-between gap-2`}
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                          Dynamic Sitemap
                        </span>
                        <span className="text-xs font-mono font-bold text-[#F9F5F0] block mt-0.5">
                          /sitemap.xml
                        </span>
                        <span className="text-[11px] text-[#A89585] block mt-0.5">
                          Auto-updated lastmod &amp; live media URLs
                        </span>
                      </div>
                      <Globe className="w-3.5 h-3.5 text-[#D9A62E] shrink-0 mt-0.5" />
                    </a>

                    <div className={INNER_CARD_CLASS}>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                        IndexNow Auto-Notification
                      </span>
                      <span className="text-xs font-semibold text-[#F9F5F0] block mt-0.5 truncate">
                        {lastIndexNow
                          ? lastIndexNow.message
                          : 'Triggers automatically on every CMS save'}
                      </span>
                      {indexNowKeyLocation && (
                        <a
                          href={indexNowKeyLocation}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-mono text-[#A89585] hover:text-[#F2C14E] truncate block mt-1"
                        >
                          Key: {indexNowKeyLocation}
                        </a>
                      )}
                    </div>
                  </div>

                  {publishResult && (
                    <div
                      className={`p-4 rounded-xl text-xs flex flex-wrap items-center justify-between gap-3 border ${
                        publishResult.success
                          ? 'bg-[#281912] border-[#D9A62E] text-[#F9F5F0]'
                          : 'bg-rose-950/60 border-rose-500/45 text-rose-100'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {publishResult.success ? (
                          <CheckCircle2 className="w-4 h-4 text-[#F2C14E] shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        )}
                        <span>{publishResult.message}</span>
                      </div>
                      {publishResult.commitUrl && (
                        <a
                          href={publishResult.commitUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#F2C14E] font-bold hover:underline"
                        >
                          <span>View GitHub Commit</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-2 border-t border-[#D9A62E]/20">
                    <div className="md:col-span-8 space-y-1.5">
                      <label className={LABEL_CLASS}>
                        Optional GitHub Repository Sync Token (Backup Commit to /{GITHUB_SYNC_CONFIG.path})
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type={showToken ? 'text' : 'password'}
                          value={tokenInput}
                          onChange={(e) => {
                            setTokenInput(e.target.value);
                            setGithubToken(e.target.value);
                          }}
                          placeholder="github_pat_... or ghp_... (Optional GitHub backup)"
                          className={`${INPUT_CLASS} font-mono`}
                          autoComplete="off"
                        />
                        <button
                          type="button"
                          onClick={() => setShowToken((prev) => !prev)}
                          className="px-3 py-2 rounded-lg bg-[#281912] hover:bg-[#362218] text-[#D6C7B8] border border-[#D9A62E]/35 text-xs font-semibold shrink-0"
                        >
                          {showToken ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      <p className="text-[11px] text-[#A89585]">
                        Real-time Cloud DB sync works without a GitHub token. Add one only if you also want static snapshots committed to GitHub.
                      </p>
                    </div>

                    <div className="md:col-span-4 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={downloadSiteDataJson}
                        className="w-full px-3.5 py-2 rounded-lg bg-[#281912] hover:bg-[#362218] text-[#F2C14E] border border-[#D9A62E]/40 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download site-data.json</span>
                      </button>
                      <span className="text-[11px] text-[#A89585] text-center font-mono tabular-nums">
                        {lastPublishedAt
                          ? `Last synced: ${new Date(lastPublishedAt).toLocaleString()}`
                          : 'Synced with initial build data'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Website Logo & Identity */}
                <div className={`${CARD_CLASS} space-y-5`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-[#F9F5F0]">
                        Official Website Logo &amp; Foundation Branding
                      </h3>
                      <p className="text-xs text-[#A89585]">
                        Upload or update the circular RKF logo shown across the header, footer, and portals.
                      </p>
                    </div>
                    <button type="button" onClick={handleSaveSettings} className={GOLD_BTN_CLASS}>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Logo &amp; WhatsApp Settings</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                    <ImageUploadInput
                      label="Primary Website Logo (Header, Footer & Portals)"
                      value={settingsForm.primaryLogo || ''}
                      onChange={(url) =>
                        setSettingsForm({ ...settingsForm, primaryLogo: url, emblemLogo: url })
                      }
                      placeholder="Upload or paste logo URL"
                      shape="circle"
                    />
                    <div className="space-y-3">
                      <div>
                        <label className={LABEL_CLASS}>Foundation Name</label>
                        <input
                          type="text"
                          value={settingsForm.foundationName || ''}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, foundationName: e.target.value })
                          }
                          className={`${INPUT_CLASS} font-bold`}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Abbreviation</label>
                        <input
                          type="text"
                          value={settingsForm.abbreviation || ''}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, abbreviation: e.target.value })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recurring Annual Holiday Theme (Dec 10 – Jan 5) & Admin Override */}
                <div className={`${CARD_CLASS} space-y-5`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Snowflake className="w-4 h-4 text-[#F2C14E]" />
                        <h3 className="text-base font-bold text-[#F9F5F0]">
                          Annual Holiday Theme (Merry Christmas &amp; Happy New Year)
                        </h3>
                      </div>
                      <p className="text-xs text-[#A89585]">
                        Automatically activates every year from December 10 through January 5 (inclusive), with optional manual preview/override below.
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border ${
                        isHolidayThemeActive(settingsForm.holidayThemeMode)
                          ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                          : 'bg-[#120B08] border-[#D9A62E]/30 text-[#D6C7B8]'
                      }`}
                    >
                      <Snowflake className="w-3.5 h-3.5" />
                      <span>
                        {isHolidayThemeActive(settingsForm.holidayThemeMode)
                          ? 'Holiday Theme Currently Active'
                          : 'Holiday Theme Inactive (Standard Theme)'}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {(
                      [
                        {
                          mode: 'auto' as HolidayThemeMode,
                          title: 'Automatic (Dec 10 – Jan 5)',
                          desc: `Auto-scheduled yearly. Today's date is ${
                            isHolidayWindowActive() ? 'inside' : 'outside'
                          } Dec 10 – Jan 5.`,
                        },
                        {
                          mode: 'force_on' as HolidayThemeMode,
                          title: 'Preview / Force ON',
                          desc: 'Display holiday banner, snowfall & lights immediately at any time of year.',
                        },
                        {
                          mode: 'force_off' as HolidayThemeMode,
                          title: 'Force OFF',
                          desc: 'Keep standard RKF design even during December 10 – January 5.',
                        },
                      ]
                    ).map((opt) => {
                      const currentMode: HolidayThemeMode = settingsForm.holidayThemeMode || 'auto';
                      const selected = currentMode === opt.mode;
                      return (
                        <button
                          key={opt.mode}
                          type="button"
                          onClick={() => {
                            const updated: WebsiteSettings = { ...settingsForm, holidayThemeMode: opt.mode };
                            setSettingsForm(updated);
                            updateSettings(updated);
                          }}
                          className={`p-3.5 rounded-xl border text-left transition-all space-y-1 ${
                            selected
                              ? 'bg-[#281912] border-[#D9A62E] ring-2 ring-[#D9A62E]/30 text-[#F9F5F0]'
                              : 'bg-[#120B08] border-[#D9A62E]/25 hover:border-[#D9A62E]/60 text-[#D6C7B8]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#F2C14E]">{opt.title}</span>
                            {selected && <CheckCircle2 className="w-4 h-4 text-[#F2C14E] shrink-0" />}
                          </div>
                          <p className="text-[11px] text-[#A89585] leading-snug">{opt.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#120B08] border border-[#D9A62E]/25 flex items-start gap-2.5 text-xs text-[#D6C7B8]">
                    <Calendar className="w-4 h-4 text-[#F2C14E] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                        Live Dynamic Greeting Preview
                      </span>
                      <p className="text-[#F9F5F0] font-medium leading-relaxed">
                        {getHolidayGreeting()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Post-Registration Age-Based WhatsApp Groups & Confirmation Settings */}
                <div className={`${CARD_CLASS} space-y-6`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <MessageCircle className="w-4 h-4 text-[#25D366]" />
                        <h3 className="text-base font-bold text-[#F9F5F0]">
                          Age-Based WhatsApp Group Routing &amp; Confirmation Settings
                        </h3>
                      </div>
                      <p className="text-xs text-[#A89585]">
                        Configure both official WhatsApp group invite links and tailored post-registration thank-you messages based on applicant age.
                      </p>
                    </div>
                    <button type="button" onClick={handleSaveSettings} className={GOLD_BTN_CLASS}>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save WhatsApp Groups</span>
                    </button>
                  </div>

                  {/* Group 1: Parents & Guardians WhatsApp Group (Option A: Ages 5-17) */}
                  <div className="rounded-xl border border-[#25D366]/30 bg-[#1B120C]/80 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9A62E]/20 pb-2.5">
                      <div>
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#25D366] bg-[#25D366]/10 border border-[#25D366]/30 px-2 py-0.5 rounded-full mb-1">
                          Option A · Ages 5–17 (Parent, Guardian, or Caregiver)
                        </span>
                        <h4 className="text-sm font-bold text-[#F9F5F0]">
                          1. Parents &amp; Guardians WhatsApp Group
                        </h4>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className={LABEL_CLASS}>
                          Official Parents &amp; Guardians WhatsApp Group Invite Link
                        </label>
                        <input
                          type="url"
                          value={settingsForm.registrationWhatsAppUrl || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              registrationWhatsAppUrl: e.target.value,
                            })
                          }
                          placeholder="https://chat.whatsapp.com/FMzmMgtxMQmGj6ziAeVhMg"
                          className={`${INPUT_CLASS} font-mono text-[#F2C14E]`}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Parents Confirmation Headline</label>
                        <input
                          type="text"
                          value={settingsForm.registrationWhatsAppTitle || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              registrationWhatsAppTitle: e.target.value,
                            })
                          }
                          className={`${INPUT_CLASS} font-bold`}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Parents WhatsApp Button Label</label>
                        <input
                          type="text"
                          value={settingsForm.registrationWhatsAppButtonText || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              registrationWhatsAppButtonText: e.target.value,
                            })
                          }
                          className={`${INPUT_CLASS} font-bold`}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className={LABEL_CLASS}>Parent/Guardian Thank-You Subtitle</label>
                        <input
                          type="text"
                          value={settingsForm.registrationWhatsAppSubtitle || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              registrationWhatsAppSubtitle: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className={LABEL_CLASS}>
                          Call-To-Action Message (Inviting Parents &amp; Guardians to WhatsApp Group)
                        </label>
                        <textarea
                          rows={2}
                          value={settingsForm.registrationWhatsAppMessage || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              registrationWhatsAppMessage: e.target.value,
                            })
                          }
                          className={`${INPUT_CLASS} leading-relaxed`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Group 2: General & Youth Community WhatsApp Group (Options B & C) */}
                  <div className="rounded-xl border border-[#D9A62E]/30 bg-[#1B120C]/80 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9A62E]/20 pb-2.5">
                      <div>
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#F2C14E] bg-[#D9A62E]/15 border border-[#D9A62E]/35 px-2 py-0.5 rounded-full mb-1">
                          Options B &amp; C · Self-Registered Youth (12–17) &amp; Adults (18+)
                        </span>
                        <h4 className="text-sm font-bold text-[#F9F5F0]">
                          2. RKF General &amp; Youth Community WhatsApp Group
                        </h4>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className={LABEL_CLASS}>
                          Official General &amp; Youth Community WhatsApp Group Invite Link
                        </label>
                        <input
                          type="url"
                          value={settingsForm.socialLinks?.whatsAppGroup || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              socialLinks: {
                                ...settingsForm.socialLinks,
                                whatsAppGroup: e.target.value,
                              },
                            })
                          }
                          placeholder="https://chat.whatsapp.com/FysXKjXF5GG3eW5kSPy044"
                          className={`${INPUT_CLASS} font-mono text-[#F2C14E]`}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Community Confirmation Headline</label>
                        <input
                          type="text"
                          value={settingsForm.adultWhatsAppTitle || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              adultWhatsAppTitle: e.target.value,
                            })
                          }
                          className={`${INPUT_CLASS} font-bold`}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Community WhatsApp Button Label</label>
                        <input
                          type="text"
                          value={settingsForm.adultWhatsAppButtonText || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              adultWhatsAppButtonText: e.target.value,
                            })
                          }
                          className={`${INPUT_CLASS} font-bold`}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className={LABEL_CLASS}>Community Welcome Subtitle</label>
                        <input
                          type="text"
                          value={settingsForm.adultWhatsAppSubtitle || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              adultWhatsAppSubtitle: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className={LABEL_CLASS}>
                          Call-To-Action Message (Inviting Self-Registered Youth &amp; 18+ Joiners)
                        </label>
                        <textarea
                          rows={2}
                          value={settingsForm.adultWhatsAppMessage || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              adultWhatsAppMessage: e.target.value,
                            })
                          }
                          className={`${INPUT_CLASS} leading-relaxed`}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Admin Password Security Section */}
                <div className={`${CARD_CLASS} space-y-5`}>
                  <div className="border-b border-[#D9A62E]/25 pb-3">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-[#F2C14E]" />
                      <h3 className="text-base font-bold text-[#F9F5F0]">
                        Super Admin Password Security
                      </h3>
                    </div>
                    <p className="text-xs text-[#A89585]">
                      Update your administrator login password. Changes take effect immediately for future logins.
                    </p>
                  </div>

                  {passFeedback && (
                    <div
                      className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
                        passFeedback.success
                          ? 'bg-[#281912] border-[#D9A62E] text-[#F2C14E]'
                          : 'bg-red-950/60 border-red-500/40 text-red-200'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{passFeedback.message}</span>
                    </div>
                  )}

                  <form
                    onSubmit={handlePasswordChange}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
                  >
                    <div>
                      <label className={LABEL_CLASS}>Current Password *</label>
                      <input
                        type="password"
                        required
                        value={currentPass}
                        onChange={(e) => setCurrentPass(e.target.value)}
                        placeholder="Enter current password"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>New Password (min 6 chars) *</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        placeholder="Enter new password"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Confirm New Password *</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={confirmPass}
                        onChange={(e) => setConfirmPass(e.target.value)}
                        placeholder="Re-enter new password"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="md:col-span-3 flex justify-end">
                      <button type="submit" className={GOLD_BTN_CLASS}>
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Update Admin Password</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* 2. HERO & SHOWCASE PHOTOS TAB */}
            {activeTab === 'hero_slideshow' && (
              <div className="space-y-6">
                {/* Hero Section Content Form */}
                <div className={`${CARD_CLASS} space-y-5`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-[#F9F5F0]">
                        Hero Section Titles, Deck &amp; Buttons
                      </h3>
                      <p className="text-xs text-[#A89585]">
                        Edit the prominent headline, highlighted text, buttons, and hero photo on the homepage.
                      </p>
                    </div>
                    <button type="button" onClick={handleSaveSettings} className={GOLD_BTN_CLASS}>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Hero Changes</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={LABEL_CLASS}>Badge Text (Top of Hero)</label>
                      <input
                        type="text"
                        value={settingsForm.heroBadgeText || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, heroBadgeText: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Headline Line 1</label>
                      <input
                        type="text"
                        value={settingsForm.heroHeadlineLine1 || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, heroHeadlineLine1: e.target.value })
                        }
                        className={`${INPUT_CLASS} font-bold`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Highlighted Slogan Line (Gold)</label>
                      <input
                        type="text"
                        value={settingsForm.heroHeadlineHighlight || ''}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            heroHeadlineHighlight: e.target.value,
                          })
                        }
                        className={`${INPUT_CLASS} font-bold text-[#F2C14E]`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Hero Caption Overlay Title</label>
                      <input
                        type="text"
                        value={settingsForm.heroCaptionTitle || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, heroCaptionTitle: e.target.value })
                        }
                        className={`${INPUT_CLASS} font-semibold`}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className={LABEL_CLASS}>Hero Description / Deck Text</label>
                      <textarea
                        rows={3}
                        value={settingsForm.heroDescription || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, heroDescription: e.target.value })
                        }
                        className={`${INPUT_CLASS} leading-relaxed`}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>CTA Button 1 Label</label>
                      <input
                        type="text"
                        value={settingsForm.heroCta1Text || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, heroCta1Text: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>CTA Button 2 Label</label>
                      <input
                        type="text"
                        value={settingsForm.heroCta2Text || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, heroCta2Text: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <ImageUploadInput
                        label="Hero Right Showcase Photo (with Upload & Compression)"
                        value={settingsForm.heroImage || ''}
                        onChange={(url) => setSettingsForm({ ...settingsForm, heroImage: url })}
                        placeholder="Enter image URL or click Upload File"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className={LABEL_CLASS}>Hero Photo Caption Text</label>
                      <textarea
                        rows={2}
                        value={settingsForm.heroCaptionText || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, heroCaptionText: e.target.value })
                        }
                        className={`${INPUT_CLASS} leading-relaxed`}
                      />
                    </div>
                  </div>
                </div>

                {/* Shortcut to Dedicated Impact Stats Tab */}
                <div className={`${CARD_CLASS} flex flex-wrap items-center justify-between gap-4`}>
                  <div>
                    <h3 className="text-sm font-bold text-[#F9F5F0]">
                      Circular Gold Impact Statistics (4 Cards)
                    </h3>
                    <p className="text-xs text-[#A89585]">
                      Edit the 4 circular gold stat cards displayed below the homepage hero in the dedicated Impact Stats tab.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('impact_stats')}
                    className={GOLD_BTN_CLASS}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Open Impact Stats Editor</span>
                  </button>
                </div>

                {/* Animated Showcase Slides Manager */}
                <div className={`${CARD_CLASS} space-y-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-[#F9F5F0]">
                        Ken Burns Animated Slideshow Photos ({showcaseSlides.length})
                      </h3>
                      <p className="text-xs text-[#A89585]">
                        Upload inspiring photos of the children, edit captions, and change categories for the interactive homepage showcase.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddingSlide(true)}
                      className={GOLD_BTN_CLASS}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add New Slide</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {showcaseSlides.map((slide) => (
                      <div key={slide.id} className={`${INNER_CARD_CLASS} flex gap-4 items-start`}>
                        <div className="w-24 h-24 rounded-lg overflow-hidden shrink-0 border border-[#D9A62E]/30 bg-[#120B08]">
                          <img
                            src={slide.image || FALLBACK_PHOTO_URL}
                            alt={slide.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover object-top"
                            referrerPolicy="no-referrer"
                            onError={(e) => handleImageError(e, FALLBACK_PHOTO_URL)}
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E]">
                              {slide.category}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setEditingSlide(slide)}
                                className="p-1 text-[#D6C7B8] hover:text-[#F2C14E]"
                                title="Edit slide"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  requestDelete(slide.title || 'Hero Slide', () =>
                                    deleteShowcaseSlide(slide.id)
                                  )
                                }
                                className="p-1 text-[#A89585] hover:text-red-400"
                                title="Delete slide"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <h4 className="text-xs font-bold text-[#F9F5F0] truncate">
                            {slide.title}
                          </h4>
                          <p className="text-[11px] text-[#D9A62E] font-semibold truncate">
                            {slide.subtitle}
                          </p>
                          <p className="text-[11px] text-[#D6C7B8] line-clamp-2 leading-relaxed">
                            {slide.caption}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2B. IMPACT STATS TAB */}
            {activeTab === 'impact_stats' && (
              <form onSubmit={handleSaveSettings} className={`${CARD_CLASS} space-y-6`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#F2C14E]" />
                      <h3 className="text-base font-bold text-[#F9F5F0]">
                        Home Page Impact Stats ({(settingsForm.stats || []).length})
                      </h3>
                    </div>
                    <p className="text-xs text-[#A89585] mt-0.5">
                      Edit, add, or permanently delete the circular gold stat cards shown on the Home Page.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const newStat = {
                          id: `stat-${Date.now()}`,
                          number: '50+',
                          label: 'New Impact Metric',
                          highlight: (settingsForm.stats || []).length % 2 === 1,
                        };
                        setSettingsForm({
                          ...settingsForm,
                          stats: [...(settingsForm.stats || []), newStat],
                        });
                      }}
                      className="px-3.5 py-2 text-xs font-bold text-[#F2C14E] border border-[#D9A62E]/40 hover:border-[#F2C14E] rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Stat Card</span>
                    </button>
                    <button type="submit" className={GOLD_BTN_CLASS}>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Impact Stats</span>
                    </button>
                  </div>
                </div>

                {(settingsForm.stats || []).length === 0 ? (
                  <div className="p-8 rounded-xl border border-dashed border-[#D9A62E]/30 bg-[#120B08] text-center space-y-2">
                    <p className="text-xs text-[#D6C7B8]">
                      No impact stat cards are currently configured.
                    </p>
                    <p className="text-[11px] text-[#A89585]">
                      Click &quot;Add Stat Card&quot; above to create one, or &quot;Restore 4 Default Stats&quot; below.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {(settingsForm.stats || []).map((stat, idx) => {
                      const progress = [92, 86, 88, 95][idx % 4] || 88;
                      const updateStatField = (field: 'number' | 'label', value: string) => {
                        const currentStats = [...(settingsForm.stats || [])];
                        currentStats[idx] = { ...currentStats[idx], [field]: value };
                        setSettingsForm({ ...settingsForm, stats: currentStats });
                      };

                      const radius = 34;
                      const circumference = 2 * Math.PI * radius;
                      const strokeDashoffset =
                        circumference - (progress / 100) * circumference;

                      return (
                        <div key={stat.id || idx} className={`${INNER_CARD_CLASS} space-y-4`}>
                          <div className="flex items-center justify-between gap-3 border-b border-[#D9A62E]/20 pb-3">
                            <div>
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                                Stat Card {idx + 1}
                              </span>
                              <span className="text-xs text-[#A89585]">
                                Live preview on Home Page
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                                <svg className="w-14 h-14 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                                  <circle
                                    cx="40"
                                    cy="40"
                                    r={radius}
                                    stroke="#1D120D"
                                    strokeWidth="5"
                                    fill="#120B08"
                                  />
                                  <circle
                                    cx="40"
                                    cy="40"
                                    r={radius}
                                    stroke="#F2C14E"
                                    strokeWidth="5"
                                    strokeLinecap="round"
                                    fill="transparent"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={strokeDashoffset}
                                  />
                                </svg>
                                <span className="absolute font-mono tabular-nums text-[11px] font-bold text-[#F2C14E]">
                                  {stat.number}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  requestDelete(
                                    `${stat.number} — ${stat.label}`,
                                    () => deleteImpactStat(stat.id)
                                  )
                                }
                                className="p-1.5 text-[#A89585] hover:text-red-400 border border-[#D9A62E]/30 rounded bg-[#120B08]"
                                title="Delete Impact Stat"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <label className={LABEL_CLASS}>Number / Value *</label>
                              <input
                                type="text"
                                required
                                value={stat.number}
                                onChange={(e) => updateStatField('number', e.target.value)}
                                placeholder="e.g. 120+"
                                className={`${INPUT_CLASS} font-mono font-bold text-sm text-[#F2C14E]`}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Stat Label Text *</label>
                              <input
                                type="text"
                                required
                                value={stat.label}
                                onChange={(e) => updateStatField('label', e.target.value)}
                                placeholder="e.g. Children Nurtured"
                                className={`${INPUT_CLASS} uppercase font-semibold`}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#D9A62E]/25">
                  <button
                    type="button"
                    onClick={() =>
                      setSettingsForm({
                        ...settingsForm,
                        stats: [
                          { id: 'stat-1', number: '120+', label: 'Children Nurtured', highlight: false },
                          { id: 'stat-2', number: '8', label: 'Talent Disciplines', highlight: true },
                          { id: 'stat-3', number: '5–17', label: 'Age Group Focus', highlight: false },
                          {
                            id: 'stat-4',
                            number: '100%',
                            label: 'Verified Guardian Consent',
                            highlight: true,
                          },
                        ],
                      })
                    }
                    className="px-3.5 py-2 text-xs font-semibold text-[#D6C7B8] hover:text-[#F2C14E] border border-[#D9A62E]/30 rounded-lg transition-colors"
                  >
                    Restore 4 Default Stats
                  </button>
                  <button type="submit" className={GOLD_BTN_CLASS}>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Impact Stats</span>
                  </button>
                </div>
              </form>
            )}

            {/* 3. ABOUT US, MISSION & STORY TAB */}
            {activeTab === 'about_content' && (
              <div className={`${CARD_CLASS} space-y-6`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#F9F5F0]">
                      About Us, Mission, Vision &amp; Genesis Narrative
                    </h3>
                    <p className="text-xs text-[#A89585]">
                      Edit all organizational statements, founding story, core principles, and about photo.
                    </p>
                  </div>
                  <button type="button" onClick={handleSaveSettings} className={GOLD_BTN_CLASS}>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save About Changes</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Official Slogan</label>
                    <input
                      type="text"
                      value={settingsForm.slogan || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, slogan: e.target.value })}
                      className={`${INPUT_CLASS} font-bold text-[#F2C14E]`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Organization Purpose (Brief Summary)</label>
                    <input
                      type="text"
                      value={settingsForm.purpose || ''}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, purpose: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={LABEL_CLASS}>Mission Statement</label>
                    <textarea
                      rows={2}
                      value={settingsForm.mission || ''}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, mission: e.target.value })
                      }
                      className={`${INPUT_CLASS} leading-relaxed`}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={LABEL_CLASS}>Vision Statement</label>
                    <textarea
                      rows={2}
                      value={settingsForm.vision || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, vision: e.target.value })}
                      className={`${INPUT_CLASS} leading-relaxed`}
                    />
                  </div>

                  <div className="md:col-span-2 border-t border-[#D9A62E]/25 pt-4">
                    <label className={LABEL_CLASS}>Genesis Story Headline</label>
                    <input
                      type="text"
                      value={settingsForm.aboutStoryHeadline || ''}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, aboutStoryHeadline: e.target.value })
                      }
                      className={`${INPUT_CLASS} font-bold`}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={LABEL_CLASS}>
                      Full Genesis Story Paragraphs (Separate paragraphs with double newlines)
                    </label>
                    <textarea
                      rows={6}
                      value={settingsForm.aboutStoryParagraphs?.join('\n\n') || ''}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          aboutStoryParagraphs: e.target.value.split('\n\n').filter(Boolean),
                        })
                      }
                      className={`${INPUT_CLASS} leading-relaxed`}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <ImageUploadInput
                      label="About Us Featured Photo (with File Upload & Compression)"
                      value={settingsForm.aboutHeroImage || ''}
                      onChange={(url) => setSettingsForm({ ...settingsForm, aboutHeroImage: url })}
                      placeholder="Enter photo URL or upload from device"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={LABEL_CLASS}>
                      Child Safeguarding &amp; Legal Protection Pledge Text
                    </label>
                    <textarea
                      rows={2}
                      value={settingsForm.aboutProtectionPledge || ''}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, aboutProtectionPledge: e.target.value })
                      }
                      className={`${INPUT_CLASS} leading-relaxed`}
                    />
                  </div>
                </div>

                {/* Core Values List */}
                <div className="border-t border-[#D9A62E]/25 pt-4 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#F2C14E]">
                    Core Values ({settingsForm.aboutCoreValues?.length || 0})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {settingsForm.aboutCoreValues?.map((val, idx) => (
                      <div key={val.id || idx} className={`${INNER_CARD_CLASS} space-y-2 relative`}>
                        <button
                          type="button"
                          onClick={() =>
                            requestDelete(val.title || 'Core Value', () =>
                              deleteCoreValue(val.id)
                            )
                          }
                          className="absolute top-2.5 right-2.5 text-[#A89585] hover:text-red-400"
                          title="Delete core value"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="text"
                          value={val.title}
                          onChange={(e) => {
                            const updated = [...settingsForm.aboutCoreValues];
                            updated[idx] = { ...updated[idx], title: e.target.value };
                            setSettingsForm({ ...settingsForm, aboutCoreValues: updated });
                          }}
                          className="w-full px-2.5 py-1 text-xs font-bold border border-[#D9A62E]/30 rounded bg-[#120B08] text-[#F9F5F0]"
                        />
                        <textarea
                          rows={2}
                          value={val.desc}
                          onChange={(e) => {
                            const updated = [...settingsForm.aboutCoreValues];
                            updated[idx] = { ...updated[idx], desc: e.target.value };
                            setSettingsForm({ ...settingsForm, aboutCoreValues: updated });
                          }}
                          className="w-full px-2.5 py-1 text-xs border border-[#D9A62E]/30 rounded bg-[#120B08] text-[#D6C7B8] leading-relaxed"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Add Value */}
                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <input
                      type="text"
                      placeholder="New Value Title"
                      value={newValueTitle}
                      onChange={(e) => setNewValueTitle(e.target.value)}
                      className="w-full sm:w-1/3 px-3 py-1.5 border border-[#D9A62E]/30 rounded-lg bg-[#120B08] text-xs text-[#F9F5F0]"
                    />
                    <input
                      type="text"
                      placeholder="Value Description..."
                      value={newValueDesc}
                      onChange={(e) => setNewValueDesc(e.target.value)}
                      className="flex-1 px-3 py-1.5 border border-[#D9A62E]/30 rounded-lg bg-[#120B08] text-xs text-[#F9F5F0]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newValueTitle || !newValueDesc) return;
                        const newVal = {
                          id: `val-${Date.now()}`,
                          title: newValueTitle,
                          desc: newValueDesc,
                        };
                        setSettingsForm({
                          ...settingsForm,
                          aboutCoreValues: [...(settingsForm.aboutCoreValues || []), newVal],
                        });
                        setNewValueTitle('');
                        setNewValueDesc('');
                      }}
                      className={GOLD_BTN_CLASS}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Value</span>
                    </button>
                  </div>
                </div>

                {/* Factual FAQs & AI Knowledge Q&A Editor */}
                <div className="border-t border-[#D9A62E]/25 pt-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-[#F2C14E]" />
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#F2C14E]">
                          Factual FAQs &amp; AI Knowledge Q&amp;A ({settingsForm.faqs?.length || 0})
                        </h4>
                        <p className="text-[11px] text-[#A89585]">
                          Synced live to the public FAQ section, FAQPage JSON-LD schema, and /llms.txt for AI assistants.
                        </p>
                      </div>
                    </div>
                    <button type="button" onClick={handleSaveSettings} className={GOLD_BTN_CLASS}>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save FAQs Live</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(settingsForm.faqs || []).map((faq, idx) => (
                      <div key={faq.id || idx} className={`${INNER_CARD_CLASS} space-y-2 relative`}>
                        <button
                          type="button"
                          onClick={() =>
                            requestDelete(faq.question || 'FAQ', () => deleteFaq(faq.id))
                          }
                          className="absolute top-2.5 right-2.5 text-[#A89585] hover:text-red-400"
                          title="Delete FAQ"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="pr-6">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#F2C14E] mb-1">
                            Question {idx + 1}
                          </label>
                          <input
                            type="text"
                            value={faq.question}
                            onChange={(e) => {
                              const updated = [...(settingsForm.faqs || [])];
                              updated[idx] = { ...updated[idx], question: e.target.value };
                              setSettingsForm({ ...settingsForm, faqs: updated });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs font-bold border border-[#D9A62E]/30 rounded bg-[#120B08] text-[#F9F5F0]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#A89585] mb-1">
                            Direct Factual Answer
                          </label>
                          <textarea
                            rows={3}
                            value={faq.answer}
                            onChange={(e) => {
                              const updated = [...(settingsForm.faqs || [])];
                              updated[idx] = { ...updated[idx], answer: e.target.value };
                              setSettingsForm({ ...settingsForm, faqs: updated });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs border border-[#D9A62E]/30 rounded bg-[#120B08] text-[#D6C7B8] leading-relaxed"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add New FAQ */}
                  <div className={`${INNER_CARD_CLASS} space-y-2.5 border-dashed border-[#D9A62E]/40`}>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                      Add New FAQ Entry
                    </span>
                    <input
                      type="text"
                      placeholder="Question (e.g., How does Rusizi Kids Foundation verify guardian consent?)"
                      value={newFaqQuestion}
                      onChange={(e) => setNewFaqQuestion(e.target.value)}
                      className={INPUT_CLASS}
                    />
                    <textarea
                      rows={2}
                      placeholder="Direct, factual answer..."
                      value={newFaqAnswer}
                      onChange={(e) => setNewFaqAnswer(e.target.value)}
                      className={INPUT_CLASS}
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          if (!newFaqQuestion.trim() || !newFaqAnswer.trim()) return;
                          const nextFaq = {
                            id: `faq-${Date.now()}`,
                            question: newFaqQuestion.trim(),
                            answer: newFaqAnswer.trim(),
                          };
                          const updatedSettings: WebsiteSettings = {
                            ...settingsForm,
                            faqs: [...(settingsForm.faqs || []), nextFaq],
                          };
                          setSettingsForm(updatedSettings);
                          updateSettings(updatedSettings);
                          setNewFaqQuestion('');
                          setNewFaqAnswer('');
                        }}
                        className={GOLD_BTN_CLASS}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add &amp; Save FAQ</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. TALENT PROGRAMS TAB */}
            {activeTab === 'programs' && (
              <div className={`${CARD_CLASS} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#F9F5F0]">
                      Talent Programs Directory ({programs.length})
                    </h3>
                    <p className="text-xs text-[#A89585]">
                      Add, update, or remove disciplines, curriculums, and schedule cards.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingProgram(true)}
                    className={GOLD_BTN_CLASS}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create New Program</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {programs.map((prog) => (
                    <div key={prog.id} className={`${INNER_CARD_CLASS} flex gap-4 items-start`}>
                      <div className="w-24 h-24 rounded-lg overflow-hidden shrink-0 border border-[#D9A62E]/30 bg-[#120B08]">
                        <img
                          src={prog.image || FALLBACK_PHOTO_URL}
                          alt={prog.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top"
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageError(e, FALLBACK_PHOTO_URL)}
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E]">
                            {prog.category}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setEditingProgram(prog)}
                              className="p-1 text-[#D6C7B8] hover:text-[#F2C14E]"
                              title="Edit program"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestDelete(prog.title || 'Program', () =>
                                  deleteProgram(prog.id)
                                )
                              }
                              className="p-1 text-[#A89585] hover:text-red-400"
                              title="Delete program"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <h4 className="text-xs font-bold text-[#F9F5F0] truncate">{prog.title}</h4>
                        <p className="text-[11px] text-[#D6C7B8] line-clamp-2 leading-relaxed">
                          {prog.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. CHILDREN SHOWCASE TAB */}
            {activeTab === 'children' && (
              <div className={`${CARD_CLASS} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#F9F5F0]">
                      Children Talent Profiles ({children.length})
                    </h3>
                    <p className="text-xs text-[#A89585]">
                      Publish approved child profiles with verified guardian consent.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingChild(true)}
                    className={GOLD_BTN_CLASS}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Child Profile</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {children.map((child) => (
                    <div key={child.id} className={`${INNER_CARD_CLASS} flex gap-4 items-start`}>
                      <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-[#D9A62E]/35 bg-[#120B08]">
                        <img
                          src={child.photo || FALLBACK_PHOTO_URL}
                          alt={child.publicName}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top"
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageError(e, FALLBACK_PHOTO_URL)}
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E]">
                            {child.talentCategory}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setEditingChild(child)}
                              className="p-1 text-[#D6C7B8] hover:text-[#F2C14E]"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestDelete(child.publicName || 'Child Profile', () =>
                                  deleteChild(child.id)
                                )
                              }
                              className="p-1 text-[#A89585] hover:text-red-400"
                              title="Delete child profile"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <h4 className="text-xs font-bold text-[#F9F5F0]">
                          {child.publicName} (Age {child.age})
                        </h4>
                        <p className="text-[11px] text-[#D6C7B8] line-clamp-2 leading-relaxed">
                          {child.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. ANNOUNCEMENTS & NEWS TAB */}
            {activeTab === 'announcements' && (
              <div className={`${CARD_CLASS} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#F9F5F0]">
                      Announcements &amp; Events ({announcements.length})
                    </h3>
                    <p className="text-xs text-[#A89585]">
                      Create, publish, and manage foundation notices and casting updates.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingAnnouncement(true)}
                    className={GOLD_BTN_CLASS}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Announcement</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {announcements.map((ann) => (
                    <div
                      key={ann.id}
                      className={`${INNER_CARD_CLASS} flex flex-col sm:flex-row sm:items-start justify-between gap-4`}
                    >
                      <div className="flex gap-4 min-w-0">
                        <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#120B08] border border-[#D9A62E]/30">
                          <img
                            src={ann.image || FALLBACK_PHOTO_URL}
                            alt={ann.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover object-top"
                            referrerPolicy="no-referrer"
                            onError={(e) => handleImageError(e, FALLBACK_PHOTO_URL)}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E]">
                              {ann.badge || ann.category}
                            </span>
                            <span className="text-xs font-mono tabular-nums text-[#A89585]">
                              · {ann.publicationDate}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider ${
                                ann.published ? 'text-emerald-400' : 'text-[#A89585]'
                              }`}
                            >
                              · {ann.published ? 'Published' : 'Hidden'}
                            </span>
                            {ann.featuredBanner && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F9F5F0]">
                                · Spotlight Banner
                              </span>
                            )}
                            {ann.expiresAt &&
                              (isAnnouncementExpired(ann) ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded bg-red-950/70 border border-red-400/50 text-[10px] font-extrabold uppercase tracking-wider text-red-300">
                                  Expired · Auto-Hidden
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded bg-amber-950/50 border border-[#D9A62E]/45 text-[10px] font-bold uppercase tracking-wider text-[#F2C14E]">
                                  Auto-Hides: {formatExpiryLabelCAT(ann.expiresAt)}
                                </span>
                              ))}
                          </div>
                          <h4 className="text-xs font-bold text-[#F9F5F0] mt-1">{ann.title}</h4>
                          <p className="text-xs text-[#D6C7B8] line-clamp-2 mt-0.5">
                            {ann.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            updateAnnouncement(ann.id, { featuredBanner: !ann.featuredBanner })
                          }
                          className={`px-2.5 py-1.5 text-[11px] font-bold border rounded transition-colors ${
                            ann.featuredBanner
                              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/60'
                              : 'bg-[#120B08] border-[#D9A62E]/30 text-[#D6C7B8] hover:text-[#F9F5F0]'
                          }`}
                          title="Toggle Celebratory Spotlight Banner on Homepage & News"
                        >
                          {ann.featuredBanner ? 'Banner: On' : 'Banner: Off'}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateAnnouncement(ann.id, { published: !ann.published })}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold border rounded transition-colors ${
                            ann.published
                              ? 'bg-[#120B08] border-[#D9A62E]/35 text-[#F2C14E] hover:border-[#F2C14E]'
                              : 'bg-[#120B08] border-red-400/35 text-red-300 hover:border-red-400'
                          }`}
                          title={ann.published ? 'Hide from public pages' : 'Publish to public pages'}
                        >
                          {ann.published ? (
                            <>
                              <Eye className="w-3 h-3" />
                              <span>Visible</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3" />
                              <span>Hidden</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingAnnouncement(ann)}
                          className="p-1.5 text-[#D6C7B8] hover:text-[#F2C14E] border border-[#D9A62E]/30 rounded bg-[#120B08]"
                          title="Edit announcement"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestDelete(ann.title || 'Announcement', () =>
                              deleteAnnouncement(ann.id)
                            )
                          }
                          className="p-1.5 text-[#A89585] hover:text-red-400 border border-[#D9A62E]/30 rounded bg-[#120B08]"
                          title="Delete announcement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. DONORS & PARTNERS TAB */}
            {activeTab === 'donors_partners' && (
              <div className="space-y-6">
                {/* Donation & Payment Methods Settings */}
                <form onSubmit={handleSaveSettings} className={`${CARD_CLASS} space-y-5`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-[#F2C14E]" />
                        <h3 className="text-base font-bold text-[#F9F5F0]">
                          Donation &amp; Payment Methods
                        </h3>
                      </div>
                      <p className="text-xs text-[#A89585] mt-0.5">
                        Configure the live Mobile Money USSD donation code, helpline numbers, and official Bank Transfer details shown on the Support Us / Donors page.
                      </p>
                    </div>
                    <button type="submit" className={GOLD_BTN_CLASS}>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Payment Settings</span>
                    </button>
                  </div>

                  {/* Mobile Money & Airtel Settings */}
                  <div className={`${INNER_CARD_CLASS} space-y-4`}>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F2C14E]">
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile Money (USSD Code &amp; Wallets)</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className={LABEL_CLASS}>
                          Mobile Money USSD Code (One-Tap Dial &amp; Copy) *
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.donationMomoUssdCode || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              donationMomoUssdCode: e.target.value,
                            })
                          }
                          placeholder="*182*1*1*0798465782#"
                          className={`${INPUT_CLASS} font-mono font-bold text-[#F2C14E]`}
                        />
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>Registered Account Holder Name</label>
                        <input
                          type="text"
                          value={settingsForm.donationAccountName || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              donationAccountName: e.target.value,
                            })
                          }
                          placeholder="Rusizi Kids Foundation"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>MTN Mobile Money Phone Number</label>
                        <input
                          type="text"
                          value={settingsForm.donationMomoPhone || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              donationMomoPhone: e.target.value,
                            })
                          }
                          placeholder="+250 798 465 782"
                          className={`${INPUT_CLASS} font-mono`}
                        />
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>Airtel Money Phone Number</label>
                        <input
                          type="text"
                          value={settingsForm.donationAirtelPhone || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              donationAirtelPhone: e.target.value,
                            })
                          }
                          placeholder="+250 738 845 502"
                          className={`${INPUT_CLASS} font-mono`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bank Transfer Settings */}
                  <div className={`${INNER_CARD_CLASS} space-y-4`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F2C14E]">
                        <Landmark className="w-3.5 h-3.5" />
                        <span>Official Bank Transfer Details (Optional)</span>
                      </div>
                      <span className="text-[11px] text-[#A89585]">
                        Leave Bank Name &amp; Account blank to display &quot;Coming Soon&quot; publicly
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className={LABEL_CLASS}>Bank Name</label>
                        <input
                          type="text"
                          value={settingsForm.donationBankName || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              donationBankName: e.target.value,
                            })
                          }
                          placeholder="e.g. Bank of Kigali (BK)"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>Bank Account Number</label>
                        <input
                          type="text"
                          value={settingsForm.donationBankAccountNumber || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              donationBankAccountNumber: e.target.value,
                            })
                          }
                          placeholder="Enter account number once available"
                          className={`${INPUT_CLASS} font-mono`}
                        />
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>Bank Account Name</label>
                        <input
                          type="text"
                          value={settingsForm.donationBankAccountName || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              donationBankAccountName: e.target.value,
                            })
                          }
                          placeholder="Rusizi Kids Foundation"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>SWIFT / BIC Code (Optional)</label>
                        <input
                          type="text"
                          value={settingsForm.donationBankSwiftCode || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              donationBankSwiftCode: e.target.value,
                            })
                          }
                          placeholder="e.g. BKIGRWRW"
                          className={`${INPUT_CLASS} font-mono uppercase`}
                        />
                      </div>
                    </div>
                  </div>
                </form>

                {/* Donors & Sponsors Roster */}
                <div className={`${CARD_CLASS} space-y-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-[#F9F5F0]">
                        Foundation Donors &amp; Sponsors ({donors.length})
                      </h3>
                      <p className="text-xs text-[#A89585]">
                        Upload sponsor/donor photos, specify their role, year, and what they helped RKF with. Changes sync live to Home &amp; Donors pages.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddingDonor(true)}
                      className={GOLD_BTN_CLASS}
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Donor / Sponsor
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {donors.map((d) => {
                      const imgSrc = d.photo || d.logo;
                      const contribText = d.contribution || d.description;
                      return (
                        <div
                          key={d.id}
                          className={`${INNER_CARD_CLASS} flex items-start justify-between gap-3.5`}
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div className="w-16 h-16 rounded-full overflow-hidden bg-[#120B08] border-2 border-[#D9A62E]/65 shrink-0 flex items-center justify-center">
                              {imgSrc ? (
                                <img
                                  src={imgSrc}
                                  alt={d.name}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover object-top"
                                  referrerPolicy="no-referrer"
                                  onError={(e) => handleImageError(e, FALLBACK_LOGO_URL)}
                                />
                              ) : (
                                <HeartHandshake className="w-6 h-6 text-[#F2C14E]" />
                              )}
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[10px] font-bold text-[#F2C14E] uppercase tracking-wider">
                                  {d.role || d.tier || 'Individual Donor'}
                                </span>
                                {d.contributionDate && (
                                  <span className="text-[10px] font-mono text-[#A89585] tabular-nums">
                                    · {d.contributionDate}
                                  </span>
                                )}
                                {d.featuredHomepage && (
                                  <span className="text-[10px] text-emerald-300 font-semibold">
                                    · Home
                                  </span>
                                )}
                              </div>
                              <h4 className="text-xs font-bold text-[#F9F5F0] truncate">
                                {d.name}
                              </h4>
                              <p className="text-[11px] text-[#D6C7B8] line-clamp-2 leading-relaxed">
                                {contribText}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingDonor(d)}
                              className="p-1.5 text-[#D6C7B8] hover:text-[#F2C14E] border border-[#D9A62E]/30 rounded bg-[#120B08]"
                              title="Edit Donor / Sponsor"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestDelete(d.name || 'Donor', () => deleteDonor(d.id))
                              }
                              className="p-1.5 text-[#A89585] hover:text-red-400 border border-[#D9A62E]/30 rounded bg-[#120B08]"
                              title="Delete Donor / Sponsor"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Partners Roster */}
                <div className={`${CARD_CLASS} space-y-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-[#F9F5F0]">
                        Community &amp; Strategic Partners ({partners.length})
                      </h3>
                      <p className="text-xs text-[#A89585]">
                        Showcase partner organizations, photos/logos, contribution details, and partnership dates.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddingPartner(true)}
                      className={GOLD_BTN_CLASS}
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Partner
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {partners.map((p) => {
                      const imgSrc = p.photo || p.logo;
                      const contribText = p.contribution || p.description;
                      return (
                        <div
                          key={p.id}
                          className={`${INNER_CARD_CLASS} flex items-start justify-between gap-3.5`}
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div className="w-16 h-16 rounded-full overflow-hidden bg-[#120B08] border-2 border-[#D9A62E]/65 shrink-0 flex items-center justify-center">
                              {imgSrc ? (
                                <img
                                  src={imgSrc}
                                  alt={p.organizationName}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover object-top"
                                  referrerPolicy="no-referrer"
                                  onError={(e) => handleImageError(e, FALLBACK_LOGO_URL)}
                                />
                              ) : (
                                <HeartHandshake className="w-6 h-6 text-[#F2C14E]" />
                              )}
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[10px] font-bold text-[#F2C14E] uppercase tracking-wider">
                                  {p.role || 'Community Partner'}
                                </span>
                                {p.contributionDate && (
                                  <span className="text-[10px] font-mono text-[#A89585] tabular-nums">
                                    · {p.contributionDate}
                                  </span>
                                )}
                                {p.featuredHomepage && (
                                  <span className="text-[10px] text-emerald-300 font-semibold">
                                    · Home
                                  </span>
                                )}
                              </div>
                              <h4 className="text-xs font-bold text-[#F9F5F0] truncate">
                                {p.organizationName}
                              </h4>
                              <p className="text-[11px] text-[#D6C7B8] line-clamp-2 leading-relaxed">
                                {contribText}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingPartner(p)}
                              className="p-1.5 text-[#D6C7B8] hover:text-[#F2C14E] border border-[#D9A62E]/30 rounded bg-[#120B08]"
                              title="Edit Partner"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestDelete(p.organizationName || 'Partner', () =>
                                  deletePartner(p.id)
                                )
                              }
                              className="p-1.5 text-[#A89585] hover:text-red-400 border border-[#D9A62E]/30 rounded bg-[#120B08]"
                              title="Delete Partner"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 8. MEDIA GALLERY TAB */}
            {activeTab === 'gallery' && (
              <div className={`${CARD_CLASS} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#F9F5F0]">
                      Media Gallery ({gallery.length})
                    </h3>
                    <p className="text-xs text-[#A89585]">
                      Upload performance photos and rehearsal recordings.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingGallery(true)}
                    className={GOLD_BTN_CLASS}
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Media Item
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {gallery.map((item) => (
                    <div
                      key={item.id}
                      className="border border-[#D9A62E]/25 rounded-xl overflow-hidden bg-[#281912] group relative"
                    >
                      <div className="h-32 bg-[#120B08]">
                        <img
                          src={item.url || FALLBACK_PHOTO_URL}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top"
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageError(e, FALLBACK_PHOTO_URL)}
                        />
                      </div>
                      <div className="p-2.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                          {item.category}
                        </span>
                        <h4 className="text-xs font-bold truncate text-[#F9F5F0]">{item.title}</h4>
                      </div>
                      <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-[#120B08]/85 p-1.5 rounded-md border border-[#D9A62E]/30">
                        <button
                          type="button"
                          onClick={() => setEditingGallery(item)}
                          className="text-[#F9F5F0] hover:text-[#F2C14E]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestDelete(item.title || 'Media Item', () =>
                              deleteGalleryItem(item.id)
                            )
                          }
                          className="text-[#F9F5F0] hover:text-red-400"
                          title="Delete Media Item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 9. STAFF & TEAM TAB */}
            {activeTab === 'leadership' && (
              <div className={`${CARD_CLASS} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#F9F5F0]">
                      Staff &amp; Team — &quot;Meet Our Dedicated Team&quot; ({leadership.length})
                    </h3>
                    <p className="text-xs text-[#A89585]">
                      Add, edit, upload circular portrait photos, or remove RKF staff members displayed on the Home &amp; About pages.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingLeader(true)}
                    className={GOLD_BTN_CLASS}
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Staff Member
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {leadership.map((lead) => (
                    <div key={lead.id} className={`${INNER_CARD_CLASS} flex items-center gap-4`}>
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-[#120B08] border-2 border-[#D9A62E] shrink-0 shadow-md">
                        <img
                          src={lead.photo || FALLBACK_PHOTO_URL}
                          alt={lead.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top"
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageError(e, FALLBACK_PHOTO_URL)}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-[#F9F5F0]">{lead.name}</h4>
                        <span className="text-[11px] font-bold text-[#F2C14E] block">
                          {lead.role}
                        </span>
                        <p className="text-xs text-[#D6C7B8] line-clamp-2 mt-1">{lead.bio}</p>
                        <div className="mt-2 flex gap-3">
                          <button
                            type="button"
                            onClick={() => setEditingLeader(lead)}
                            className="text-[11px] font-bold text-[#F2C14E] hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestDelete(lead.name || 'Staff Member', () =>
                                deleteLeadership(lead.id)
                              )
                            }
                            className="text-[11px] text-red-400 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 10. CONTACT, FOOTER & NAVIGATION TAB */}
            {activeTab === 'contact_footer_nav' && (
              <div className={`${CARD_CLASS} space-y-6`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#F9F5F0]">
                      Contact Information, Social Links, Nav &amp; Footer
                    </h3>
                    <p className="text-xs text-[#A89585]">
                      Configure official support email, phone numbers, office hours, map, and footer texts.
                    </p>
                  </div>
                  <button type="button" onClick={handleSaveSettings} className={GOLD_BTN_CLASS}>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Contact Changes</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Support Email</label>
                    <input
                      type="email"
                      value={settingsForm.officialEmail}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, officialEmail: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Physical Location</label>
                    <input
                      type="text"
                      value={settingsForm.location}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, location: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Phone Number 1</label>
                    <input
                      type="text"
                      value={settingsForm.officialPhones?.[0] || ''}
                      onChange={(e) => {
                        const updated = [...(settingsForm.officialPhones || [])];
                        updated[0] = e.target.value;
                        patchSettingsForm({ ...settingsForm, officialPhones: updated });
                      }}
                      placeholder="+250 798 465 782"
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Phone Number 2</label>
                    <input
                      type="text"
                      value={settingsForm.officialPhones?.[1] || ''}
                      onChange={(e) => {
                        const updated = [...(settingsForm.officialPhones || [])];
                        updated[1] = e.target.value;
                        patchSettingsForm({ ...settingsForm, officialPhones: updated });
                      }}
                      placeholder="+250 794 928 953"
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Phone Number 3</label>
                    <input
                      type="text"
                      value={settingsForm.officialPhones?.[2] || ''}
                      onChange={(e) => {
                        const updated = [...(settingsForm.officialPhones || [])];
                        updated[2] = e.target.value;
                        patchSettingsForm({ ...settingsForm, officialPhones: updated });
                      }}
                      placeholder="+250 738 845 502"
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={LABEL_CLASS}>Office Hours / Operational Schedule</label>
                    <input
                      type="text"
                      value={settingsForm.contactOfficeHours || ''}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, contactOfficeHours: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  {/* Social Media Links */}
                  <div className="md:col-span-2 border-t border-[#D9A62E]/25 pt-4">
                    <h4 className="text-xs font-bold uppercase text-[#F2C14E] mb-3">
                      Social Media Channels
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#D6C7B8] mb-1">
                          TikTok URL
                        </label>
                        <input
                          type="text"
                          value={settingsForm.socialLinks.tikTok}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              socialLinks: { ...settingsForm.socialLinks, tikTok: e.target.value },
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#D6C7B8] mb-1">
                          YouTube URL
                        </label>
                        <input
                          type="text"
                          value={settingsForm.socialLinks.youTube}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              socialLinks: { ...settingsForm.socialLinks, youTube: e.target.value },
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#D6C7B8] mb-1">
                          Facebook URL
                        </label>
                        <input
                          type="text"
                          value={settingsForm.socialLinks.facebook}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              socialLinks: {
                                ...settingsForm.socialLinks,
                                facebook: e.target.value,
                              },
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#D6C7B8] mb-1">
                          General &amp; Youth (18+) Community WhatsApp Group URL
                        </label>
                        <input
                          type="text"
                          value={settingsForm.socialLinks.whatsAppGroup}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              socialLinks: {
                                ...settingsForm.socialLinks,
                                whatsAppGroup: e.target.value,
                              },
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Footer & Map Customization */}
                  <div className="md:col-span-2 border-t border-[#D9A62E]/25 pt-4 space-y-3">
                    <h4 className="text-xs font-bold uppercase text-[#F2C14E]">
                      Map, Navigation &amp; Footer Customization
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#D6C7B8] mb-1">
                          Google Maps Share / Directions Link (Opens in New Tab)
                        </label>
                        <input
                          type="url"
                          value={settingsForm.googleMapsShareUrl || ''}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, googleMapsShareUrl: e.target.value })
                          }
                          placeholder="https://maps.app.goo.gl/..."
                          className={`${INPUT_CLASS} font-mono text-[#F2C14E]`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#D6C7B8] mb-1">
                          Google Maps Embed URL (Interactive Iframe)
                        </label>
                        <input
                          type="url"
                          value={settingsForm.googleMapsEmbedUrl || ''}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, googleMapsEmbedUrl: e.target.value })
                          }
                          className={`${INPUT_CLASS} font-mono`}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#D6C7B8] mb-1">
                        Footer Mission Summary Blurb
                      </label>
                      <textarea
                        rows={2}
                        value={settingsForm.footerMissionBlurb || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, footerMissionBlurb: e.target.value })
                        }
                        className={`${INPUT_CLASS} leading-relaxed`}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#D6C7B8] mb-1">
                          Footer Child Safeguarding Notice
                        </label>
                        <input
                          type="text"
                          value={settingsForm.footerSafeguardingNote || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              footerSafeguardingNote: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#D6C7B8] mb-1">
                          Footer Copyright Text
                        </label>
                        <input
                          type="text"
                          value={settingsForm.footerCopyrightText || ''}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              footerCopyrightText: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    {/* Navigation Menu Items */}
                    {settingsForm.navItems && settingsForm.navItems.length > 0 && (
                      <div className="pt-2">
                        <label className="block text-[11px] font-bold uppercase text-[#F2C14E] mb-2">
                          Navigation Menu Labels &amp; Visibility
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                          {settingsForm.navItems.map((nav, idx) => (
                            <div
                              key={nav.id}
                              className="p-2.5 border border-[#D9A62E]/25 rounded-lg bg-[#281912] space-y-1.5"
                            >
                              <div className="flex items-center justify-between text-[10px] text-[#A89585]">
                                <span className="uppercase font-mono">{nav.id}</span>
                                <label className="flex items-center gap-1 cursor-pointer text-[#D6C7B8]">
                                  <input
                                    type="checkbox"
                                    checked={nav.visible}
                                    onChange={(e) => {
                                      const updated = [...(settingsForm.navItems || [])];
                                      updated[idx] = {
                                        ...updated[idx],
                                        visible: e.target.checked,
                                      };
                                      setSettingsForm({ ...settingsForm, navItems: updated });
                                    }}
                                    className="accent-[#D9A62E]"
                                  />
                                  <span>Show</span>
                                </label>
                              </div>
                              <input
                                type="text"
                                value={nav.label}
                                onChange={(e) => {
                                  const updated = [...(settingsForm.navItems || [])];
                                  updated[idx] = { ...updated[idx], label: e.target.value };
                                  setSettingsForm({ ...settingsForm, navItems: updated });
                                }}
                                className="w-full px-2 py-1 border border-[#D9A62E]/30 rounded bg-[#120B08] text-[#F9F5F0] text-xs font-medium"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 11. CHILD REGISTRATIONS TAB (REGISTRATIONS INBOX) */}
            {activeTab === 'child_regs' && (
              <div className={`${CARD_CLASS} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#F9F5F0]">
                        Child &amp; Youth Registrations Inbox ({childRegistrations.length})
                      </h3>
                      {welfareFollowUpCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200">
                          <HeartHandshake className="w-3 h-3" />
                          <span>{welfareFollowUpCount} Needs Welfare Follow-up</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#A89585] mt-0.5">
                      Includes parent/guardian/relative registrations (ages 5–17) and self-registered youth without parents/guardians (ages 12–17).
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={childRegFilter}
                      onChange={(e) => setChildRegFilter(e.target.value)}
                      className="px-3 py-1.5 border border-[#D9A62E]/30 rounded-lg text-xs bg-[#120B08] text-[#F9F5F0]"
                    >
                      <option value="all">All Applications</option>
                      <option value="needs_welfare">Needs Welfare Follow-up</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="contacted">Contacted</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  {childRegistrations
                    .filter((r) => {
                      if (childRegFilter === 'all') return true;
                      if (childRegFilter === 'needs_welfare') return Boolean(r.needsWelfareFollowUp);
                      return r.status === childRegFilter;
                    })
                    .map((reg) => {
                      const isWelfare =
                        Boolean(reg.needsWelfareFollowUp) ||
                        reg.registrationType === 'self_unaccompanied';
                      return (
                        <div
                          key={reg.id}
                          className={`${INNER_CARD_CLASS} space-y-3 ${
                            isWelfare ? 'border-amber-400/50 bg-[#2A1A10]' : ''
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              {/* Applicant Photo Preview */}
                              {reg.photo ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewApplicantPhoto({
                                      url: reg.photo!,
                                      name: reg.childName,
                                    })
                                  }
                                  className="w-16 h-16 rounded-xl overflow-hidden border border-[#D9A62E]/50 bg-[#120B08] shrink-0 hover:ring-2 hover:ring-[#F2C14E] transition-all"
                                  title="Click to enlarge applicant photo"
                                >
                                  <img
                                    src={reg.photo}
                                    alt={reg.childName}
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              ) : (
                                <div className="w-16 h-16 rounded-xl border border-[#D9A62E]/25 bg-[#120B08] flex flex-col items-center justify-center text-[#A89585] shrink-0">
                                  <User className="w-5 h-5 text-[#D9A62E]/50" />
                                  <span className="text-[9px] mt-0.5">No Photo</span>
                                </div>
                              )}

                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-sm font-bold text-[#F9F5F0]">{reg.childName}</h4>
                                  <span className="text-[11px] text-[#A89585]">
                                    ({reg.gender ? `${reg.gender}, ` : ''}Age {reg.age})
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold uppercase tracking-wider ${
                                      reg.status === 'approved'
                                        ? 'text-[#F2C14E]'
                                        : reg.status === 'contacted'
                                        ? 'text-[#D6C7B8]'
                                        : 'text-amber-300'
                                    }`}
                                  >
                                    · {reg.status}
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  {isWelfare && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/60 text-amber-200">
                                      <HeartHandshake className="w-3 h-3" />
                                      <span>Needs Welfare Follow-up</span>
                                    </span>
                                  )}
                                  {reg.registrationType === 'self_unaccompanied' && (
                                    <span className="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#120B08] border border-[#D9A62E]/35 text-[#F2C14E]">
                                      Self-Registered (12–17)
                                    </span>
                                  )}
                                  {reg.caregiverRelation && reg.registrationType !== 'self_unaccompanied' && (
                                    <span className="inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#120B08] border border-[#D9A62E]/25 text-[#D6C7B8]">
                                      {reg.caregiverRelation}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <select
                                value={reg.status}
                                onChange={(e) =>
                                  updateChildRegStatus(
                                    reg.id,
                                    e.target.value as 'pending' | 'approved' | 'contacted'
                                  )
                                }
                                className="text-[11px] border border-[#D9A62E]/30 rounded px-2 py-1 bg-[#120B08] text-[#F9F5F0] font-medium"
                              >
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="contacted">Contacted</option>
                              </select>
                              <button
                                type="button"
                                onClick={() =>
                                  requestDelete(reg.childName || 'Child Registration', () =>
                                    deleteChildReg(reg.id)
                                  )
                                }
                                className="p-1 text-[#A89585] hover:text-red-400"
                                title="Delete registration"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px] text-[#D6C7B8] pt-1 border-t border-[#D9A62E]/15">
                            <div>
                              <span className="font-semibold text-[#F2C14E] block">
                                School / Status:
                              </span>
                              <span>
                                {reg.schoolStatus ? `${reg.schoolStatus} · ` : ''}
                                {reg.school || 'Not specified'} · {reg.classLevel || 'N/A'}
                              </span>
                              {reg.address && (
                                <span className="block text-[10px] text-[#A89585] mt-0.5">
                                  Address: {reg.address}
                                </span>
                              )}
                            </div>
                            <div>
                              <span className="font-semibold text-[#F2C14E] block">
                                {isWelfare ? 'Applicant / Trusted Phone:' : 'Caregiver Phone:'}
                              </span>
                              <a
                                href={`tel:${reg.caregiverPhone}`}
                                className="text-[#F9F5F0] font-mono tabular-nums font-bold hover:text-[#F2C14E]"
                              >
                                {reg.caregiverPhone}
                              </a>
                            </div>
                            <div>
                              <span className="font-semibold text-[#F2C14E] block">
                                {isWelfare ? 'Contact / Family Info:' : 'Caregiver / Parents:'}
                              </span>
                              <span>
                                {reg.guardianName ? `${reg.guardianName}` : ''}
                                {reg.guardianName && (reg.fatherName || reg.motherName) ? ' · ' : ''}
                                {reg.fatherName ? `Father: ${reg.fatherName}` : ''}
                                {reg.fatherName && reg.motherName ? ' · ' : ''}
                                {reg.motherName ? `Mother: ${reg.motherName}` : ''}
                                {!reg.guardianName && !reg.fatherName && !reg.motherName
                                  ? isWelfare
                                    ? 'Unaccompanied / Self-Registered'
                                    : 'Caregiver Listed'
                                  : ''}
                              </span>
                            </div>
                            <div>
                              <span className="font-semibold text-[#F2C14E] block">Talents:</span>
                              <span>{reg.activitiesInterest?.join(', ')}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* 12. ADULT MEMBERSHIPS TAB (REGISTRATIONS INBOX) */}
            {activeTab === 'adult_mems' && (
              <div className={`${CARD_CLASS} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A62E]/25 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#F9F5F0]">
                      Youth (18+) &amp; Adult Community Memberships ({adultMemberships.length})
                    </h3>
                    <p className="text-xs text-[#A89585]">
                      Applications from youth aged 18+, adult volunteers, coaches, and mentors across Rwanda.
                    </p>
                  </div>
                  <select
                    value={adultMemFilter}
                    onChange={(e) => setAdultMemFilter(e.target.value)}
                    className="px-3 py-1.5 border border-[#D9A62E]/30 rounded-lg text-xs bg-[#120B08] text-[#F9F5F0]"
                  >
                    <option value="all">All</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                  </select>
                </div>

                <div className="space-y-3">
                  {adultMemberships
                    .filter((m) => (adultMemFilter === 'all' ? true : m.status === adultMemFilter))
                    .map((mem) => (
                      <div key={mem.id} className={`${INNER_CARD_CLASS} space-y-2.5`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {mem.photo ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewApplicantPhoto({
                                    url: mem.photo!,
                                    name: mem.applicantName,
                                  })
                                }
                                className="w-14 h-14 rounded-xl overflow-hidden border border-[#D9A62E]/50 bg-[#120B08] shrink-0 hover:ring-2 hover:ring-[#F2C14E] transition-all"
                                title="Click to enlarge applicant photo"
                              >
                                <img
                                  src={mem.photo}
                                  alt={mem.applicantName}
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            ) : (
                              <div className="w-14 h-14 rounded-xl border border-[#D9A62E]/25 bg-[#120B08] flex flex-col items-center justify-center text-[#A89585] shrink-0">
                                <User className="w-5 h-5 text-[#D9A62E]/50" />
                                <span className="text-[9px] mt-0.5">No Photo</span>
                              </div>
                            )}
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-bold text-[#F9F5F0]">
                                  {mem.applicantName}
                                </h4>
                                <span className="text-[11px] text-[#A89585]">
                                  ({mem.gender ? `${mem.gender}, ` : ''}Age {mem.age})
                                </span>
                              </div>
                              <span className="text-[11px] text-[#F2C14E] font-semibold">
                                {mem.membershipCategory}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={mem.status}
                              onChange={(e) =>
                                updateAdultMemStatus(
                                  mem.id,
                                  e.target.value as 'pending' | 'approved' | 'contacted'
                                )
                              }
                              className="text-[11px] border border-[#D9A62E]/30 rounded px-2 py-1 bg-[#120B08] text-[#F9F5F0]"
                            >
                              <option value="pending">Pending</option>
                              <option value="approved">Approved</option>
                              <option value="contacted">Contacted</option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                requestDelete(mem.applicantName || 'Adult Membership', () =>
                                  deleteAdultMem(mem.id)
                                )
                              }
                              className="p-1 text-[#A89585] hover:text-red-400"
                              title="Delete membership record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-[#D6C7B8] bg-[#120B08] p-2.5 rounded border border-[#D9A62E]/20">
                          &quot;{mem.motivation}&quot;
                        </p>
                        <div className="flex flex-wrap gap-4 text-[11px] text-[#A89585]">
                          <span>Email: {mem.email}</span>
                          <span>Phone: {mem.phone}</span>
                          <span>
                            Location: {mem.address || `${mem.district}, ${mem.province}`}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* 13. MESSAGES & INQUIRIES TAB */}
            {activeTab === 'messages' && (
              <div className="space-y-6">
                <div className={`${CARD_CLASS} space-y-4`}>
                  <div className="flex items-center justify-between border-b border-[#D9A62E]/25 pb-3">
                    <h3 className="text-base font-bold text-[#F9F5F0]">
                      Contact Messages ({contactMessages.length})
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {contactMessages.map((msg) => (
                      <div key={msg.id} className={`${INNER_CARD_CLASS} space-y-2`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-[#F9F5F0]">{msg.name}</h4>
                            <span className="text-[11px] text-[#A89585]">&lt;{msg.email}&gt;</span>
                            {!msg.read && (
                              <span className="text-[10px] bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] text-[#120B08] px-2 py-0.5 rounded font-bold">
                                NEW
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {!msg.read && (
                              <button
                                type="button"
                                onClick={() => markContactRead(msg.id)}
                                className="text-[11px] text-[#F2C14E] font-bold hover:underline"
                              >
                                Mark Read
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                requestDelete(msg.subject || msg.name || 'Message', () =>
                                  deleteContactMessage(msg.id)
                                )
                              }
                              className="p-1 text-[#A89585] hover:text-red-400"
                              title="Delete message"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <h5 className="text-xs font-semibold text-[#F2C14E]">{msg.subject}</h5>
                        <p className="text-xs text-[#D6C7B8] bg-[#120B08] p-3 rounded border border-[#D9A62E]/20 leading-relaxed">
                          {msg.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Donor & Partnership Inquiries */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`${CARD_CLASS} space-y-3`}>
                    <h3 className="text-sm font-bold text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
                      Donor Inquiries ({donorInquiries.length})
                    </h3>
                    {donorInquiries.length === 0 ? (
                      <p className="text-xs text-[#A89585]">No donor inquiries submitted yet.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {donorInquiries.map((inq) => (
                          <div key={inq.id} className={`${INNER_CARD_CLASS} space-y-1.5`}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#F9F5F0]">
                                {inq.nameOrOrg}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={inq.status}
                                  onChange={(e) =>
                                    updateDonorInquiryStatus(
                                      inq.id,
                                      e.target.value as 'new' | 'in_review' | 'processed'
                                    )
                                  }
                                  className="text-[10px] border border-[#D9A62E]/30 rounded px-1.5 py-0.5 bg-[#120B08] text-[#F2C14E]"
                                >
                                  <option value="new">New</option>
                                  <option value="in_review">In Review</option>
                                  <option value="processed">Processed</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() =>
                                    requestDelete(inq.nameOrOrg || 'Donor Inquiry', () =>
                                      deleteDonorInquiry(inq.id)
                                    )
                                  }
                                  className="p-1 text-[#A89585] hover:text-red-400"
                                  title="Delete donor inquiry"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <span className="text-[11px] text-[#F2C14E] block">
                              {inq.supportType} · {inq.email}
                            </span>
                            <p className="text-xs text-[#D6C7B8]">{inq.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className={`${CARD_CLASS} space-y-3`}>
                    <h3 className="text-sm font-bold text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
                      Partnership Proposals ({partnershipInquiries.length})
                    </h3>
                    {partnershipInquiries.length === 0 ? (
                      <p className="text-xs text-[#A89585]">No partnership proposals yet.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {partnershipInquiries.map((inq) => (
                          <div key={inq.id} className={`${INNER_CARD_CLASS} space-y-1.5`}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#F9F5F0]">
                                {inq.orgName}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={inq.status}
                                  onChange={(e) =>
                                    updatePartnershipInquiryStatus(
                                      inq.id,
                                      e.target.value as 'new' | 'in_review' | 'processed'
                                    )
                                  }
                                  className="text-[10px] border border-[#D9A62E]/30 rounded px-1.5 py-0.5 bg-[#120B08] text-[#F2C14E]"
                                >
                                  <option value="new">New</option>
                                  <option value="in_review">In Review</option>
                                  <option value="processed">Processed</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() =>
                                    requestDelete(inq.orgName || 'Partnership Proposal', () =>
                                      deletePartnershipInquiry(inq.id)
                                    )
                                  }
                                  className="p-1 text-[#A89585] hover:text-red-400"
                                  title="Delete partnership proposal"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <span className="text-[11px] text-[#F2C14E] block">
                              {inq.contactPerson} · {inq.proposedPartnership}
                            </span>
                            <p className="text-xs text-[#D6C7B8]">{inq.description}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL: ADD / EDIT SHOWCASE SLIDE */}
      {(isAddingSlide || editingSlide) && (
        <SlideModal
          slide={editingSlide}
          onClose={() => {
            setIsAddingSlide(false);
            setEditingSlide(null);
          }}
          onSave={(data) => {
            if (editingSlide) {
              updateShowcaseSlide(editingSlide.id, data);
            } else {
              addShowcaseSlide(data);
            }
            setIsAddingSlide(false);
            setEditingSlide(null);
          }}
        />
      )}

      {/* MODAL: ADD / EDIT PROGRAM */}
      {(isAddingProgram || editingProgram) && (
        <ProgramModal
          program={editingProgram}
          onClose={() => {
            setIsAddingProgram(false);
            setEditingProgram(null);
          }}
          onSave={(data) => {
            if (editingProgram) {
              updateProgram(editingProgram.id, data);
            } else {
              addProgram(data);
            }
            setIsAddingProgram(false);
            setEditingProgram(null);
          }}
        />
      )}

      {/* MODAL: ADD / EDIT CHILD PROFILE */}
      {(isAddingChild || editingChild) && (
        <ChildModal
          child={editingChild}
          onClose={() => {
            setIsAddingChild(false);
            setEditingChild(null);
          }}
          onSave={(data) => {
            if (editingChild) {
              updateChild(editingChild.id, data);
            } else {
              addChild(data);
            }
            setIsAddingChild(false);
            setEditingChild(null);
          }}
        />
      )}

      {/* MODAL: ADD / EDIT ANNOUNCEMENT */}
      {(isAddingAnnouncement || editingAnnouncement) && (
        <AnnouncementModal
          announcement={editingAnnouncement}
          onClose={() => {
            setIsAddingAnnouncement(false);
            setEditingAnnouncement(null);
          }}
          onSave={(data) => {
            if (editingAnnouncement) {
              updateAnnouncement(editingAnnouncement.id, data);
            } else {
              addAnnouncement(data);
            }
            setIsAddingAnnouncement(false);
            setEditingAnnouncement(null);
          }}
        />
      )}

      {/* MODAL: ADD / EDIT GALLERY ITEM */}
      {(isAddingGallery || editingGallery) && (
        <GalleryModal
          item={editingGallery}
          onClose={() => {
            setIsAddingGallery(false);
            setEditingGallery(null);
          }}
          onSave={(data) => {
            if (editingGallery) {
              updateGalleryItem(editingGallery.id, data);
            } else {
              addGalleryItem(data);
            }
            setIsAddingGallery(false);
            setEditingGallery(null);
          }}
        />
      )}

      {/* MODAL: ADD / EDIT LEADER */}
      {(isAddingLeader || editingLeader) && (
        <LeaderModal
          leader={editingLeader}
          onClose={() => {
            setIsAddingLeader(false);
            setEditingLeader(null);
          }}
          onSave={(data) => {
            if (editingLeader) {
              updateLeadership(editingLeader.id, data);
            } else {
              addLeadership(data);
            }
            setIsAddingLeader(false);
            setEditingLeader(null);
          }}
        />
      )}

      {/* MODAL: ADD / EDIT DONOR */}
      {(isAddingDonor || editingDonor) && (
        <DonorModal
          donor={editingDonor}
          onClose={() => {
            setIsAddingDonor(false);
            setEditingDonor(null);
          }}
          onSave={(data) => {
            if (editingDonor) {
              updateDonor(editingDonor.id, data);
            } else {
              addDonor(data);
            }
            setIsAddingDonor(false);
            setEditingDonor(null);
          }}
        />
      )}

      {/* MODAL: ADD / EDIT PARTNER */}
      {(isAddingPartner || editingPartner) && (
        <PartnerModal
          partner={editingPartner}
          onClose={() => {
            setIsAddingPartner(false);
            setEditingPartner(null);
          }}
          onSave={(data) => {
            if (editingPartner) {
              updatePartner(editingPartner.id, data);
            } else {
              addPartner(data);
            }
            setIsAddingPartner(false);
            setEditingPartner(null);
          }}
        />
      )}
      {/* MODAL: APPLICANT PHOTO LIGHTBOX */}
      {previewApplicantPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in"
          onClick={() => setPreviewApplicantPhoto(null)}
        >
          <div
            className="bg-[#1D120D] border-2 border-[#D9A62E] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#D9A62E]/25 bg-[#120B08]">
              <span className="text-xs font-bold text-[#F2C14E] truncate">
                Applicant Photo · {previewApplicantPhoto.name}
              </span>
              <button
                type="button"
                onClick={() => setPreviewApplicantPhoto(null)}
                className="p-1 rounded-lg text-[#D6C7B8] hover:text-[#F2C14E] hover:bg-[#281912]"
                aria-label="Close photo preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center bg-[#120B08]">
              <img
                src={previewApplicantPhoto.url}
                alt={previewApplicantPhoto.name}
                className="max-h-[70vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PERMANENT DELETE CONFIRMATION */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in"
          onClick={() => setPendingDelete(null)}
        >
          <div
            className="bg-[#1D120D] text-[#F9F5F0] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#D9A62E]/50 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-red-950/80 border border-red-500/45 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#F9F5F0]">
                  Confirm Permanent Deletion
                </h3>
                <p className="text-xs text-[#D6C7B8] leading-relaxed">
                  Are you sure you want to permanently delete this item?
                </p>
                {pendingDelete.label && (
                  <p className="text-xs font-semibold text-[#F2C14E] pt-1 break-words">
                    &quot;{pendingDelete.label}&quot;
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#D9A62E]/25">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-[#D6C7B8] hover:text-[#F9F5F0] border border-[#D9A62E]/30 rounded-lg hover:bg-[#281912] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  pendingDelete.onConfirm();
                  setPendingDelete(null);
                }}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-red-700 hover:bg-red-600 text-white rounded-lg shadow-md flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ================= MODAL COMPONENTS ================= //

const MODAL_WRAPPER =
  'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm';
const MODAL_CARD =
  'bg-[#1D120D] text-[#F9F5F0] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#D9A62E]/40 max-h-[90vh] overflow-y-auto space-y-4';

const SlideModal: React.FC<{
  slide: ShowcaseSlide | null;
  onClose: () => void;
  onSave: (data: Omit<ShowcaseSlide, 'id'>) => void;
}> = ({ slide, onClose, onSave }) => {
  const [category, setCategory] = useState(slide?.category || 'Traditional Rwandan Itorero');
  const [title, setTitle] = useState(slide?.title || '');
  const [subtitle, setSubtitle] = useState(slide?.subtitle || '');
  const [caption, setCaption] = useState(slide?.caption || '');
  const [ageRange, setAgeRange] = useState(slide?.ageRange || 'Ages 7–15');
  const [image, setImage] = useState(
    slide?.image || '/assets/aistudio/New_Recording_35_583fbbcd.jpeg'
  );

  return (
    <div className={MODAL_WRAPPER}>
      <div className={MODAL_CARD}>
        <h3 className="text-base font-bold text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
          {slide ? 'Edit Animated Showcase Slide' : 'Add New Showcase Slide'}
        </h3>
        <ImageUploadInput label="Slide Photograph" value={image} onChange={setImage} />
        <div>
          <label className={LABEL_CLASS}>Category Label</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Slide Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${INPUT_CLASS} font-bold`}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Slide Subtitle / Highlight</label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Welcoming Caption</label>
          <textarea
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Age Range</label>
          <input
            type="text"
            value={ageRange}
            onChange={(e) => setAgeRange(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[#D9A62E]/25">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-[#D6C7B8] hover:text-[#F9F5F0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave({ image, category, title, subtitle, caption, ageRange })}
            className={GOLD_BTN_CLASS}
          >
            Save Slide
          </button>
        </div>
      </div>
    </div>
  );
};

const ProgramModal: React.FC<{
  program: Program | null;
  onClose: () => void;
  onSave: (data: Omit<Program, 'id'>) => void;
}> = ({ program, onClose, onSave }) => {
  const [title, setTitle] = useState(program?.title || '');
  const [category, setCategory] = useState(program?.category || 'Dance');
  const [description, setDescription] = useState(program?.description || '');
  const [image, setImage] = useState(
    program?.image || '/assets/aistudio/New_Recording_14_17ffd186.jpeg'
  );
  const [activitiesStr, setActivitiesStr] = useState(program?.activities?.join('\n') || '');
  const [achievementsStr, setAchievementsStr] = useState(program?.achievements?.join('\n') || '');

  return (
    <div className={MODAL_WRAPPER}>
      <div className={MODAL_CARD}>
        <h3 className="text-base font-bold text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
          {program ? 'Edit Talent Program' : 'Create New Program'}
        </h3>
        <div>
          <label className={LABEL_CLASS}>Program Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${INPUT_CLASS} font-bold`}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Category</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <ImageUploadInput label="Program Cover Image" value={image} onChange={setImage} />
        <div>
          <label className={LABEL_CLASS}>Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Weekly Activities (one per line)</label>
          <textarea
            rows={3}
            value={activitiesStr}
            onChange={(e) => setActivitiesStr(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Key Achievements (one per line)</label>
          <textarea
            rows={2}
            value={achievementsStr}
            onChange={(e) => setAchievementsStr(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[#D9A62E]/25">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-[#D6C7B8] hover:text-[#F9F5F0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onSave({
                title,
                category,
                description,
                image,
                activities: activitiesStr.split('\n').filter(Boolean),
                achievements: achievementsStr.split('\n').filter(Boolean),
                featured: true,
              })
            }
            className={GOLD_BTN_CLASS}
          >
            Save Program
          </button>
        </div>
      </div>
    </div>
  );
};

const ChildModal: React.FC<{
  child: ChildProfile | null;
  onClose: () => void;
  onSave: (data: Omit<ChildProfile, 'id'>) => void;
}> = ({ child, onClose, onSave }) => {
  const [publicName, setPublicName] = useState(child?.publicName || '');
  const [age, setAge] = useState(child?.age || 10);
  const [talentCategory, setTalentCategory] = useState<ChildProfile['talentCategory']>(
    child?.talentCategory || 'Dance'
  );
  const [description, setDescription] = useState(child?.description || '');
  const [photo, setPhoto] = useState(
    child?.photo || '/assets/aistudio/New_Recording_2_2317054a.jpeg'
  );
  const [consentVerified, setConsentVerified] = useState(child?.consentVerified ?? true);

  return (
    <div className={MODAL_WRAPPER}>
      <div className={MODAL_CARD}>
        <h3 className="text-base font-bold text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
          {child ? 'Edit Child Talent Profile' : 'Add Child Profile'}
        </h3>
        <div>
          <label className={LABEL_CLASS}>Public Name (First Name + Initial)</label>
          <input
            type="text"
            value={publicName}
            onChange={(e) => setPublicName(e.target.value)}
            placeholder="e.g. Jean-Luc M."
            className={INPUT_CLASS}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Age (5–17)</label>
            <input
              type="number"
              min={5}
              max={17}
              value={age}
              onChange={(e) => setAge(parseInt(e.target.value, 10))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Category</label>
            <select
              value={talentCategory}
              onChange={(e) => setTalentCategory(e.target.value as ChildProfile['talentCategory'])}
              className={INPUT_CLASS}
            >
              <option value="Dance">Dance</option>
              <option value="Traditional Dance">Traditional Dance</option>
              <option value="Film & Acting">Film &amp; Acting</option>
              <option value="Singing & Music">Singing &amp; Music</option>
              <option value="Fashion & Modeling">Fashion &amp; Modeling</option>
              <option value="Talent Development">Talent Development</option>
            </select>
          </div>
        </div>
        <ImageUploadInput label="Child Photo" value={photo} onChange={setPhoto} shape="square" />
        <div>
          <label className={LABEL_CLASS}>Description &amp; Achievements</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="consentCheck"
            checked={consentVerified}
            onChange={(e) => setConsentVerified(e.target.checked)}
            className="w-4 h-4 accent-[#D9A62E]"
          />
          <label htmlFor="consentCheck" className="text-xs font-medium text-[#D6C7B8]">
            Written Parental / Guardian Publication Consent on File
          </label>
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[#D9A62E]/25">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-[#D6C7B8] hover:text-[#F9F5F0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onSave({
                publicName,
                age,
                talentCategory,
                description,
                photo,
                consentVerified,
                activities: ['Regular rehearsal attendance'],
                achievements: ['Showcase participant'],
                joinYear: 2025,
              })
            }
            className={GOLD_BTN_CLASS}
          >
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
};

const ANNOUNCEMENT_CATEGORIES: Announcement['category'][] = [
  'Academic Support & Encouragement',
  'Foundation Announcements',
  'Upcoming Events',
  'Activities',
  'Parent Announcements',
  'Member Announcements',
  'Casting Announcements',
  'Recruitment',
  'Meetings',
  'Projects',
  'Completed Activities',
];

const AnnouncementModal: React.FC<{
  announcement: Announcement | null;
  onClose: () => void;
  onSave: (data: Omit<Announcement, 'id'>) => void;
}> = ({ announcement, onClose, onSave }) => {
  const [title, setTitle] = useState(announcement?.title || '');
  const [badge, setBadge] = useState(announcement?.badge || '');
  const [category, setCategory] = useState<Announcement['category']>(
    announcement?.category || 'Foundation Announcements'
  );
  const [description, setDescription] = useState(announcement?.description || '');
  const [kinyarwandaMessage, setKinyarwandaMessage] = useState(
    announcement?.kinyarwandaMessage || ''
  );
  const [image, setImage] = useState(
    announcement?.image || '/assets/aistudio/New_Recording_68_2dab5d6c.jpeg'
  );
  const [publicationDate, setPublicationDate] = useState(
    announcement?.publicationDate || new Date().toISOString().slice(0, 10)
  );
  const [eventDate, setEventDate] = useState(announcement?.eventDate || '');
  const [expiresAt, setExpiresAt] = useState(announcement?.expiresAt || '');
  const [published, setPublished] = useState<boolean>(announcement ? announcement.published : true);
  const [featuredBanner, setFeaturedBanner] = useState<boolean>(
    Boolean(announcement?.featuredBanner)
  );

  return (
    <div className={MODAL_WRAPPER}>
      <div className={MODAL_CARD}>
        <h3 className="text-base font-bold text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
          {announcement ? 'Edit Announcement' : 'Post Announcement'}
        </h3>
        <div>
          <label className={LABEL_CLASS}>Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${INPUT_CLASS} font-bold`}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Badge Label (Optional)</label>
          <input
            type="text"
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            placeholder="e.g. Congratulations & Happy New Year 2027"
            className={INPUT_CLASS}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Announcement['category'])}
              className={INPUT_CLASS}
            >
              {ANNOUNCEMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Publication Date</label>
            <input
              type="date"
              value={publicationDate}
              onChange={(e) => setPublicationDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Event Date (Optional)</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Auto-Expire Timestamp (Optional ISO / CAT)</label>
            <input
              type="text"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              placeholder="e.g. 2026-12-27T00:00:00+02:00"
              className={`${INPUT_CLASS} font-mono text-xs`}
            />
          </div>
        </div>
        <ImageUploadInput label="Announcement Poster / Image" value={image} onChange={setImage} />
        <div>
          <label className={LABEL_CLASS}>English Message &amp; Details</label>
          <textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Kinyarwanda Message (Optional)</label>
          <textarea
            rows={3}
            value={kinyarwandaMessage}
            onChange={(e) => setKinyarwandaMessage(e.target.value)}
            placeholder="Optional bilingual Kinyarwanda message displayed inside the celebratory card..."
            className={INPUT_CLASS}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-[#120B08] border border-[#D9A62E]/25">
          <label className="flex items-center gap-2.5 text-xs font-semibold text-[#F9F5F0] cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="w-4 h-4 accent-[#D9A62E]"
            />
            <span>Published (Visible on Website)</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs font-semibold text-[#F9F5F0] cursor-pointer">
            <input
              type="checkbox"
              checked={featuredBanner}
              onChange={(e) => setFeaturedBanner(e.target.checked)}
              className="w-4 h-4 accent-emerald-500"
            />
            <span>Feature as Homepage &amp; News Banner</span>
          </label>
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[#D9A62E]/25">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-[#D6C7B8] hover:text-[#F9F5F0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onSave({
                title,
                badge: badge.trim() || undefined,
                category,
                description,
                kinyarwandaMessage: kinyarwandaMessage.trim() || undefined,
                image,
                publicationDate,
                eventDate: eventDate.trim() || undefined,
                expiresAt: expiresAt.trim() || undefined,
                published,
                featuredBanner,
              })
            }
            className={GOLD_BTN_CLASS}
          >
            {announcement ? 'Save Announcement' : 'Publish Announcement'}
          </button>
        </div>
      </div>
    </div>
  );
};

const GalleryModal: React.FC<{
  item: GalleryItem | null;
  onClose: () => void;
  onSave: (data: Omit<GalleryItem, 'id'>) => void;
}> = ({ item, onClose, onSave }) => {
  const [title, setTitle] = useState(item?.title || '');
  const [category, setCategory] = useState<GalleryItem['category']>(item?.category || 'Dance');
  const [caption, setCaption] = useState(item?.caption || '');
  const [url, setUrl] = useState(
    item?.url || '/assets/aistudio/New_Recording_31_1a5b87d9.jpeg'
  );

  return (
    <div className={MODAL_WRAPPER}>
      <div className={MODAL_CARD}>
        <h3 className="text-base font-bold text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
          {item ? 'Edit Media Item' : 'Upload Gallery Media'}
        </h3>
        <div>
          <label className={LABEL_CLASS}>Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${INPUT_CLASS} font-bold`}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as GalleryItem['category'])}
            className={INPUT_CLASS}
          >
            <option value="Dance">Dance</option>
            <option value="Traditional Dance">Traditional Dance</option>
            <option value="Film & Acting">Film &amp; Acting</option>
            <option value="Fashion">Fashion</option>
            <option value="Events">Events</option>
            <option value="Training">Training</option>
            <option value="Community Projects">Community Projects</option>
          </select>
        </div>
        <ImageUploadInput label="Media Image" value={url} onChange={setUrl} />
        <div>
          <label className={LABEL_CLASS}>Caption</label>
          <textarea
            rows={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[#D9A62E]/25">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-[#D6C7B8] hover:text-[#F9F5F0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onSave({
                title,
                category,
                caption,
                url,
                mediaType: 'image',
                consentVerified: true,
              })
            }
            className={GOLD_BTN_CLASS}
          >
            Save Media
          </button>
        </div>
      </div>
    </div>
  );
};

const LeaderModal: React.FC<{
  leader: LeadershipMember | null;
  onClose: () => void;
  onSave: (data: Omit<LeadershipMember, 'id'>) => void;
}> = ({ leader, onClose, onSave }) => {
  const [name, setName] = useState(leader?.name || '');
  const [role, setRole] = useState(leader?.role || '');
  const [bio, setBio] = useState(leader?.bio || '');
  const [email, setEmail] = useState(leader?.email || '');
  const [photo, setPhoto] = useState(
    leader?.photo || '/assets/aistudio/New_Recording_78_59ee1a8e.jpeg'
  );

  return (
    <div className={MODAL_WRAPPER}>
      <div className={MODAL_CARD}>
        <h3 className="text-base font-bold text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
          {leader ? 'Edit Staff / Team Member' : 'Add Staff / Team Member'}
        </h3>
        <div>
          <label className={LABEL_CLASS}>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${INPUT_CLASS} font-bold`}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Role / Job Title</label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <ImageUploadInput
          label="Circular Portrait Photo"
          value={photo}
          onChange={setPhoto}
          shape="circle"
        />
        <div>
          <label className={LABEL_CLASS}>Brief Responsibility Description</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className={`${INPUT_CLASS} leading-relaxed`}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Email (Optional)</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[#D9A62E]/25">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-[#D6C7B8] hover:text-[#F9F5F0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave({ name, role, bio, email, photo })}
            className={GOLD_BTN_CLASS}
          >
            Save Staff Member
          </button>
        </div>
      </div>
    </div>
  );
};

const DonorModal: React.FC<{
  donor: Donor | null;
  onClose: () => void;
  onSave: (data: Omit<Donor, 'id'>) => void;
}> = ({ donor, onClose, onSave }) => {
  const [name, setName] = useState(donor?.name || '');
  const [photo, setPhoto] = useState(donor?.photo || donor?.logo || '');
  const [role, setRole] = useState(donor?.role || donor?.tier || 'Official Sponsor');
  const [contribution, setContribution] = useState(
    donor?.contribution || donor?.description || ''
  );
  const [description, setDescription] = useState(donor?.description || '');
  const [contributionDate, setContributionDate] = useState(
    donor?.contributionDate || new Date().getFullYear().toString()
  );
  const [projectsStr, setProjectsStr] = useState(
    donor?.supportedProjects?.join(', ') || 'Youth Talent Support'
  );
  const [websiteUrl, setWebsiteUrl] = useState(donor?.websiteUrl || '');
  const [featuredHomepage, setFeaturedHomepage] = useState(donor?.featuredHomepage ?? true);

  return (
    <div className={MODAL_WRAPPER}>
      <div className={MODAL_CARD}>
        <h3 className="text-base font-bold text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
          {donor ? 'Edit Donor / Sponsor' : 'Add Donor / Sponsor'}
        </h3>

        <ImageUploadInput
          label="Upload Donor / Sponsor Portrait or Logo"
          value={photo}
          onChange={setPhoto}
          shape="circle"
        />

        <div>
          <label className={LABEL_CLASS}>Full Name / Organization Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Jean-Marie V. / Kigali Hope Foundation"
            className={`${INPUT_CLASS} font-bold`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Role / Tier</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="Official Sponsor">Official Sponsor</option>
              <option value="Education Donor">Education Donor</option>
              <option value="Individual Donor">Individual Donor</option>
              <option value="Community Partner">Community Partner</option>
              <option value="Patron">Patron</option>
              <option value="Champion">Champion</option>
              <option value="Supporter">Supporter</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Year / Date of Contribution</label>
            <input
              type="text"
              value={contributionDate}
              onChange={(e) => setContributionDate(e.target.value)}
              placeholder="e.g. 2026 or March 2026"
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>
            What They Helped RKF With (Detailed Contribution) *
          </label>
          <textarea
            rows={3}
            value={contribution}
            onChange={(e) => setContribution(e.target.value)}
            placeholder="e.g. Donated traditional dance costumes, sound speakers, and sponsored annual school fees for 10 children."
            className={`${INPUT_CLASS} leading-relaxed`}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>Brief Bio / Organization Overview (Optional)</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short background about the donor or organization..."
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Supported Focus Areas (comma separated)</label>
            <input
              type="text"
              value={projectsStr}
              onChange={(e) => setProjectsStr(e.target.value)}
              placeholder="e.g. Costumes, School Fees"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Website / Social Link (Optional)</label>
            <input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://..."
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#D6C7B8] cursor-pointer">
          <input
            type="checkbox"
            checked={featuredHomepage}
            onChange={(e) => setFeaturedHomepage(e.target.checked)}
            className="w-4 h-4 accent-[#D9A62E]"
          />
          <span>Feature on Home Page &quot;Our Partners &amp; Donors&quot; preview</span>
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-[#D9A62E]/25">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-[#D6C7B8] hover:text-[#F9F5F0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (!name.trim()) return;
              onSave({
                name: name.trim(),
                photo: photo || undefined,
                logo: photo || undefined,
                role,
                tier: role,
                contribution: contribution.trim(),
                description: description.trim() || contribution.trim(),
                contributionDate: contributionDate.trim() || undefined,
                supportedProjects: projectsStr
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                websiteUrl: websiteUrl.trim() || undefined,
                featuredHomepage,
              });
            }}
            className={GOLD_BTN_CLASS}
          >
            Save Donor
          </button>
        </div>
      </div>
    </div>
  );
};

const PartnerModal: React.FC<{
  partner: Partner | null;
  onClose: () => void;
  onSave: (data: Omit<Partner, 'id'>) => void;
}> = ({ partner, onClose, onSave }) => {
  const [organizationName, setOrganizationName] = useState(partner?.organizationName || '');
  const [photo, setPhoto] = useState(partner?.photo || partner?.logo || '');
  const [role, setRole] = useState(partner?.role || 'Community Partner');
  const [contribution, setContribution] = useState(
    partner?.contribution || partner?.description || ''
  );
  const [description, setDescription] = useState(partner?.description || '');
  const [contributionDate, setContributionDate] = useState(
    partner?.contributionDate || new Date().getFullYear().toString()
  );
  const [websiteUrl, setWebsiteUrl] = useState(partner?.websiteUrl || '');
  const [activitiesStr, setActivitiesStr] = useState(
    partner?.supportedActivities?.join(', ') || 'Community Outreach'
  );
  const [featuredHomepage, setFeaturedHomepage] = useState(partner?.featuredHomepage ?? true);

  return (
    <div className={MODAL_WRAPPER}>
      <div className={MODAL_CARD}>
        <h3 className="text-base font-bold text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
          {partner ? 'Edit Partner' : 'Add Strategic / Community Partner'}
        </h3>

        <ImageUploadInput
          label="Upload Partner Portrait or Organization Logo"
          value={photo}
          onChange={setPhoto}
          shape="circle"
        />

        <div>
          <label className={LABEL_CLASS}>Partner Name / Organization Name *</label>
          <input
            type="text"
            required
            value={organizationName}
            onChange={(e) => setOrganizationName(e.target.value)}
            placeholder="e.g. Rusizi Youth Cultural Center"
            className={`${INPUT_CLASS} font-bold`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Role / Tier</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="Community Partner">Community Partner</option>
              <option value="Official Sponsor">Official Sponsor</option>
              <option value="Education Donor">Education Donor</option>
              <option value="Institutional Partner">Institutional Partner</option>
              <option value="Individual Donor">Individual Donor</option>
              <option value="Media & Creative Partner">Media &amp; Creative Partner</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Year / Date of Contribution</label>
            <input
              type="text"
              value={contributionDate}
              onChange={(e) => setContributionDate(e.target.value)}
              placeholder="e.g. 2025–2026"
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>
            What They Helped RKF With (Detailed Contribution) *
          </label>
          <textarea
            rows={3}
            value={contribution}
            onChange={(e) => setContribution(e.target.value)}
            placeholder="e.g. Provided safe rehearsal grounds, artist mentorship workshops, and stage event support..."
            className={`${INPUT_CLASS} leading-relaxed`}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>Partnership Overview (Optional)</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of the partner organization..."
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Supported Activities (comma separated)</label>
            <input
              type="text"
              value={activitiesStr}
              onChange={(e) => setActivitiesStr(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Partner Website URL (Optional)</label>
            <input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://..."
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#D6C7B8] cursor-pointer">
          <input
            type="checkbox"
            checked={featuredHomepage}
            onChange={(e) => setFeaturedHomepage(e.target.checked)}
            className="w-4 h-4 accent-[#D9A62E]"
          />
          <span>Feature on Home Page &quot;Our Partners &amp; Donors&quot; preview</span>
        </label>

        <div className="flex justify-end gap-2 pt-2 border-t border-[#D9A62E]/25">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-[#D6C7B8] hover:text-[#F9F5F0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (!organizationName.trim()) return;
              onSave({
                organizationName: organizationName.trim(),
                photo: photo || undefined,
                logo: photo || undefined,
                role,
                contribution: contribution.trim(),
                description: description.trim() || contribution.trim(),
                contributionDate: contributionDate.trim() || undefined,
                websiteUrl: websiteUrl.trim() || undefined,
                supportedActivities: activitiesStr
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                featuredHomepage,
              });
            }}
            className={GOLD_BTN_CLASS}
          >
            Save Partner
          </button>
        </div>
      </div>
    </div>
  );
};
