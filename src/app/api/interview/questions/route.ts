
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export type QuestionDifficulty = "Easy" | "Medium" | "Hard";

export type InterviewBankQuestion = {
  id: string;
  domain: string;
  category: "Conceptual" | "Practical" | "Scenario" | "Follow-up";
  difficulty: QuestionDifficulty;
  question: string;
  evaluationFocus: string[];
};

const QUESTION_BANK: InterviewBankQuestion[] = [
  // COMPUTER HARDWARE
  {
    id: "hw-01",
    domain: "Computer Hardware",
    category: "Conceptual",
    difficulty: "Easy",
    question: "What is the difference between RAM and storage?",
    evaluationFocus: ["Volatility", "Purpose", "Speed"],
  },
  {
    id: "hw-02",
    domain: "Computer Hardware",
    category: "Conceptual",
    difficulty: "Medium",
    question: "What is the role of CPU cache, and how does it improve performance?",
    evaluationFocus: ["Cache levels", "Data access", "CPU performance"],
  },
  {
    id: "hw-03",
    domain: "Computer Hardware",
    category: "Conceptual",
    difficulty: "Medium",
    question: "Explain the difference between BIOS and UEFI.",
    evaluationFocus: ["Firmware", "Boot process", "Partition support"],
  },
  {
    id: "hw-04",
    domain: "Computer Hardware",
    category: "Scenario",
    difficulty: "Medium",
    question: "A computer powers on, but there is no display. How would you troubleshoot it?",
    evaluationFocus: ["Systematic diagnosis", "RAM", "Display", "POST"],
  },
  {
    id: "hw-05",
    domain: "Computer Hardware",
    category: "Scenario",
    difficulty: "Hard",
    question: "A laptop becomes unusually hot and slows down under load. How would you identify the cause?",
    evaluationFocus: ["Thermal throttling", "Cooling", "Diagnostics"],
  },
  {
    id: "hw-06",
    domain: "Computer Hardware",
    category: "Practical",
    difficulty: "Medium",
    question: "How would you identify whether a computer's performance issue is caused by CPU, RAM, or disk usage?",
    evaluationFocus: ["Task Manager", "Resource monitoring", "Diagnosis"],
  },

  // OPERATING SYSTEMS
  {
    id: "os-01",
    domain: "Operating Systems",
    category: "Conceptual",
    difficulty: "Easy",
    question: "What is an operating system, and what are its main responsibilities?",
    evaluationFocus: ["Resource management", "Processes", "Hardware abstraction"],
  },
  {
    id: "os-02",
    domain: "Operating Systems",
    category: "Conceptual",
    difficulty: "Medium",
    question: "What is the difference between a process and a thread?",
    evaluationFocus: ["Execution", "Memory", "Concurrency"],
  },
  {
    id: "os-03",
    domain: "Operating Systems",
    category: "Conceptual",
    difficulty: "Medium",
    question: "What is virtual memory, and why do operating systems use it?",
    evaluationFocus: ["Memory management", "Paging", "Address space"],
  },
  {
    id: "os-04",
    domain: "Operating Systems",
    category: "Practical",
    difficulty: "Medium",
    question: "Which Windows tools would you use to investigate an application that keeps crashing?",
    evaluationFocus: ["Event Viewer", "Task Manager", "Reliability Monitor"],
  },
  {
    id: "os-05",
    domain: "Operating Systems",
    category: "Scenario",
    difficulty: "Medium",
    question: "A Windows computer is stuck during startup. Explain your troubleshooting process.",
    evaluationFocus: ["Safe Mode", "Startup repair", "Logs", "Recovery"],
  },
  {
    id: "os-06",
    domain: "Operating Systems",
    category: "Practical",
    difficulty: "Hard",
    question: "How would you use Linux commands to inspect running processes, disk space, and memory usage?",
    evaluationFocus: ["ps", "top", "df", "free"],
  },

  // CLOUD COMPUTING
  {
    id: "cloud-01",
    domain: "Cloud Computing",
    category: "Conceptual",
    difficulty: "Easy",
    question: "What is cloud computing, and what problem does it solve?",
    evaluationFocus: ["On-demand resources", "Scalability", "Infrastructure"],
  },
  {
    id: "cloud-02",
    domain: "Cloud Computing",
    category: "Conceptual",
    difficulty: "Medium",
    question: "Explain the differences between IaaS, PaaS, and SaaS with an example of each.",
    evaluationFocus: ["Service models", "Responsibility", "Examples"],
  },
  {
    id: "cloud-03",
    domain: "Cloud Computing",
    category: "Conceptual",
    difficulty: "Medium",
    question: "What is the difference between a virtual machine and a container?",
    evaluationFocus: ["Virtualization", "Isolation", "Operating system"],
  },
  {
    id: "cloud-04",
    domain: "Cloud Computing",
    category: "Scenario",
    difficulty: "Medium",
    question: "A web application hosted in the cloud becomes unavailable. What would you check first?",
    evaluationFocus: ["Health checks", "Logs", "Networking", "Resources"],
  },
  {
    id: "cloud-05",
    domain: "Cloud Computing",
    category: "Conceptual",
    difficulty: "Hard",
    question: "How would you design a cloud deployment to remain available if one availability zone fails?",
    evaluationFocus: ["Redundancy", "Load balancing", "Failover"],
  },

  // CCNA AND CISCO NETWORKING
  {
    id: "ccna-01",
    domain: "CCNA",
    category: "Conceptual",
    difficulty: "Easy",
    question: "What is the purpose of the OSI model?",
    evaluationFocus: ["Layers", "Communication", "Troubleshooting"],
  },
  {
    id: "ccna-02",
    domain: "CCNA",
    category: "Conceptual",
    difficulty: "Medium",
    question: "What is the difference between a switch and a router?",
    evaluationFocus: ["Layer 2", "Layer 3", "Forwarding"],
  },
  {
    id: "ccna-03",
    domain: "CCNA",
    category: "Conceptual",
    difficulty: "Medium",
    question: "What is a VLAN, and why would an organization use one?",
    evaluationFocus: ["Segmentation", "Broadcast domains", "Isolation"],
  },
  {
    id: "ccna-04",
    domain: "CCNA",
    category: "Practical",
    difficulty: "Medium",
    question: "How would you find the IP address and interface status of a Cisco router using CLI commands?",
    evaluationFocus: ["show ip interface brief", "Interface status", "IP addressing"],
  },
  {
    id: "ccna-05",
    domain: "CCNA",
    category: "Scenario",
    difficulty: "Hard",
    question: "Two devices in different VLANs cannot communicate. What would you investigate?",
    evaluationFocus: ["Inter-VLAN routing", "Trunking", "Gateway", "ACLs"],
  },
  {
    id: "ccna-06",
    domain: "CCNA",
    category: "Conceptual",
    difficulty: "Hard",
    question: "Explain the difference between static routing and dynamic routing.",
    evaluationFocus: ["Route configuration", "Protocols", "Scalability"],
  },
  {
    id: "ccna-07",
    domain: "CCNA",
    category: "Practical",
    difficulty: "Medium",
    question: "What is subnetting, and how would you determine how many usable host addresses a subnet provides?",
    evaluationFocus: ["Subnet mask", "Network bits", "Host bits"],
  },

  // GENERAL NETWORKING
  {
    id: "net-01",
    domain: "Networking",
    category: "Conceptual",
    difficulty: "Easy",
    question: "What is the difference between an IP address and a MAC address?",
    evaluationFocus: ["Logical addressing", "Physical addressing", "Network communication"],
  },
  {
    id: "net-02",
    domain: "Networking",
    category: "Conceptual",
    difficulty: "Medium",
    question: "Explain what happens when you enter a website address into a browser.",
    evaluationFocus: ["DNS", "TCP", "TLS", "HTTP"],
  },
  {
    id: "net-03",
    domain: "Networking",
    category: "Conceptual",
    difficulty: "Medium",
    question: "What is the difference between TCP and UDP?",
    evaluationFocus: ["Connection", "Reliability", "Use cases"],
  },
  {
    id: "net-04",
    domain: "Networking",
    category: "Scenario",
    difficulty: "Medium",
    question: "A user is connected to Wi-Fi but cannot access the internet. How would you troubleshoot the issue?",
    evaluationFocus: ["IP configuration", "Gateway", "DNS", "Connectivity"],
  },
  {
    id: "net-05",
    domain: "Networking",
    category: "Practical",
    difficulty: "Medium",
    question: "What are the purposes of ping, tracert or traceroute, and nslookup?",
    evaluationFocus: ["Connectivity", "Routing path", "DNS resolution"],
  },
  {
    id: "net-06",
    domain: "Networking",
    category: "Scenario",
    difficulty: "Hard",
    question: "Users report intermittent network slowness. How would you isolate whether the problem is latency, packet loss, DNS, or bandwidth?",
    evaluationFocus: ["Latency", "Packet loss", "DNS", "Monitoring"],
  },

  // CYBERSECURITY
  {
    id: "sec-01",
    domain: "Cybersecurity",
    category: "Conceptual",
    difficulty: "Easy",
    question: "Explain the CIA triad in cybersecurity.",
    evaluationFocus: ["Confidentiality", "Integrity", "Availability"],
  },
  {
    id: "sec-02",
    domain: "Cybersecurity",
    category: "Conceptual",
    difficulty: "Medium",
    question: "What is the difference between authentication and authorization?",
    evaluationFocus: ["Identity", "Permissions", "Access control"],
  },
  {
    id: "sec-03",
    domain: "Cybersecurity",
    category: "Conceptual",
    difficulty: "Medium",
    question: "What is the difference between encryption and hashing?",
    evaluationFocus: ["Reversibility", "Confidentiality", "Integrity"],
  },
  {
    id: "sec-04",
    domain: "Cybersecurity",
    category: "Scenario",
    difficulty: "Medium",
    question: "An employee reports receiving a suspicious email asking them to reset their password. What steps would you take?",
    evaluationFocus: ["Phishing", "Verification", "Reporting", "Containment"],
  },
  {
    id: "sec-05",
    domain: "Cybersecurity",
    category: "Scenario",
    difficulty: "Hard",
    question: "You notice repeated failed login attempts followed by a successful login from an unfamiliar location. How would you investigate?",
    evaluationFocus: ["Authentication logs", "Incident response", "Containment"],
  },
  {
    id: "sec-06",
    domain: "Cybersecurity",
    category: "Conceptual",
    difficulty: "Hard",
    question: "What is the principle of least privilege, and how would you apply it in an organization?",
    evaluationFocus: ["Access control", "Risk reduction", "Role-based access"],
  },

  // PROJECTS AND EXPERIENCE
  {
    id: "proj-01",
    domain: "Projects",
    category: "Practical",
    difficulty: "Easy",
    question: "Choose one technical project you have worked on and explain what it does and which technologies you used.",
    evaluationFocus: ["Clarity", "Technical understanding", "Ownership"],
  },
  {
    id: "proj-02",
    domain: "Projects",
    category: "Follow-up",
    difficulty: "Medium",
    question: "What was the most difficult technical problem in that project, and how did you diagnose and solve it?",
    evaluationFocus: ["Debugging", "Reasoning", "Problem solving"],
  },
  {
    id: "proj-03",
    domain: "Projects",
    category: "Follow-up",
    difficulty: "Hard",
    question: "If you had to redesign that project for more users and better reliability, what would you change?",
    evaluationFocus: ["Architecture", "Scalability", "Trade-offs"],
  },

  // HR
  {
    id: "hr-01",
    domain: "HR",
    category: "Conceptual",
    difficulty: "Easy",
    question: "Why are you interested in this role?",
    evaluationFocus: ["Motivation", "Role awareness", "Communication"],
  },
  {
    id: "hr-02",
    domain: "HR",
    category: "Scenario",
    difficulty: "Medium",
    question: "Tell me about a time you had to learn something unfamiliar to complete a task.",
    evaluationFocus: ["Learning ability", "Initiative", "Adaptability"],
  },
  {
    id: "hr-03",
    domain: "HR",
    category: "Scenario",
    difficulty: "Medium",
    question: "How would you handle a technical issue that you could not solve independently?",
    evaluationFocus: ["Escalation", "Communication", "Ownership"],
  },
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const domain = searchParams.get("domain")?.trim().toLowerCase();
  const difficulty = searchParams.get("difficulty")?.trim().toLowerCase();
  const category = searchParams.get("category")?.trim().toLowerCase();

  let questions = [...QUESTION_BANK];

  if (domain && domain !== "all") {
    questions = questions.filter((item) =>
      item.domain.toLowerCase().includes(domain),
    );
  }

  if (difficulty && difficulty !== "all") {
    questions = questions.filter(
      (item) => item.difficulty.toLowerCase() === difficulty,
    );
  }

  if (category && category !== "all") {
    questions = questions.filter(
      (item) => item.category.toLowerCase() === category,
    );
  }

  return Response.json({
    success: true,
    total: questions.length,
    domains: [...new Set(QUESTION_BANK.map((item) => item.domain))],
    questions,
  });
}
