import { BriefcaseBusiness } from "lucide-react";

export default function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <BriefcaseBusiness size={21} strokeWidth={2.4} />
      </span>
      <span>
        jobtrack<span className="brand-dot">.</span>
      </span>
    </div>
  );
}
