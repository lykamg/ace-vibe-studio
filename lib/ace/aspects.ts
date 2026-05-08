export type AceDomainKey = "aptitude" | "character" | "effectiveness";

export type AceAspect = {
  key: string;
  airtableField: string;
  label: string;
  hint: string;
};

export type AceDomain = {
  key: AceDomainKey;
  label: string;
  tagline: string;
  accentClass: string;
  aspects: ReadonlyArray<AceAspect>;
};

export const ACE_DOMAINS: ReadonlyArray<AceDomain> = [
  {
    key: "aptitude",
    label: "Aptitude",
    tagline: "Skillset & Growth",
    accentClass: "border-ace-primary/40",
    aspects: [
      { key: "Apt_Comprehension", airtableField: "Apt_Comprehension", label: "Comprehension", hint: "Grasp of complex problems" },
      { key: "Apt_Clarity", airtableField: "Apt_Clarity", label: "Clarity", hint: "Communicates simply and precisely" },
      { key: "Apt_DataLiteracy", airtableField: "Apt_DataLiteracy", label: "Data Literacy", hint: "Reasoning with evidence" },
      { key: "Apt_DecisionMaking", airtableField: "Apt_DecisionMaking", label: "Decision Making", hint: "Quality of judgment calls" },
    ],
  },
  {
    key: "character",
    label: "Character",
    tagline: "Values & Influence",
    accentClass: "border-ace-accent/40",
    aspects: [
      { key: "Cha_Resilience", airtableField: "Cha_Resilience", label: "Resilience", hint: "Steadiness under pressure" },
      { key: "Cha_Teamwork", airtableField: "Cha_Teamwork", label: "Teamwork", hint: "Collaborative behaviors" },
      { key: "Cha_Coachability", airtableField: "Cha_Coachability", label: "Coachability", hint: "Receptive to feedback" },
      { key: "Cha_CoachingAbility", airtableField: "Cha_CoachingAbility", label: "Coaching Ability", hint: "Develops others" },
    ],
  },
  {
    key: "effectiveness",
    label: "Effectiveness",
    tagline: "Results & Output",
    accentClass: "border-emerald-500/40",
    aspects: [
      { key: "Eff_Planning", airtableField: "Eff_Planning", label: "Planning", hint: "Sequencing and prioritization" },
      { key: "Eff_ProcessFocus", airtableField: "Eff_ProcessFocus", label: "Process Focus", hint: "Discipline and follow-through" },
      { key: "Eff_Resourcefulness", airtableField: "Eff_Resourcefulness", label: "Resourcefulness", hint: "Unblocking with what's available" },
      { key: "Eff_Outcomes", airtableField: "Eff_Outcomes", label: "Outcomes", hint: "Tangible delivered results" },
    ],
  },
];

export const ACE_ASPECT_KEYS: ReadonlyArray<string> = ACE_DOMAINS.flatMap(
  (domain) => domain.aspects.map((aspect) => aspect.airtableField),
);

export const ACE_ASPECT_COUNT = ACE_ASPECT_KEYS.length;
