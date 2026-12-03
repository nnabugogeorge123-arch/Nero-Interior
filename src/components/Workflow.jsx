import { FileSpreadsheet, Ruler, Truck, Wrench } from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/catalog.js';

const ICONS = {
  ruler: Ruler,
  spreadsheet: FileSpreadsheet,
  wrench: Wrench,
  truck: Truck,
};

export default function Workflow() {
  return (
    <section id="workflow" className="scroll-mt-24 bg-light-surface py-16 lg:py-section">
      <div className="shell flex flex-col gap-gutter-xl">
        <div className="max-w-2xl flex flex-col gap-gutter-sm">
          <span className="eyebrow text-light-secondary">How We Execute</span>
          <h2 className="font-headline text-headline-lg-mobile text-balance text-brand-deep lg:text-headline-lg">
            Our Four-Stage Fabrication Workflow
          </h2>
        </div>

        <ol className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = ICONS[item.icon] ?? Ruler;
            return (
              <li
                key={item.step}
                className="flex flex-col gap-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-card"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="flex h-11 w-11 items-center justify-center rounded bg-accent/10 text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-headline text-title-lg tabular-nums text-brand-deep/20">
                    {item.step}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-brand-deep">{item.title}</h3>
                  <p className="text-pretty font-body text-body-md text-light-on-surface-variant">
                    {item.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
