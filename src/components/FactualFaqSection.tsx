import React from 'react';
import { HelpCircle, Edit3 } from 'lucide-react';
import { useData } from '../context/DataContext';
import { initialSettings } from '../constants/initialData';

export const FactualFaqSection: React.FC<{ idPrefix?: string }> = ({ idPrefix = 'rkf-faq' }) => {
  const { settings, isAdminAuthenticated, openAdminTab } = useData();
  const faqs = Array.isArray(settings.faqs) ? settings.faqs : initialSettings.faqs || [];

  if (faqs.length === 0 && !isAdminAuthenticated) {
    return null;
  }

  return (
    <section
      id={idPrefix}
      aria-labelledby={`${idPrefix}-heading`}
      className="bg-[#1D120D] border-y border-[#D9A62E]/25 py-16 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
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
              Verified factual answers about our founding on July 12, 2025 by Lili Shine (Uwase Mandela), official July 2026 government recognition, Vision 2030, our 7 creative and vocational youth programs, and how supporters can partner with our grassroots work.
            </p>
          </div>
          {isAdminAuthenticated && (
            <button
              type="button"
              onClick={() => openAdminTab('about_content')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F2C14E] bg-[#281912] px-3 py-2 rounded-lg border border-[#D9A62E]/40 shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit FAQs ({faqs.length})</span>
            </button>
          )}
        </div>

        {faqs.length === 0 ? (
          <p className="text-sm text-[#A89585]">
            No FAQs published yet. Click &quot;Edit FAQs&quot; to add factual Q&amp;As.
          </p>
        ) : (
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqs.map((item) => (
              <div
                key={item.id}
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
        )}
      </div>
    </section>
  );
};
