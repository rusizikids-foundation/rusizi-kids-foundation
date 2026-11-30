import React from 'react';
import { HelpCircle } from 'lucide-react';

interface FaqEntry {
  question: string;
  answer: string;
}

const RKF_FAQS: FaqEntry[] = [
  {
    question: 'What is Rusizi Kids Foundation (RKF)?',
    answer:
      'Rusizi Kids Foundation (RKF) is a youth empowerment non-governmental organization (NGO) based in Rusizi District, Western Province, Rwanda. Under our motto "From Rusizi to the World," we nurture and promote the creative talents of children aged 5–17 while supporting their schooling and welfare.',
  },
  {
    question: 'What creative and vocational programs does RKF offer?',
    answer:
      'RKF empowers children and youth through 7 creative and vocational programs: Acting (film and screen performance), Singing (vocal training and youth choir), Dancing (modern and urban choreography), Modeling, Fashion (styling and runway poise), Traditional Dance (Rwandan Itorero heritage and drumming), and Media (videography and photography).',
  },
  {
    question: 'Does Rusizi Kids Foundation provide educational and welfare support?',
    answer:
      'Yes. Alongside artistic training, RKF provides vulnerable children with school tuition assistance, school uniforms, books and supplies, after-school homework tutoring, basic medical care, and food aid, while uniting youth in monthly Umuganda civic community service.',
  },
  {
    question: 'How much does it cost for a child to join, and are orphans welcome?',
    answer:
      'Joining Rusizi Kids Foundation is 100% free of tuition for eligible children aged 5–17. Every child is warmly welcomed—including single-parent children, orphans, and unaccompanied youth aged 12–17 who can self-register for dedicated welfare follow-up under Rwandan Child Protection Law N° 71/2018.',
  },
  {
    question: 'Who leads Rusizi Kids Foundation and how can I contact or support RKF?',
    answer:
      'RKF is led in Rusizi, Rwanda by Founder & President Lili Shine, Vice President & Video/Fashion Coach DANEX Editor, Dance Coach & Child Welfare Officer Mr Money, and Secretary & Accountant Heavy Brand. You can reach us at amissabora@gmail.com or +250 798 465 782 / +250 794 228 258, or support directly via MTN MoMo (*182*1*1*0798465782#) and Airtel Money (+250 794 228 258).',
  },
];

export const FactualFaqSection: React.FC<{ idPrefix?: string }> = ({ idPrefix = 'rkf-faq' }) => {
  return (
    <section
      id={idPrefix}
      aria-labelledby={`${idPrefix}-heading`}
      className="bg-[#1D120D] border-y border-[#D9A62E]/25 py-16 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F2C14E]">
            <HelpCircle className="w-4 h-4" />
            <span>Plain-English Facts &amp; Answers</span>
          </div>
          <h2
            id={`${idPrefix}-heading`}
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#F9F5F0] tracking-tight"
          >
            Frequently Asked Questions About RKF
          </h2>
          <p className="text-sm sm:text-base text-[#D6C7B8] leading-relaxed">
            Clear factual answers about our mission in Rusizi District, Western Province, Rwanda, our 7 creative and vocational youth programs, and how families or supporters can get involved.
          </p>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {RKF_FAQS.map((item, idx) => (
            <div
              key={idx}
              className="luxury-card rounded-xl p-6 sm:p-7 space-y-2.5 bg-[#281912]"
            >
              <dt>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#F2C14E] leading-snug">
                  {item.question}
                </h3>
              </dt>
              <dd className="text-sm text-[#D6C7B8] leading-relaxed">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
