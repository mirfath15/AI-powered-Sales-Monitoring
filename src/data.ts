export type CallStatus = "Answered" | "Missed" | "Failed";
export type Interest = "High" | "Medium" | "Low";

export const dateForOffset = (offset = 0) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const displayDateForOffset = (offset: number) =>
  new Date(`${dateForOffset(offset)}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

export type Call = {
  id: string;
  customer: string;
  phone: string;
  salesperson: string;
  direction: "Incoming" | "Outgoing";
  date: string;
  time: string;
  duration: string;
  durationSeconds: number;
  status: CallStatus;
  analysis: "Complete" | "Pending" | "Needs review";
  interest: Interest;
  quality: number;
  objections: string[];
  requirements: string[];
  summary: string;
  interestReason: string;
  commitments: { owner: "Salesperson" | "Customer"; text: string; due?: string }[];
  miscommunication?: string;
  nextAction: string;
  transcript: { time: string; speaker: "Salesperson" | "Customer"; text: string }[];
};

const baseTranscript: Call["transcript"] = [
  {
    time: "00:08",
    speaker: "Salesperson",
    text: "Thanks for taking the call. I wanted to understand how your team currently manages customer conversations.",
  },
  {
    time: "00:28",
    speaker: "Customer",
    text: "We use separate tools and our managers spend several hours every week reviewing calls manually.",
  },
  {
    time: "01:04",
    speaker: "Salesperson",
    text: "Our workspace brings the calls, transcripts, and follow-up signals together so managers can review the important moments first.",
  },
  {
    time: "01:52",
    speaker: "Customer",
    text: "That sounds useful. We would need reporting by team, and we need to be careful about the implementation timeline.",
  },
  {
    time: "02:34",
    speaker: "Salesperson",
    text: "I can prepare a plan for your 25-person team and include onboarding, security, and reporting details.",
  },
  {
    time: "03:18",
    speaker: "Customer",
    text: "Please send that by Thursday. I will review it with our operations lead and come back with available times for a demo.",
  },
];

const variants: Partial<Call>[] = [
  {
    id: "C-1048",
    customer: "Maya Chen",
    phone: "+1 (415) 555-0182",
    salesperson: "Olivia Martin",
    direction: "Outgoing",
    date: dateForOffset(0),
    time: "10:42 AM",
    duration: "06:14",
    durationSeconds: 374,
    status: "Answered",
    analysis: "Complete",
    interest: "High",
    quality: 92,
    objections: ["Pricing", "Implementation timing"],
    requirements: ["Team reporting for 25 users", "CRM data export", "Security documentation"],
    summary:
      "Maya is actively evaluating a call intelligence platform for a 25-person revenue team. She responded positively to team reporting and automated follow-up detection, but needs a clear implementation plan and pricing before involving her operations lead.",
    interestReason:
      "Asked for a tailored proposal, security material, and a product demo with the operations lead.",
    commitments: [
      {
        owner: "Salesperson",
        text: "Send tailored proposal and security brief",
        due: displayDateForOffset(2),
      },
      {
        owner: "Customer",
        text: "Confirm demo attendees and preferred time",
        due: displayDateForOffset(3),
      },
    ],
    miscommunication:
      "The customer mentioned a 25-person revenue team, while the salesperson later referenced 20 licenses. Confirm the correct initial seat count.",
    nextAction: "Send quotation and security brief, then schedule a 45-minute product demo.",
    transcript: baseTranscript,
  },
  {
    id: "C-1047",
    customer: "Noah Williams",
    phone: "+1 (312) 555-0134",
    salesperson: "Ethan Brooks",
    direction: "Incoming",
    date: dateForOffset(0),
    time: "9:18 AM",
    duration: "04:48",
    durationSeconds: 288,
    status: "Answered",
    analysis: "Complete",
    interest: "High",
    quality: 88,
    objections: ["Product features"],
    requirements: ["Salesforce integration", "Custom scorecards"],
    nextAction: "Share integration guide and book technical demo.",
  },
  {
    id: "C-1046",
    customer: "Aisha Patel",
    phone: "+1 (646) 555-0169",
    salesperson: "Sofia Rivera",
    direction: "Outgoing",
    date: dateForOffset(0),
    time: "4:35 PM",
    duration: "03:21",
    durationSeconds: 201,
    status: "Answered",
    analysis: "Needs review",
    interest: "Medium",
    quality: 74,
    objections: ["Competitor"],
    requirements: ["Conversation search", "Manager alerts"],
    miscommunication:
      "Two different renewal dates were mentioned during the conversation. Confirm the correct date. Needs Review.",
    nextAction: "Confirm renewal date and send comparison sheet.",
  },
  {
    id: "C-1045",
    customer: "Liam O’Connor",
    phone: "+1 (202) 555-0155",
    salesperson: "Marcus Lee",
    direction: "Incoming",
    date: dateForOffset(0),
    time: "2:10 PM",
    duration: "00:00",
    durationSeconds: 0,
    status: "Missed",
    analysis: "Pending",
    interest: "Medium",
    quality: 0,
    objections: [],
    requirements: [],
    nextAction: "Call back today before 5 PM.",
  },
  {
    id: "C-1044",
    customer: "Elena Garcia",
    phone: "+1 (305) 555-0197",
    salesperson: "Olivia Martin",
    direction: "Outgoing",
    date: dateForOffset(0),
    time: "11:03 AM",
    duration: "08:07",
    durationSeconds: 487,
    status: "Answered",
    analysis: "Complete",
    interest: "High",
    quality: 95,
    objections: ["Pricing"],
    requirements: ["Multi-language transcripts", "Regional dashboards"],
    nextAction: "Send enterprise quotation.",
  },
  {
    id: "C-1043",
    customer: "James Wilson",
    phone: "+1 (512) 555-0141",
    salesperson: "Daniel Kim",
    direction: "Outgoing",
    date: dateForOffset(0),
    time: "3:47 PM",
    duration: "02:56",
    durationSeconds: 176,
    status: "Answered",
    analysis: "Complete",
    interest: "Low",
    quality: 81,
    objections: ["Timing", "Trust"],
    requirements: ["Data retention policy"],
    nextAction: "Follow up next quarter.",
  },
  {
    id: "C-1042",
    customer: "Priya Shah",
    phone: "+1 (617) 555-0118",
    salesperson: "Sofia Rivera",
    direction: "Incoming",
    date: dateForOffset(-1),
    time: "1:22 PM",
    duration: "05:39",
    durationSeconds: 339,
    status: "Answered",
    analysis: "Complete",
    interest: "High",
    quality: 90,
    objections: ["Product features"],
    requirements: ["HubSpot integration", "Coaching playlists"],
    nextAction: "Arrange product demo with sales enablement.",
  },
  {
    id: "C-1041",
    customer: "Benjamin Carter",
    phone: "+1 (206) 555-0173",
    salesperson: "Marcus Lee",
    direction: "Outgoing",
    date: dateForOffset(-1),
    time: "10:15 AM",
    duration: "00:24",
    durationSeconds: 24,
    status: "Failed",
    analysis: "Pending",
    interest: "Low",
    quality: 0,
    objections: [],
    requirements: [],
    nextAction: "Verify phone number before retrying.",
  },
  {
    id: "C-1040",
    customer: "Maya Chen",
    phone: "+1 (415) 555-0182",
    salesperson: "Olivia Martin",
    direction: "Incoming",
    date: dateForOffset(-1),
    time: "4:08 PM",
    duration: "03:44",
    durationSeconds: 224,
    status: "Answered",
    analysis: "Complete",
    interest: "High",
    quality: 89,
    objections: ["Pricing"],
    requirements: ["Security review"],
    nextAction: "Prepare tailored proposal.",
  },
  {
    id: "C-1039",
    customer: "Noah Williams",
    phone: "+1 (312) 555-0134",
    salesperson: "Ethan Brooks",
    direction: "Outgoing",
    date: dateForOffset(-1),
    time: "2:41 PM",
    duration: "00:00",
    durationSeconds: 0,
    status: "Missed",
    analysis: "Pending",
    interest: "Medium",
    quality: 0,
    objections: [],
    requirements: [],
    nextAction: "Retry tomorrow morning.",
  },
  {
    id: "C-1038",
    customer: "Aisha Patel",
    phone: "+1 (646) 555-0169",
    salesperson: "Sofia Rivera",
    direction: "Incoming",
    date: dateForOffset(-1),
    time: "11:56 AM",
    duration: "07:12",
    durationSeconds: 432,
    status: "Answered",
    analysis: "Complete",
    interest: "Medium",
    quality: 85,
    objections: ["Competitor", "Pricing"],
    requirements: ["Migration support", "Manager analytics"],
    nextAction: "Send competitor comparison.",
  },
  {
    id: "C-1037",
    customer: "Elena Garcia",
    phone: "+1 (305) 555-0197",
    salesperson: "Daniel Kim",
    direction: "Outgoing",
    date: dateForOffset(-2),
    time: "9:30 AM",
    duration: "04:17",
    durationSeconds: 257,
    status: "Answered",
    analysis: "Complete",
    interest: "Medium",
    quality: 77,
    objections: ["Timing"],
    requirements: ["Quarterly billing"],
    nextAction: "Check in after budget review.",
  },
  {
    id: "C-1036",
    customer: "Liam O’Connor",
    phone: "+1 (202) 555-0155",
    salesperson: "Marcus Lee",
    direction: "Incoming",
    date: dateForOffset(-2),
    time: "5:06 PM",
    duration: "05:02",
    durationSeconds: 302,
    status: "Answered",
    analysis: "Needs review",
    interest: "High",
    quality: 72,
    objections: ["Trust"],
    requirements: ["SOC 2 report", "SSO"],
    miscommunication: "The requested follow-up time was unclear. Needs Review.",
    nextAction: "Confirm requested follow-up time by email.",
  },
  {
    id: "C-1035",
    customer: "James Wilson",
    phone: "+1 (512) 555-0141",
    salesperson: "Ethan Brooks",
    direction: "Outgoing",
    date: dateForOffset(-3),
    time: "3:19 PM",
    duration: "01:48",
    durationSeconds: 108,
    status: "Answered",
    analysis: "Complete",
    interest: "Low",
    quality: 79,
    objections: ["Timing"],
    requirements: ["Email overview"],
    nextAction: "Send overview and nurture.",
  },
  {
    id: "C-1034",
    customer: "Priya Shah",
    phone: "+1 (617) 555-0118",
    salesperson: "Olivia Martin",
    direction: "Incoming",
    date: dateForOffset(-4),
    time: "12:44 PM",
    duration: "06:51",
    durationSeconds: 411,
    status: "Answered",
    analysis: "Complete",
    interest: "High",
    quality: 91,
    objections: ["Pricing", "Product features"],
    requirements: ["API access", "Role-based access"],
    nextAction: "Schedule technical discovery.",
  },
];

export const calls: Call[] = variants.map(
  (item, index) =>
    ({
      id: "",
      customer: "",
      phone: "",
      salesperson: "",
      direction: "Outgoing",
      date: "",
      time: "",
      duration: "",
      durationSeconds: 0,
      status: "Answered",
      analysis: "Complete",
      interest: "Medium",
      quality: 80,
      objections: [],
      requirements: [],
      summary: `${item.customer} discussed their current call review process and requirements. The conversation identified a practical next step while noting questions that should be resolved before purchase.`,
      interestReason:
        item.interest === "High"
          ? "The customer asked specific implementation questions and agreed to a next step."
          : item.interest === "Low"
            ? "No active project or near-term timeline was confirmed."
            : "The customer showed interest but needs internal alignment before progressing.",
      commitments: [
        {
          owner: "Salesperson",
          text: item.nextAction || "Send requested information",
          due: "This week",
        },
      ],
      nextAction: "Send requested information.",
      transcript: baseTranscript.map((line) => ({ ...line })),
      ...item,
      transcript: item.transcript || baseTranscript.map((line) => ({ ...line })),
      summary:
        item.summary ||
        `${item.customer} discussed their current call review process and requirements. The conversation identified a practical next step while noting questions that should be resolved before purchase.`,
      interestReason:
        item.interestReason ||
        (item.interest === "High"
          ? "The customer asked specific implementation questions and agreed to a next step."
          : item.interest === "Low"
            ? "No active project or near-term timeline was confirmed."
            : "The customer showed interest but needs internal alignment before progressing."),
      commitments: item.commitments || [
        {
          owner: "Salesperson",
          text: item.nextAction || "Send requested information",
          due: "This week",
        },
      ],
      _index: index,
    }) as Call,
);

export type FollowUp = {
  id: string;
  customer: string;
  salesperson: string;
  callId: string;
  action: string;
  due: string;
  priority: "High" | "Medium" | "Low";
  status: "Pending" | "Overdue" | "Completed";
};

export const initialFollowUps: FollowUp[] = [
  {
    id: "F-201",
    customer: "Maya Chen",
    salesperson: "Olivia Martin",
    callId: "C-1048",
    action: "Send tailored quotation and security brief",
    due: dateForOffset(2),
    priority: "High",
    status: "Pending",
  },
  {
    id: "F-202",
    customer: "Liam O’Connor",
    salesperson: "Marcus Lee",
    callId: "C-1045",
    action: "Return missed call",
    due: dateForOffset(-1),
    priority: "High",
    status: "Overdue",
  },
  {
    id: "F-203",
    customer: "Priya Shah",
    salesperson: "Sofia Rivera",
    callId: "C-1042",
    action: "Book product demonstration",
    due: dateForOffset(3),
    priority: "High",
    status: "Pending",
  },
  {
    id: "F-204",
    customer: "Aisha Patel",
    salesperson: "Sofia Rivera",
    callId: "C-1046",
    action: "Confirm renewal date",
    due: dateForOffset(1),
    priority: "Medium",
    status: "Pending",
  },
  {
    id: "F-205",
    customer: "James Wilson",
    salesperson: "Daniel Kim",
    callId: "C-1043",
    action: "Share data retention overview",
    due: dateForOffset(-2),
    priority: "Low",
    status: "Overdue",
  },
  {
    id: "F-206",
    customer: "Elena Garcia",
    salesperson: "Olivia Martin",
    callId: "C-1044",
    action: "Send enterprise pricing options",
    due: dateForOffset(0),
    priority: "High",
    status: "Completed",
  },
];

export const salespeople = [
  "Olivia Martin",
  "Ethan Brooks",
  "Sofia Rivera",
  "Marcus Lee",
  "Daniel Kim",
];

const dailyVolumes = [
  { incoming: 14, outgoing: 17, answered: 25, missed: 5, failed: 1 },
  { incoming: 15, outgoing: 19, answered: 27, missed: 5, failed: 2 },
  { incoming: 13, outgoing: 16, answered: 23, missed: 5, failed: 1 },
  { incoming: 16, outgoing: 20, answered: 29, missed: 5, failed: 2 },
  { incoming: 12, outgoing: 16, answered: 22, missed: 5, failed: 1 },
  { incoming: 18, outgoing: 24, answered: 34, missed: 6, failed: 2 },
  { incoming: 21, outgoing: 27, answered: 36, missed: 7, failed: 5 },
];

export const activityData = dailyVolumes.map((metrics, index) => {
  const date = new Date(`${dateForOffset(index - 6)}T12:00:00`);
  return {
    ...metrics,
    date: dateForOffset(index - 6),
    day: date.toLocaleDateString("en-US", { weekday: "short" }),
    total: metrics.incoming + metrics.outgoing,
  };
});

export const teamData = [
  {
    name: "Olivia Martin",
    short: "Olivia",
    calls: 58,
    answered: 49,
    avg: "05:12",
    high: 12,
    pending: 4,
    quality: 91,
  },
  {
    name: "Sofia Rivera",
    short: "Sofia",
    calls: 53,
    answered: 44,
    avg: "04:48",
    high: 10,
    pending: 5,
    quality: 88,
  },
  {
    name: "Ethan Brooks",
    short: "Ethan",
    calls: 49,
    answered: 38,
    avg: "04:03",
    high: 8,
    pending: 3,
    quality: 84,
  },
  {
    name: "Marcus Lee",
    short: "Marcus",
    calls: 46,
    answered: 35,
    avg: "03:56",
    high: 6,
    pending: 4,
    quality: 80,
  },
  {
    name: "Daniel Kim",
    short: "Daniel",
    calls: 42,
    answered: 30,
    avg: "04:26",
    high: 5,
    pending: 2,
    quality: 82,
  },
];
