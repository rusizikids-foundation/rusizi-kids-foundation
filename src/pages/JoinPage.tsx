import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import {
  Users,
  UserCheck,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Lock,
  ExternalLink,
  Sparkles,
  ArrowRight,
  X,
  HeartHandshake,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/SocialIcons';
import { ApplicantPhotoUpload } from '../components/ApplicantPhotoUpload';
import { insertPendingRegistration } from '../lib/supabase';

type RegistrationOption = 'guardian' | 'self_unaccompanied' | 'adult';

const KINYARWANDA_CONFIRMATION =
  'Murakoze! Ubusabe bwanyu bwoherejwe mu buyobozi bwa Rusizi Kids Foundation (RKF). Nimwemererwa muzahita mubona ubutumwa bwa SMS.';
const ENGLISH_CONFIRMATION =
  'Thank you! Your registration has been sent to RKF Leadership. You will receive an SMS once approved.';
const REQUIRED_FIELDS_ERROR =
  'Nyamuneka uzuza imyirondoro yose isabwa mbere yo kohereza. / Please fill in all required fields before submitting.';
const PHOTO_OPTIONAL_HELPER =
  'Optional — RKF media team will take your official photo at the foundation.';

const BASE_INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-lg border bg-[#120B08] text-sm text-[#F9F5F0] placeholder:text-[#A89585] focus:outline-none focus:ring-2 transition-colors';
const VALID_INPUT_BORDER = 'border-[#D9A62E]/30 focus:ring-[#D9A62E]';
const ERROR_INPUT_BORDER = 'border-red-500 ring-1 ring-red-500/40 bg-red-950/20 focus:ring-red-400';

const isValidRwandaNid = (value: string) => /^\d{16}$/.test(value.replace(/\s+/g, ''));
const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

interface ConfirmationState {
  option: RegistrationOption;
  age: number;
  name: string;
}

export const JoinPage: React.FC = () => {
  const { settings, submitChildRegistration, submitAdultMembership, setActivePage } = useData();
  const [activeOption, setActiveOption] = useState<RegistrationOption>('guardian');

  // Child / Youth Registration State (used for both Option A & Option B)
  const [childForm, setChildForm] = useState({
    childName: '',
    gender: 'Female',
    age: 10,
    address: '',
    schoolStatus: 'In School',
    school: '',
    classLevel: '',
    caregiverRelation: 'Parent (Mother or Father)',
    guardianName: '',
    fatherName: '',
    motherName: '',
    caregiverIdNumber: '',
    caregiverPhone: '',
    photo: '',
    activitiesInterest: [] as string[],
    parentConsent: false,
  });
  const [submittedChildOption, setSubmittedChildOption] = useState<'guardian' | 'self_unaccompanied' | null>(null);
  const [childError, setChildError] = useState<string | null>(null);
  const [childAttempted, setChildAttempted] = useState(false);
  const [isSubmittingChild, setIsSubmittingChild] = useState(false);

  // Youth / Adult (18+) Membership State (Option C)
  const [adultForm, setAdultForm] = useState({
    applicantName: '',
    gender: 'Female',
    age: 25,
    province: 'Western Province',
    district: 'Rusizi',
    address: '',
    idNumber: '',
    email: '',
    phone: '',
    photo: '',
    membershipCategory: 'Volunteer Mentor' as
      | 'Volunteer Mentor'
      | 'Community Supporter'
      | 'Artistic Coach'
      | 'National Advocate',
    motivation: '',
  });
  const [adultSubmitted, setAdultSubmitted] = useState(false);
  const [adultError, setAdultError] = useState<string | null>(null);
  const [adultAttempted, setAdultAttempted] = useState(false);
  const [isSubmittingAdult, setIsSubmittingAdult] = useState(false);

  // Shared Post-Submission Confirmation Modal
  const [confirmationModal, setConfirmationModal] = useState<ConfirmationState | null>(null);

  const availableActivities = [
    'Modern & Urban Dance',
    'Traditional Rwandan Dance (Itorero)',
    'Film & Screen Acting',
    'Fashion & Modeling',
    'Singing & Vocal Music',
    'Talent Incubation & Coaching',
    'Homework & Reading Club',
    'Community Umuganda Cleanups',
  ];

  // Two Dedicated Official WhatsApp Groups
  const parentsWhatsAppUrl =
    settings.registrationWhatsAppUrl?.trim() ||
    'https://chat.whatsapp.com/FMzmMgtxMQmGj6ziAeVhMg';
  const generalWhatsAppUrl =
    settings.socialLinks?.whatsAppGroup?.trim() ||
    'https://chat.whatsapp.com/FysXKjXF5GG3eW5kSPy044';

  const getWhatsAppConfig = (option: RegistrationOption) => {
    if (option === 'guardian') {
      return {
        badge: 'Official Enrollment Confirmation · Ages 5–17',
        title: settings.registrationWhatsAppTitle || 'Registration Submitted Successfully!',
        subtitle:
          settings.registrationWhatsAppSubtitle ||
          'Thank you for registering your child with Rusizi Kids Foundation.',
        message:
          settings.registrationWhatsAppMessage ||
          'Stay connected with rehearsal schedules, updates, and announcements by joining our official Parents & Guardians WhatsApp Group.',
        buttonText:
          settings.registrationWhatsAppButtonText || 'Join Parents & Guardians WhatsApp Group',
        url: parentsWhatsAppUrl,
        sectionTitle: 'Next Step · Parents & Guardians WhatsApp Group',
        helperNote:
          'Our Safeguarding Liaison has logged your child’s application and will also confirm rehearsal schedules via phone.',
      };
    }

    if (option === 'self_unaccompanied') {
      return {
        badge: 'Welfare & Youth Enrollment · Ages 12–17',
        title: 'You Are Warmly Welcome at RKF!',
        subtitle:
          'Your self-registration has been received and flagged for compassionate Welfare Follow-up.',
        message:
          'Connect directly with RKF coordinators, mentors, and fellow youth by joining our official RKF General & Youth Community WhatsApp Group.',
        buttonText:
          settings.adultWhatsAppButtonText ||
          'Join RKF General & Youth Community WhatsApp Group',
        url: generalWhatsAppUrl,
        sectionTitle: 'Next Step · General & Youth Community WhatsApp Group',
        helperNote:
          'Our Welfare & Safeguarding Team has marked your application for priority support and will contact you on the phone number provided.',
      };
    }

    return {
      badge: 'Official Membership Confirmation · Youth & Adult (18+)',
      title: settings.adultWhatsAppTitle || 'Welcome to Rusizi Kids Foundation!',
      subtitle:
        settings.adultWhatsAppSubtitle ||
        'Your application has been received by our Rusizi Kids Foundation team.',
      message:
        settings.adultWhatsAppMessage ||
        'Connect with RKF coordinators, mentors, and fellow community members by joining our official General & Youth Community WhatsApp Group.',
      buttonText:
        settings.adultWhatsAppButtonText ||
        'Join RKF General & Youth Community WhatsApp Group',
      url: generalWhatsAppUrl,
      sectionTitle: 'Next Step · General & Youth Community WhatsApp Group',
      helperNote:
        'An RKF coordinator will review your membership profile and connect with you via email, phone, and WhatsApp.',
    };
  };

  const handleSelectOption = (option: RegistrationOption) => {
    setActiveOption(option);
    setChildError(null);
    setChildAttempted(false);
    setAdultError(null);
    setAdultAttempted(false);
    if (option === 'self_unaccompanied') {
      setChildForm((prev) => ({
        ...prev,
        age: prev.age < 12 || prev.age > 17 ? 14 : prev.age,
        caregiverRelation: 'Self-Registered (No Parent/Guardian Available)',
      }));
    } else if (option === 'guardian') {
      setChildForm((prev) => ({
        ...prev,
        age: prev.age < 5 || prev.age > 17 ? 10 : prev.age,
        caregiverRelation:
          prev.caregiverRelation === 'Self-Registered (No Parent/Guardian Available)'
            ? 'Parent (Mother or Father)'
            : prev.caregiverRelation,
      }));
    }
  };

  const toggleActivity = (activity: string) => {
    setChildForm((prev) => {
      const exists = prev.activitiesInterest.includes(activity);
      return {
        ...prev,
        activitiesInterest: exists
          ? prev.activitiesInterest.filter((a) => a !== activity)
          : [...prev.activitiesInterest, activity],
      };
    });
  };

  const isSelfReg = activeOption === 'self_unaccompanied';

  // Live mandatory validation maps (photo is strictly the ONLY optional field)
  const childFieldErrors = {
    childName: !childForm.childName.trim(),
    gender: !childForm.gender.trim(),
    age:
      !Number.isFinite(childForm.age) ||
      (isSelfReg
        ? childForm.age < 12 || childForm.age > 17
        : childForm.age < 5 || childForm.age > 17),
    address: !childForm.address.trim(),
    schoolStatus: !childForm.schoolStatus.trim(),
    school: !childForm.school.trim(),
    classLevel: !childForm.classLevel.trim(),
    guardianName: !childForm.guardianName.trim(),
    caregiverPhone: !childForm.caregiverPhone.trim(),
    caregiverRelation: !childForm.caregiverRelation.trim(),
    caregiverIdNumber: isSelfReg
      ? !childForm.caregiverIdNumber.trim()
      : !isValidRwandaNid(childForm.caregiverIdNumber),
    fatherName: !childForm.fatherName.trim(),
    motherName: !childForm.motherName.trim(),
    activitiesInterest: childForm.activitiesInterest.length === 0,
    parentConsent: !childForm.parentConsent,
  };

  const isChildFormValid = !Object.values(childFieldErrors).some(Boolean);

  const adultFieldErrors = {
    applicantName: !adultForm.applicantName.trim(),
    gender: !adultForm.gender.trim(),
    age: !Number.isFinite(adultForm.age) || adultForm.age < 18 || adultForm.age > 99,
    province: !adultForm.province.trim(),
    district: !adultForm.district.trim(),
    address: !adultForm.address.trim(),
    idNumber: !adultForm.idNumber.trim(),
    email: !adultForm.email.trim() || !isValidEmail(adultForm.email),
    phone: !adultForm.phone.trim(),
    membershipCategory: !adultForm.membershipCategory.trim(),
    motivation: !adultForm.motivation.trim(),
  };

  const isAdultFormValid = !Object.values(adultFieldErrors).some(Boolean);

  const getChildInputClass = (field: keyof typeof childFieldErrors, extra = '') =>
    `${BASE_INPUT_CLASS} ${childAttempted && childFieldErrors[field] ? ERROR_INPUT_BORDER : VALID_INPUT_BORDER} ${extra}`.trim();

  const getAdultInputClass = (field: keyof typeof adultFieldErrors, extra = '') =>
    `${BASE_INPUT_CLASS} ${adultAttempted && adultFieldErrors[field] ? ERROR_INPUT_BORDER : VALID_INPUT_BORDER} ${extra}`.trim();

  const handleChildSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChildAttempted(true);
    setChildError(null);
    const isSelfUnaccompanied = activeOption === 'self_unaccompanied';

    if (childForm.age >= 18) {
      setChildError(
        `${REQUIRED_FIELDS_ERROR} Applicants aged 18 or older should use Option (c) "Youth / Adult (18+ / General Community Member)" above.`
      );
      window.scrollTo({ top: 320, behavior: 'smooth' });
      return;
    }

    if (isSelfUnaccompanied && (childForm.age < 12 || childForm.age > 17)) {
      setChildError(
        `${REQUIRED_FIELDS_ERROR} Self-registration is available for youth aged 12–17. Children aged 5–11 should be registered by a parent or caregiver using Option (a).`
      );
      window.scrollTo({ top: 320, behavior: 'smooth' });
      return;
    }

    if (!isSelfUnaccompanied && (childForm.age < 5 || childForm.age > 17)) {
      setChildError(`${REQUIRED_FIELDS_ERROR} Child age must be between 5 and 17 years old.`);
      window.scrollTo({ top: 320, behavior: 'smooth' });
      return;
    }

    if (!isSelfUnaccompanied && childForm.caregiverIdNumber.trim() && !isValidRwandaNid(childForm.caregiverIdNumber)) {
      setChildError(
        `${REQUIRED_FIELDS_ERROR} Caregiver National ID Number must be exactly 16 digits.`
      );
      window.scrollTo({ top: 320, behavior: 'smooth' });
      return;
    }

    if (!isChildFormValid) {
      setChildError(REQUIRED_FIELDS_ERROR);
      window.scrollTo({ top: 320, behavior: 'smooth' });
      return;
    }

    setIsSubmittingChild(true);
    try {
      const submittedAge = childForm.age;
      const submittedName = childForm.childName.trim();
      const submittedOpt: 'guardian' | 'self_unaccompanied' = isSelfUnaccompanied
        ? 'self_unaccompanied'
        : 'guardian';

      const formattedSchoolStatus = childForm.school.trim()
        ? `${childForm.schoolStatus} — ${childForm.school.trim()}${
            childForm.classLevel.trim() ? ` (${childForm.classLevel.trim()})` : ''
          }`
        : childForm.schoolStatus;

      const resolvedParentName =
        childForm.guardianName.trim() ||
        childForm.motherName.trim() ||
        childForm.fatherName.trim() ||
        (isSelfUnaccompanied ? 'Self-Registered (No Parent/Guardian Available)' : 'Parent / Guardian');

      await insertPendingRegistration({
        registration_type: isSelfUnaccompanied ? 'Option B' : 'Option A',
        child_name: submittedName,
        gender: childForm.gender,
        age: submittedAge,
        parent_name: resolvedParentName,
        parent_phone: childForm.caregiverPhone.trim(),
        address: childForm.address.trim(),
        school_status: formattedSchoolStatus,
        activities: childForm.activitiesInterest,
        status: 'Pending',
      });

      submitChildRegistration({
        ...childForm,
        childName: submittedName,
        address: childForm.address.trim(),
        schoolStatus: childForm.schoolStatus,
        school: childForm.school.trim() || 'Not specified / Community Learning',
        classLevel: childForm.classLevel.trim() || 'N/A',
        registrationType: submittedOpt,
        needsWelfareFollowUp: isSelfUnaccompanied,
        caregiverRelation: isSelfUnaccompanied
          ? childForm.caregiverRelation || 'Self-Registered (No Parent/Guardian Available)'
          : childForm.caregiverRelation || 'Parent / Guardian / Caregiver',
      });

      setSubmittedChildOption(submittedOpt);
      setAdultSubmitted(false);
      setConfirmationModal({
        option: submittedOpt,
        age: submittedAge,
        name: submittedName,
      });
      setChildAttempted(false);
      setChildForm({
        childName: '',
        gender: 'Female',
        age: isSelfUnaccompanied ? 14 : 10,
        address: '',
        schoolStatus: 'In School',
        school: '',
        classLevel: '',
        caregiverRelation: isSelfUnaccompanied
          ? 'Self-Registered (No Parent/Guardian Available)'
          : 'Parent (Mother or Father)',
        guardianName: '',
        fatherName: '',
        motherName: '',
        caregiverIdNumber: '',
        caregiverPhone: '',
        photo: '',
        activitiesInterest: [],
        parentConsent: false,
      });
      window.scrollTo({ top: 180, behavior: 'smooth' });
    } catch (err) {
      setChildError(
        err instanceof Error
          ? `Could not submit registration: ${err.message}`
          : 'Could not submit registration. Please check your internet connection and try again.'
      );
    } finally {
      setIsSubmittingChild(false);
    }
  };

  const handleAdultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdultAttempted(true);
    setAdultError(null);

    if (adultForm.age < 18) {
      setAdultError(
        `${REQUIRED_FIELDS_ERROR} Applicants aged 17 or under should use Option (a) or Option (b).`
      );
      window.scrollTo({ top: 320, behavior: 'smooth' });
      return;
    }

    if (adultForm.email.trim() && !isValidEmail(adultForm.email)) {
      setAdultError(`${REQUIRED_FIELDS_ERROR} Please enter a valid email address.`);
      window.scrollTo({ top: 320, behavior: 'smooth' });
      return;
    }

    if (!isAdultFormValid) {
      setAdultError(REQUIRED_FIELDS_ERROR);
      window.scrollTo({ top: 320, behavior: 'smooth' });
      return;
    }

    setIsSubmittingAdult(true);
    try {
      const submittedAge = adultForm.age;
      const submittedName = adultForm.applicantName.trim();
      const fullAddress = [
        adultForm.address.trim(),
        adultForm.district.trim(),
        adultForm.province.trim(),
      ]
        .filter(Boolean)
        .join(', ');

      await insertPendingRegistration({
        registration_type: 'Option C',
        child_name: submittedName,
        gender: adultForm.gender,
        age: submittedAge,
        parent_name: 'Self (Youth / Adult 18+)',
        parent_phone: adultForm.phone.trim(),
        address: fullAddress,
        school_status: `Adult (18+) — ${adultForm.membershipCategory}`,
        activities: [adultForm.membershipCategory],
        status: 'Pending',
      });

      submitAdultMembership({
        ...adultForm,
        applicantName: submittedName,
        address: fullAddress,
      });

      setAdultSubmitted(true);
      setSubmittedChildOption(null);
      setConfirmationModal({
        option: 'adult',
        age: submittedAge,
        name: submittedName,
      });
      setAdultAttempted(false);
      setAdultForm({
        applicantName: '',
        gender: 'Female',
        age: 25,
        province: 'Western Province',
        district: 'Rusizi',
        address: '',
        idNumber: '',
        email: '',
        phone: '',
        photo: '',
        membershipCategory: 'Volunteer Mentor',
        motivation: '',
      });
      window.scrollTo({ top: 180, behavior: 'smooth' });
    } catch (err) {
      setAdultError(
        err instanceof Error
          ? `Could not submit membership application: ${err.message}`
          : 'Could not submit membership application. Please check your internet connection and try again.'
      );
    } finally {
      setIsSubmittingAdult(false);
    }
  };

  const childConfirm = getWhatsAppConfig(submittedChildOption || activeOption);
  const adultConfirm = getWhatsAppConfig('adult');
  const activeModalConfig = confirmationModal
    ? getWhatsAppConfig(confirmationModal.option)
    : null;

  return (
    <div className="bg-[#120B08] text-[#F9F5F0] pb-20">
      {/* Luxury Dark Chocolate Editorial Header */}
      <section className="bg-[#1D120D] border-b border-[#D9A62E]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-3">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#F2C14E] block">
            Inclusive Enrollment &amp; Membership Registry · No Child Left Behind
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F9F5F0]">
            Join Rusizi Kids Foundation
          </h1>
          <p className="text-sm sm:text-base text-[#D6C7B8] max-w-3xl leading-relaxed">
            Every child and community member is welcome at RKF—whether registered by parents, single parents, relatives, or youth aged 12–17 registering directly. Select an option below to get started.
          </p>
        </div>
      </section>

      {/* Step 1: 3 Inclusive Registration Options */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <div className="mb-4 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#F2C14E]">
            Step 1 · Select Your Registration Option
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Option (a) */}
          <button
            type="button"
            onClick={() => handleSelectOption('guardian')}
            className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 ${
              activeOption === 'guardian'
                ? 'bg-[#281912] border-[#D9A62E] ring-2 ring-[#D9A62E]/30 text-[#F9F5F0] shadow-lg'
                : 'bg-[#1D120D] border-[#D9A62E]/25 hover:border-[#D9A62E]/60 text-[#D6C7B8]'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-lg shrink-0 ${
                  activeOption === 'guardian'
                    ? 'bg-gradient-to-br from-[#D9A62E] to-[#F2C14E] text-[#120B08]'
                    : 'bg-[#120B08] border border-[#D9A62E]/30 text-[#F2C14E]'
                }`}
              >
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                  Option A · Ages 5–17
                </span>
                <span className="text-sm font-bold text-[#F9F5F0] block leading-snug mt-0.5">
                  Child / Youth (Ages 5–17) — Registered by Parent, Guardian, or Caregiver
                </span>
              </div>
            </div>
            <div className="space-y-1.5 border-t border-[#D9A62E]/15 pt-2.5">
              <p className="text-xs text-[#D6C7B8] leading-snug">
                Includes single parents, relatives, or any caregiver/guardian.
              </p>
              <span className="text-[11px] font-semibold text-[#25D366] block">
                → Parents &amp; Guardians WhatsApp Group
              </span>
            </div>
          </button>

          {/* Option (b) */}
          <button
            type="button"
            onClick={() => handleSelectOption('self_unaccompanied')}
            className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 ${
              activeOption === 'self_unaccompanied'
                ? 'bg-[#281912] border-[#D9A62E] ring-2 ring-[#D9A62E]/30 text-[#F9F5F0] shadow-lg'
                : 'bg-[#1D120D] border-[#D9A62E]/25 hover:border-[#D9A62E]/60 text-[#D6C7B8]'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-lg shrink-0 ${
                  activeOption === 'self_unaccompanied'
                    ? 'bg-gradient-to-br from-[#D9A62E] to-[#F2C14E] text-[#120B08]'
                    : 'bg-[#120B08] border border-[#D9A62E]/30 text-[#F2C14E]'
                }`}
              >
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                  Option B · Ages 12–17 Self-Reg
                </span>
                <span className="text-sm font-bold text-[#F9F5F0] block leading-snug mt-0.5">
                  Child / Youth (Ages 12–17) — Self-Registration (No Parent/Guardian Available)
                </span>
              </div>
            </div>
            <div className="space-y-1.5 border-t border-[#D9A62E]/15 pt-2.5">
              <p className="text-xs text-[#D6C7B8] leading-snug">
                For orphans or unaccompanied youth using their own or a trusted contact’s phone.
              </p>
              <span className="text-[11px] font-semibold text-[#25D366] block">
                → General &amp; Youth Community WhatsApp
              </span>
            </div>
          </button>

          {/* Option (c) */}
          <button
            type="button"
            onClick={() => handleSelectOption('adult')}
            className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 ${
              activeOption === 'adult'
                ? 'bg-[#281912] border-[#D9A62E] ring-2 ring-[#D9A62E]/30 text-[#F9F5F0] shadow-lg'
                : 'bg-[#1D120D] border-[#D9A62E]/25 hover:border-[#D9A62E]/60 text-[#D6C7B8]'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-lg shrink-0 ${
                  activeOption === 'adult'
                    ? 'bg-gradient-to-br from-[#D9A62E] to-[#F2C14E] text-[#120B08]'
                    : 'bg-[#120B08] border border-[#D9A62E]/30 text-[#F2C14E]'
                }`}
              >
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2C14E] block">
                  Option C · Ages 18+
                </span>
                <span className="text-sm font-bold text-[#F9F5F0] block leading-snug mt-0.5">
                  Youth / Adult (18+ / General Community Member Joining RKF)
                </span>
              </div>
            </div>
            <div className="space-y-1.5 border-t border-[#D9A62E]/15 pt-2.5">
              <p className="text-xs text-[#D6C7B8] leading-snug">
                Mentors, coaches, community members &amp; advocates across Rwanda &amp; diaspora.
              </p>
              <span className="text-[11px] font-semibold text-[#25D366] block">
                → General &amp; Youth Community WhatsApp
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Main Forms Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {activeOption !== 'adult' ? (
          /* System A & B: Child / Youth Registration Form */
          <div className="bg-[#1D120D] rounded-2xl border border-[#D9A62E]/30 p-6 sm:p-10 shadow-2xl space-y-8">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F2C14E]">
                {isSelfReg ? (
                  <HeartHandshake className="w-4 h-4" />
                ) : (
                  <Users className="w-4 h-4" />
                )}
                <span>
                  {isSelfReg
                    ? 'Child / Youth (Ages 12–17) · Self-Registration'
                    : 'Child / Youth (Ages 5–17) · Parent, Guardian, or Caregiver'}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F9F5F0]">
                {isSelfReg
                  ? 'Youth Self-Registration (Ages 12–17)'
                  : 'Child & Youth Talent Registration (Ages 5–17)'}
              </h2>
              <p className="text-xs sm:text-sm text-[#D6C7B8] leading-relaxed">
                {isSelfReg
                  ? 'You are warmly welcome at Rusizi Kids Foundation even if you do not have parents or a guardian available. Please fill in every required field below (type "N/A" or "None" if a school or parent name does not apply), and our Welfare & Safeguarding Team will personally follow up to support you.'
                  : 'Every child is welcome—including children living with a single parent, relatives (aunt, uncle, grandparent), or any caregiver/guardian. All fields below are required except the photo upload. Participation in RKF talent academies is 100% free of charge.'}
              </p>
            </div>

            {submittedChildOption ? (
              <div className="rounded-2xl bg-[#281912] border border-[#D9A62E]/70 p-6 sm:p-8 shadow-lg space-y-6 text-center animate-fade-in">
                <div className="w-16 h-16 rounded-full bg-[#120B08] border-2 border-[#D9A62E] text-[#F2C14E] flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <div className="space-y-2 max-w-xl mx-auto">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F2C14E]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{childConfirm.badge}</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F9F5F0] tracking-tight pt-1">
                    {childConfirm.title}
                  </h3>
                  <div className="mt-3 p-4 rounded-xl bg-[#120B08] border border-[#D9A62E]/60 text-left space-y-2 shadow-inner">
                    <p className="text-sm sm:text-base font-bold text-[#F2C14E] leading-relaxed">
                      {KINYARWANDA_CONFIRMATION}
                    </p>
                    <p className="text-xs sm:text-sm text-[#D6C7B8] leading-relaxed">
                      {ENGLISH_CONFIRMATION}
                    </p>
                  </div>
                  <p className="text-xs sm:text-sm text-[#D6C7B8] leading-relaxed pt-2">
                    {childConfirm.helperNote}
                  </p>
                </div>

                {/* Official Routed WhatsApp Group Invitation Card */}
                <div className="max-w-lg mx-auto bg-[#1D120D] rounded-2xl border border-[#D9A62E]/35 p-6 shadow-md space-y-4">
                  <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F2C14E]">
                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                    <span>{childConfirm.sectionTitle}</span>
                  </div>
                  <p className="text-sm text-[#D6C7B8] leading-relaxed">
                    {childConfirm.message}
                  </p>

                  <a
                    href={childConfirm.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold text-sm tracking-wide shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <WhatsAppIcon className="w-5 h-5 shrink-0" />
                    <span>{childConfirm.buttonText}</span>
                    <ExternalLink className="w-4 h-4 opacity-90 shrink-0" />
                  </a>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedChildOption(null)}
                    className="px-4 py-2.5 text-xs font-bold text-[#F2C14E] hover:bg-[#1D120D] border border-[#D9A62E]/40 rounded-lg transition-colors"
                  >
                    + Register Another Child / Youth
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePage('home')}
                    className="px-5 py-2.5 text-xs font-bold text-[#120B08] bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] hover:from-[#F2C14E] hover:to-[#D9A62E] rounded-lg transition-all inline-flex items-center gap-1.5"
                  >
                    <span>Return to Home</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                {isSelfReg && (
                  <div className="p-4 rounded-xl bg-[#281912] border border-[#D9A62E]/45 text-xs text-[#F9F5F0] flex items-start gap-3">
                    <HeartHandshake className="w-5 h-5 text-[#F2C14E] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="font-bold text-[#F2C14E] block">
                        Safe &amp; Compassionate Support for Orphans &amp; Unaccompanied Youth
                      </span>
                      <p className="text-[#D6C7B8] leading-relaxed">
                        Every field below is required so our Welfare Team can safely support you. If a parent name, school, or ID number does not apply, simply type &ldquo;N/A&rdquo; or &ldquo;None&rdquo;. Only the photo upload is optional.
                      </p>
                    </div>
                  </div>
                )}

                {childError && (
                  <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      <span>{childError}</span>
                    </div>
                    {childForm.age >= 18 && (
                      <button
                        type="button"
                        onClick={() => {
                          setAdultForm((prev) => ({
                            ...prev,
                            age: childForm.age,
                            applicantName: childForm.childName || prev.applicantName,
                            photo: childForm.photo || prev.photo,
                          }));
                          handleSelectOption('adult');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#D9A62E] text-[#120B08] font-bold text-xs whitespace-nowrap"
                      >
                        Switch to Youth / Adult (18+) Form →
                      </button>
                    )}
                    {isSelfReg && childForm.age >= 5 && childForm.age < 12 && (
                      <button
                        type="button"
                        onClick={() => handleSelectOption('guardian')}
                        className="px-3 py-1.5 rounded-lg bg-[#D9A62E] text-[#120B08] font-bold text-xs whitespace-nowrap"
                      >
                        Switch to Parent / Caregiver Form (Ages 5–17) →
                      </button>
                    )}
                  </div>
                )}

                <form onSubmit={handleChildSubmit} noValidate className="space-y-6">
                  {/* 1. Child / Youth Details */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
                      1. {isSelfReg ? 'Your Information' : 'Child / Youth Information'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          {isSelfReg ? 'Your Full Name *' : 'Child Full Name *'}
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={childAttempted && childFieldErrors.childName}
                          value={childForm.childName}
                          onChange={(e) => setChildForm({ ...childForm, childName: e.target.value })}
                          placeholder="e.g. Mugisha Kevin"
                          className={getChildInputClass('childName')}
                        />
                        {childAttempted && childFieldErrors.childName && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Gender *
                        </label>
                        <select
                          required
                          aria-invalid={childAttempted && childFieldErrors.gender}
                          value={childForm.gender}
                          onChange={(e) => setChildForm({ ...childForm, gender: e.target.value })}
                          className={getChildInputClass('gender')}
                        >
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          {isSelfReg ? 'Your Age (12–17) *' : 'Child Age (5–17) *'}
                        </label>
                        <input
                          type="number"
                          required
                          min={isSelfReg ? 12 : 5}
                          max={17}
                          aria-invalid={childAttempted && childFieldErrors.age}
                          value={childForm.age}
                          onChange={(e) =>
                            setChildForm({ ...childForm, age: parseInt(e.target.value) || 0 })
                          }
                          className={getChildInputClass('age', 'font-mono tabular-nums')}
                        />
                        {childAttempted && childFieldErrors.age && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">
                            Age must be {isSelfReg ? '12–17' : '5–17'}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Residence Address (Sector / Cell / Village) *
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={childAttempted && childFieldErrors.address}
                          value={childForm.address}
                          onChange={(e) => setChildForm({ ...childForm, address: e.target.value })}
                          placeholder="e.g. Kamembe Sector, Rusizi District"
                          className={getChildInputClass('address')}
                        />
                        {childAttempted && childFieldErrors.address && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          School Status *
                        </label>
                        <select
                          required
                          aria-invalid={childAttempted && childFieldErrors.schoolStatus}
                          value={childForm.schoolStatus}
                          onChange={(e) =>
                            setChildForm({ ...childForm, schoolStatus: e.target.value })
                          }
                          className={getChildInputClass('schoolStatus')}
                        >
                          <option value="In School">In School (Currently Attending)</option>
                          <option value="Out of School">Out of School (Needs Support)</option>
                          <option value="Vocational / Community Learning">
                            Vocational / Community Learning
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          School Attending *
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={childAttempted && childFieldErrors.school}
                          value={childForm.school}
                          onChange={(e) => setChildForm({ ...childForm, school: e.target.value })}
                          placeholder='e.g. GS Rusizi (or type "None" / "N/A" if out of school)'
                          className={getChildInputClass('school')}
                        />
                        {childAttempted && childFieldErrors.school ? (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">
                            Required — type &ldquo;None&rdquo; or &ldquo;N/A&rdquo; if out of school
                          </p>
                        ) : (
                          <p className="mt-1 text-[11px] text-[#A89585]">
                            If out of school, type &ldquo;None&rdquo; or &ldquo;N/A&rdquo;.
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Class / Level *
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={childAttempted && childFieldErrors.classLevel}
                          value={childForm.classLevel}
                          onChange={(e) =>
                            setChildForm({ ...childForm, classLevel: e.target.value })
                          }
                          placeholder='e.g. Primary 5 / Senior 2 (or type "None" / "N/A")'
                          className={getChildInputClass('classLevel')}
                        />
                        {childAttempted && childFieldErrors.classLevel ? (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">
                            Required — type &ldquo;None&rdquo; or &ldquo;N/A&rdquo; if out of school
                          </p>
                        ) : (
                          <p className="mt-1 text-[11px] text-[#A89585]">
                            If out of school, type &ldquo;None&rdquo; or &ldquo;N/A&rdquo;.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Photo Upload Field (ONLY optional field) */}
                    <ApplicantPhotoUpload
                      value={childForm.photo}
                      onChange={(photo) => setChildForm((prev) => ({ ...prev, photo }))}
                      label="Upload Photo of Child / Applicant"
                      helperText={PHOTO_OPTIONAL_HELPER}
                    />
                  </div>

                  {/* 2. Parents, Guardian, Caregiver or Contact Details */}
                  <div className="space-y-4 pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
                      2.{' '}
                      {isSelfReg
                        ? 'Your Contact & Family / Trusted Contact'
                        : 'Parent, Guardian, or Caregiver Information'}
                    </h3>
                    <p className="text-xs text-[#A89585]">
                      {isSelfReg
                        ? 'All fields below are required. Enter your own phone or a trusted contact’s phone. Type "N/A" if a parent or guardian name does not apply.'
                        : 'Includes single parents, aunts/uncles, grandparents, siblings, or any legal guardian/caregiver. If Father’s or Mother’s name is not applicable, type "N/A".'}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          {isSelfReg
                            ? 'Trusted Contact / Guardian Name *'
                            : 'Parent, Guardian, or Caregiver Name *'}
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={childAttempted && childFieldErrors.guardianName}
                          value={childForm.guardianName}
                          onChange={(e) =>
                            setChildForm({ ...childForm, guardianName: e.target.value })
                          }
                          placeholder={
                            isSelfReg
                              ? 'Trusted contact name (or type "N/A")'
                              : 'Full name of parent, relative, or caregiver'
                          }
                          className={getChildInputClass('guardianName')}
                        />
                        {childAttempted && childFieldErrors.guardianName && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          {isSelfReg
                            ? 'Your Phone or Trusted Contact Phone *'
                            : 'Caregiver / Guardian Phone Number *'}
                        </label>
                        <input
                          type="tel"
                          required
                          aria-invalid={childAttempted && childFieldErrors.caregiverPhone}
                          value={childForm.caregiverPhone}
                          onChange={(e) =>
                            setChildForm({ ...childForm, caregiverPhone: e.target.value })
                          }
                          placeholder="+250 788 000 000"
                          className={getChildInputClass('caregiverPhone')}
                        />
                        {childAttempted && childFieldErrors.caregiverPhone && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {!isSelfReg ? (
                        <div>
                          <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                            Relationship to Child *
                          </label>
                          <select
                            required
                            aria-invalid={childAttempted && childFieldErrors.caregiverRelation}
                            value={childForm.caregiverRelation}
                            onChange={(e) =>
                              setChildForm({ ...childForm, caregiverRelation: e.target.value })
                            }
                            className={getChildInputClass('caregiverRelation')}
                          >
                            <option value="Parent (Mother or Father)">
                              Parent (Mother or Father)
                            </option>
                            <option value="Single Parent">Single Parent</option>
                            <option value="Relative (Aunt, Uncle, Grandparent, Sibling)">
                              Relative (Aunt, Uncle, Grandparent, Sibling)
                            </option>
                            <option value="Legal Guardian / Foster Caregiver">
                              Legal Guardian / Foster Caregiver
                            </option>
                            <option value="Community Caregiver">Community Caregiver</option>
                          </select>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                            Trusted Contact Relationship *
                          </label>
                          <input
                            type="text"
                            required
                            aria-invalid={childAttempted && childFieldErrors.caregiverRelation}
                            value={childForm.caregiverRelation}
                            onChange={(e) =>
                              setChildForm({ ...childForm, caregiverRelation: e.target.value })
                            }
                            placeholder="e.g. Self, Neighbor, Teacher, Elder Sibling"
                            className={getChildInputClass('caregiverRelation')}
                          />
                          {childAttempted && childFieldErrors.caregiverRelation && (
                            <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                          )}
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          {isSelfReg
                            ? 'National ID / Student Card (16 digits or N/A) *'
                            : 'Caregiver National ID Number (16 digits) *'}
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={childAttempted && childFieldErrors.caregiverIdNumber}
                          value={childForm.caregiverIdNumber}
                          onChange={(e) =>
                            setChildForm({ ...childForm, caregiverIdNumber: e.target.value })
                          }
                          placeholder={
                            isSelfReg
                              ? '16-digit NID / Student Card (or type "N/A")'
                              : 'Enter 16-digit Rwandan NID'
                          }
                          className={getChildInputClass('caregiverIdNumber', 'font-mono tabular-nums')}
                        />
                        {childAttempted && childFieldErrors.caregiverIdNumber && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">
                            {isSelfReg
                              ? 'Required — type "N/A" if not yet issued'
                              : 'Required — must be exactly 16 digits'}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Father’s Name *
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={childAttempted && childFieldErrors.fatherName}
                          value={childForm.fatherName}
                          onChange={(e) =>
                            setChildForm({ ...childForm, fatherName: e.target.value })
                          }
                          placeholder='Full name (or type "N/A" if not applicable)'
                          className={getChildInputClass('fatherName')}
                        />
                        {childAttempted && childFieldErrors.fatherName ? (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">
                            Required — type &ldquo;N/A&rdquo; if not applicable
                          </p>
                        ) : (
                          <p className="mt-1 text-[11px] text-[#A89585]">
                            If not applicable, type &ldquo;N/A&rdquo;.
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Mother’s Name *
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={childAttempted && childFieldErrors.motherName}
                          value={childForm.motherName}
                          onChange={(e) =>
                            setChildForm({ ...childForm, motherName: e.target.value })
                          }
                          placeholder='Full name (or type "N/A" if not applicable)'
                          className={getChildInputClass('motherName')}
                        />
                        {childAttempted && childFieldErrors.motherName ? (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">
                            Required — type &ldquo;N/A&rdquo; if not applicable
                          </p>
                        ) : (
                          <p className="mt-1 text-[11px] text-[#A89585]">
                            If not applicable, type &ldquo;N/A&rdquo;.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 3. Activities of Interest */}
                  <div className="space-y-4 pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
                      3. Activities &amp; Talents in the Foundation *
                    </h3>
                    <p className="text-xs text-[#D6C7B8]">
                      Select at least one talent program {isSelfReg ? 'you wish' : 'the child wishes'} to participate in:
                    </p>
                    <div
                      className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-2 rounded-xl border transition-colors ${
                        childAttempted && childFieldErrors.activitiesInterest
                          ? 'border-red-500 bg-red-950/20'
                          : 'border-transparent'
                      }`}
                    >
                      {availableActivities.map((act) => {
                        const isSelected = childForm.activitiesInterest.includes(act);
                        return (
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={isSelected}
                            key={act}
                            onClick={() => toggleActivity(act)}
                            className={`px-3.5 py-2.5 rounded-lg text-xs font-medium text-left border transition-colors flex items-center justify-between ${
                              isSelected
                                ? 'bg-[#281912] border-[#D9A62E] text-[#F9F5F0] font-bold'
                                : childAttempted && childFieldErrors.activitiesInterest
                                ? 'bg-[#120B08] border-red-500/70 text-[#F9F5F0] hover:border-red-400'
                                : 'bg-[#120B08] border-[#D9A62E]/25 text-[#D6C7B8] hover:border-[#D9A62E]/60'
                            }`}
                          >
                            <span>{act}</span>
                            {isSelected ? (
                              <CheckCircle2 className="w-4 h-4 text-[#F2C14E] shrink-0" />
                            ) : (
                              <div className="w-4 h-4 rounded border border-[#D9A62E]/40" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {childAttempted && childFieldErrors.activitiesInterest && (
                      <p className="text-xs text-red-400 font-semibold">
                        Please select at least one activity / talent program.
                      </p>
                    )}
                  </div>

                  {/* 4. Consent / Safeguarding Agreement */}
                  <div className="space-y-3 pt-4 border-t border-[#D9A62E]/25">
                    <div
                      className={`p-4 rounded-xl bg-[#281912] border text-xs text-[#D6C7B8] space-y-2 transition-colors ${
                        childAttempted && childFieldErrors.parentConsent
                          ? 'border-red-500 ring-1 ring-red-500/40 bg-red-950/20'
                          : 'border-[#D9A62E]/30'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-[#F2C14E]">
                        <ShieldCheck className="w-4 h-4" />
                        <span>
                          {isSelfReg
                            ? 'Youth Safeguarding & Welfare Support Pledge'
                            : 'Parent, Guardian, or Caregiver Consent Declaration'}
                        </span>
                      </div>
                      <p className="leading-relaxed">
                        {isSelfReg
                          ? 'By submitting this self-registration, I confirm I wish to join Rusizi Kids Foundation activities safely. RKF’s Welfare & Safeguarding Team will reach out with care to verify my wellbeing and support my participation.'
                          : 'By submitting this form, I confirm that I am a parent, relative, or responsible caregiver/guardian of the registered child, granting permission for them to attend foundation rehearsals and workshops under RKF child safeguarding policies.'}
                      </p>
                      <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
                        <input
                          type="checkbox"
                          required
                          aria-invalid={childAttempted && childFieldErrors.parentConsent}
                          checked={childForm.parentConsent}
                          onChange={(e) =>
                            setChildForm({ ...childForm, parentConsent: e.target.checked })
                          }
                          className="mt-0.5 rounded accent-[#D9A62E] w-4 h-4"
                        />
                        <span className="font-semibold text-[#F9F5F0] text-xs">
                          {isSelfReg
                            ? 'I agree to RKF’s youth safeguarding policy and welcome Welfare Team follow-up *'
                            : 'I have read, agree, and grant caregiver/guardian consent for enrollment *'}
                        </span>
                      </label>
                      {childAttempted && childFieldErrors.parentConsent && (
                        <p className="text-[11px] text-red-400 font-semibold pt-1">
                          You must check the consent declaration box before submitting.
                        </p>
                      )}
                    </div>
                  </div>

                  {childAttempted && !isChildFormValid && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-950/70 border border-red-500/60 text-xs text-red-100 flex items-center gap-2.5"
                    >
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      <span className="font-semibold">{REQUIRED_FIELDS_ERROR}</span>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmittingChild}
                      aria-disabled={!isChildFormValid || isSubmittingChild}
                      className={`w-full py-3.5 bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] text-[#120B08] font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md ${
                        !isChildFormValid || isSubmittingChild
                          ? 'opacity-65 cursor-not-allowed'
                          : 'hover:from-[#F2C14E] hover:to-[#D9A62E]'
                      }`}
                    >
                      {isSubmittingChild
                        ? 'Submitting Application...'
                        : isSelfReg
                        ? 'Submit Youth Self-Registration (Ages 12–17)'
                        : 'Submit Child Registration (Ages 5–17)'}
                    </button>
                    <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#A89585] mt-2">
                      <Lock className="w-3 h-3 text-[#D9A62E]" />
                      <span>
                        All fields marked * are strictly required (only photo upload is optional).
                      </span>
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>
        ) : (
          /* Option C: Youth / Adult (18+ / General Community Member) Registration Form */
          <div className="bg-[#1D120D] rounded-2xl border border-[#D9A62E]/30 p-6 sm:p-10 shadow-2xl space-y-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F2C14E] mb-1">
                <UserCheck className="w-4 h-4" />
                <span>Youth / Adult (18+ / General Community Member)</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F9F5F0]">
                Youth &amp; Adult Membership Registration (Ages 18+)
              </h2>
              <p className="text-xs sm:text-sm text-[#D6C7B8] mt-1">
                For youth aged 18+ and general community members anywhere in Rwanda or diaspora wishing to join RKF as volunteer mentors, artistic coaches, community supporters, or advocates.
              </p>
            </div>

            {adultSubmitted ? (
              <div className="rounded-2xl bg-[#281912] border border-[#D9A62E]/70 p-6 sm:p-8 shadow-lg space-y-6 text-center animate-fade-in">
                <div className="w-16 h-16 rounded-full bg-[#120B08] border-2 border-[#D9A62E] text-[#F2C14E] flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <div className="space-y-2 max-w-xl mx-auto">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F2C14E]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{adultConfirm.badge}</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F9F5F0] tracking-tight pt-1">
                    {adultConfirm.title}
                  </h3>
                  <div className="mt-3 p-4 rounded-xl bg-[#120B08] border border-[#D9A62E]/60 text-left space-y-2 shadow-inner">
                    <p className="text-sm sm:text-base font-bold text-[#F2C14E] leading-relaxed">
                      {KINYARWANDA_CONFIRMATION}
                    </p>
                    <p className="text-xs sm:text-sm text-[#D6C7B8] leading-relaxed">
                      {ENGLISH_CONFIRMATION}
                    </p>
                  </div>
                  <p className="text-xs sm:text-sm text-[#D6C7B8] leading-relaxed pt-2">
                    {adultConfirm.helperNote}
                  </p>
                </div>

                {/* Official General & Youth Community WhatsApp Group Card */}
                <div className="max-w-lg mx-auto bg-[#1D120D] rounded-2xl border border-[#D9A62E]/35 p-6 shadow-md space-y-4">
                  <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F2C14E]">
                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                    <span>{adultConfirm.sectionTitle}</span>
                  </div>
                  <p className="text-sm text-[#D6C7B8] leading-relaxed">
                    {adultConfirm.message}
                  </p>

                  <a
                    href={adultConfirm.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold text-sm tracking-wide shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <WhatsAppIcon className="w-5 h-5 shrink-0" />
                    <span>{adultConfirm.buttonText}</span>
                    <ExternalLink className="w-4 h-4 opacity-90 shrink-0" />
                  </a>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setAdultSubmitted(false)}
                    className="px-4 py-2.5 text-xs font-bold text-[#F2C14E] hover:bg-[#1D120D] border border-[#D9A62E]/40 rounded-lg transition-colors"
                  >
                    + Submit Another Application
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePage('home')}
                    className="px-5 py-2.5 text-xs font-bold text-[#120B08] bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] hover:from-[#F2C14E] hover:to-[#D9A62E] rounded-lg transition-all inline-flex items-center gap-1.5"
                  >
                    <span>Return to Home</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                {adultError && (
                  <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      <span>{adultError}</span>
                    </div>
                    {adultForm.age >= 5 && adultForm.age <= 17 && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setChildForm((prev) => ({
                              ...prev,
                              age: adultForm.age,
                              childName: adultForm.applicantName || prev.childName,
                              photo: adultForm.photo || prev.photo,
                            }));
                            handleSelectOption('guardian');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#D9A62E] text-[#120B08] font-bold text-xs whitespace-nowrap"
                        >
                          Parent/Caregiver Form →
                        </button>
                        {adultForm.age >= 12 && (
                          <button
                            type="button"
                            onClick={() => {
                              setChildForm((prev) => ({
                                ...prev,
                                age: adultForm.age,
                                childName: adultForm.applicantName || prev.childName,
                                photo: adultForm.photo || prev.photo,
                              }));
                              handleSelectOption('self_unaccompanied');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#D9A62E] text-[#F2C14E] font-bold text-xs whitespace-nowrap"
                          >
                            Youth Self-Registration (12–17) →
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <form onSubmit={handleAdultSubmit} noValidate className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
                      1. Applicant Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Full Legal Name *
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={adultAttempted && adultFieldErrors.applicantName}
                          value={adultForm.applicantName}
                          onChange={(e) =>
                            setAdultForm({ ...adultForm, applicantName: e.target.value })
                          }
                          placeholder="e.g. Jean Damascene Hakizimana"
                          className={getAdultInputClass('applicantName')}
                        />
                        {adultAttempted && adultFieldErrors.applicantName && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Gender *
                        </label>
                        <select
                          required
                          aria-invalid={adultAttempted && adultFieldErrors.gender}
                          value={adultForm.gender}
                          onChange={(e) => setAdultForm({ ...adultForm, gender: e.target.value })}
                          className={getAdultInputClass('gender')}
                        >
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Age (18+) *
                        </label>
                        <input
                          type="number"
                          required
                          min={18}
                          max={99}
                          aria-invalid={adultAttempted && adultFieldErrors.age}
                          value={adultForm.age}
                          onChange={(e) =>
                            setAdultForm({ ...adultForm, age: parseInt(e.target.value) || 0 })
                          }
                          className={getAdultInputClass('age', 'font-mono tabular-nums')}
                        />
                        {adultAttempted && adultFieldErrors.age && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">
                            Age must be 18–99
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Province of Residence *
                        </label>
                        <select
                          required
                          aria-invalid={adultAttempted && adultFieldErrors.province}
                          value={adultForm.province}
                          onChange={(e) => setAdultForm({ ...adultForm, province: e.target.value })}
                          className={getAdultInputClass('province')}
                        >
                          <option value="Western Province">Western Province</option>
                          <option value="Kigali City">Kigali City</option>
                          <option value="Northern Province">Northern Province</option>
                          <option value="Southern Province">Southern Province</option>
                          <option value="Eastern Province">Eastern Province</option>
                          <option value="Diaspora">Rwandan Diaspora</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          District *
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={adultAttempted && adultFieldErrors.district}
                          value={adultForm.district}
                          onChange={(e) => setAdultForm({ ...adultForm, district: e.target.value })}
                          placeholder="e.g. Rusizi, Gasabo, Rubavu..."
                          className={getAdultInputClass('district')}
                        />
                        {adultAttempted && adultFieldErrors.district && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Sector / Cell / Address *
                        </label>
                        <input
                          type="text"
                          required
                          aria-invalid={adultAttempted && adultFieldErrors.address}
                          value={adultForm.address}
                          onChange={(e) => setAdultForm({ ...adultForm, address: e.target.value })}
                          placeholder="e.g. Kamembe Sector, Cyangugu"
                          className={getAdultInputClass('address')}
                        />
                        {adultAttempted && adultFieldErrors.address && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                        National ID Number (NID) / Passport *
                      </label>
                      <input
                        type="text"
                        required
                        aria-invalid={adultAttempted && adultFieldErrors.idNumber}
                        value={adultForm.idNumber}
                        onChange={(e) => setAdultForm({ ...adultForm, idNumber: e.target.value })}
                        placeholder="16-digit Rwandan NID or Passport number"
                        className={getAdultInputClass('idNumber', 'font-mono tabular-nums')}
                      />
                      {adultAttempted && adultFieldErrors.idNumber && (
                        <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                      )}
                    </div>

                    {/* Photo Upload Field (ONLY optional field) */}
                    <ApplicantPhotoUpload
                      value={adultForm.photo}
                      onChange={(photo) => setAdultForm((prev) => ({ ...prev, photo }))}
                      label="Upload Photo of Child / Applicant"
                      helperText={PHOTO_OPTIONAL_HELPER}
                    />
                  </div>

                  <div className="space-y-4 pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#F2C14E] border-b border-[#D9A62E]/25 pb-2">
                      2. Contact &amp; Membership Category
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          aria-invalid={adultAttempted && adultFieldErrors.email}
                          value={adultForm.email}
                          onChange={(e) => setAdultForm({ ...adultForm, email: e.target.value })}
                          placeholder="your.email@example.rw"
                          className={getAdultInputClass('email')}
                        />
                        {adultAttempted && adultFieldErrors.email && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">
                            Valid email address required
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          aria-invalid={adultAttempted && adultFieldErrors.phone}
                          value={adultForm.phone}
                          onChange={(e) => setAdultForm({ ...adultForm, phone: e.target.value })}
                          placeholder="+250 788 000 000"
                          className={getAdultInputClass('phone')}
                        />
                        {adultAttempted && adultFieldErrors.phone && (
                          <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                        Membership Category *
                      </label>
                      <select
                        required
                        aria-invalid={adultAttempted && adultFieldErrors.membershipCategory}
                        value={adultForm.membershipCategory}
                        onChange={(e) =>
                          setAdultForm({
                            ...adultForm,
                            membershipCategory: e.target.value as
                              | 'Volunteer Mentor'
                              | 'Community Supporter'
                              | 'Artistic Coach'
                              | 'National Advocate',
                          })
                        }
                        className={getAdultInputClass('membershipCategory')}
                      >
                        <option value="Volunteer Mentor">
                          Volunteer Mentor (Homework &amp; Life Skills)
                        </option>
                        <option value="Artistic Coach">
                          Artistic Coach (Dance, Music, Acting, Fashion)
                        </option>
                        <option value="Community Supporter">
                          Community Supporter (Events &amp; Logistics)
                        </option>
                        <option value="National Advocate">
                          National Advocate (Promoting RKF across Rwanda)
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#D6C7B8] mb-1">
                        Motivation &amp; Skills Statement *
                      </label>
                      <textarea
                        required
                        rows={4}
                        aria-invalid={adultAttempted && adultFieldErrors.motivation}
                        value={adultForm.motivation}
                        onChange={(e) => setAdultForm({ ...adultForm, motivation: e.target.value })}
                        placeholder="Describe your background and why you wish to support the children of Rusizi..."
                        className={getAdultInputClass('motivation')}
                      />
                      {adultAttempted && adultFieldErrors.motivation && (
                        <p className="mt-1 text-[11px] text-red-400 font-medium">Required field</p>
                      )}
                    </div>
                  </div>

                  {adultAttempted && !isAdultFormValid && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-950/70 border border-red-500/60 text-xs text-red-100 flex items-center gap-2.5"
                    >
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      <span className="font-semibold">{REQUIRED_FIELDS_ERROR}</span>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmittingAdult}
                      aria-disabled={!isAdultFormValid || isSubmittingAdult}
                      className={`w-full py-3.5 bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] text-[#120B08] font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md ${
                        !isAdultFormValid || isSubmittingAdult
                          ? 'opacity-65 cursor-not-allowed'
                          : 'hover:from-[#F2C14E] hover:to-[#D9A62E]'
                      }`}
                    >
                      {isSubmittingAdult
                        ? 'Submitting Application...'
                        : 'Submit Membership Application (18+)'}
                    </button>
                    <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#A89585] mt-2">
                      <Lock className="w-3 h-3 text-[#D9A62E]" />
                      <span>
                        All fields marked * are strictly required (only photo upload is optional).
                      </span>
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>
        )}
      </section>

      {/* Smart Registration-Type & Age-Based Post-Submission Confirmation Modal */}
      {confirmationModal && activeModalConfig && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reg-success-modal-title"
        >
          <div className="bg-[#1D120D] border-2 border-[#D9A62E] rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden relative">
            <div className="bg-[#120B08] px-6 py-4 flex items-center justify-between border-b border-[#D9A62E]/30">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F2C14E]">
                <Sparkles className="w-4 h-4" />
                <span>{activeModalConfig.badge}</span>
              </div>
              <button
                type="button"
                onClick={() => setConfirmationModal(null)}
                aria-label="Close confirmation modal"
                className="p-1.5 rounded-lg text-[#D6C7B8] hover:text-[#F2C14E] hover:bg-[#281912] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-[#281912] border-2 border-[#D9A62E] text-[#F2C14E] flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-3">
                <h3
                  id="reg-success-modal-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-[#F9F5F0]"
                >
                  {activeModalConfig.title}
                </h3>
                <div className="p-3.5 rounded-xl bg-[#120B08] border border-[#D9A62E]/55 text-left space-y-1.5">
                  <p className="text-xs sm:text-sm font-bold text-[#F2C14E] leading-relaxed">
                    {KINYARWANDA_CONFIRMATION}
                  </p>
                  <p className="text-xs text-[#D6C7B8] leading-relaxed">
                    {ENGLISH_CONFIRMATION}
                  </p>
                </div>
                <p className="text-xs sm:text-sm text-[#D6C7B8] leading-relaxed">
                  {activeModalConfig.message}
                </p>
              </div>

              <a
                href={activeModalConfig.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold text-sm tracking-wide shadow-lg hover:shadow-xl transition-all"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>{activeModalConfig.buttonText}</span>
                <ExternalLink className="w-4 h-4 opacity-90 shrink-0" />
              </a>

              <button
                type="button"
                onClick={() => setConfirmationModal(null)}
                className="text-xs font-semibold text-[#A89585] hover:text-[#F2C14E] transition-colors pt-1"
              >
                Close &amp; Continue Browsing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
