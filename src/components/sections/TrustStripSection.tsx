import { siteConfig } from '../../config/siteConfig';
import CountUp from '../reactbits/CountUp';

export function TrustStripSection() {
  const visibleStats = siteConfig.stats.filter((item) => item.value !== null);

  return (
    <section
      id="trust"
      aria-label="Clinic overview and credentials"
      className="border-y border-[#6F5C30]/20 bg-[#EEE8DB] py-12 lg:py-14"
    >
      <div className="luxury-container">
        {visibleStats.length > 0 && (
          <div className="grid grid-cols-2 gap-y-8 md:grid-cols-4 md:divide-x md:divide-[#6F5C30]/22">
            {visibleStats.map((stat, idx) => (
              <div
                key={stat.id}
                className="flex flex-col items-start px-2 sm:px-5 md:items-center md:text-center"
              >
                <div className="font-serif-display text-3xl font-medium tracking-tight text-[#11302A] sm:text-4xl lg:text-[2.6rem]">
                  <CountUp
                    to={stat.value ?? 0}
                    from={0}
                    decimals={stat.decimals ?? 0}
                    prefix={stat.prefix ?? ''}
                    suffix={stat.suffix ?? ''}
                    separator=","
                    duration={2.2}
                    delay={idx * 0.12}
                    mode="roll"
                    easing="expo"
                    trigger="view"
                  />
                </div>
                <p className="mt-1.5 text-xs font-medium tracking-wide text-[#1B1F1D]/74 sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-[#6F5C30]/18 pt-6">
          {siteConfig.credentials.map((cred) => (
            <span
              key={cred}
              className="eyebrow-label inline-flex items-center gap-2 text-[#6F5C30]"
            >
              <span className="h-1 w-1 rounded-full bg-[#6F5C30]" aria-hidden="true" />
              {cred}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
