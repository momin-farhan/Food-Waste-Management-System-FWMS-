import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle } from 'lucide-react';
import PageHeader from '../Components/PageHeader';
import { FAQ_ITEMS } from '../data/faqData';

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div>
      <PageHeader
        eyebrow="Help & Guidance"
        title="Frequently Asked Questions"
        description="Answers about donating surplus food, volunteer pickups, safety checks, and privacy protections."
      />

      <section className="fwms-container py-12">
        <div className="mx-auto max-w-3xl space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="fwms-card overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex min-h-[60px] w-full items-center justify-between gap-4 px-6 py-4 text-left font-bold text-[#123D34]"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="h-5 w-5 shrink-0 text-[#12674E]" aria-hidden="true" />
                    <span>{item.question}</span>
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#12674E] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#DCE5DB] bg-[#FCFDFB] px-6 py-4 text-sm leading-relaxed text-[#4C635A]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}

          <div className="fwms-card mt-8 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#123D34]">Still have a question?</h2>
              <p className="text-sm text-[#4C635A]">Send a message to our coordination desk and we will follow up.</p>
            </div>
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#12674E] px-5 py-2 text-sm font-bold text-white hover:bg-[#123D34]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
