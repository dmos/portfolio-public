import { CaseStudy, Framework, Principle } from './types';

export const summary = {
  title: "Design Executive",
  subtitle: "Strategist",
  body: "I lead strategic design at scale. Building diverse teams that can articulate what they're making and why\u00A0it\u00A0matters before they\u00A0build.",
};

export const principles: Principle[] = [
  {
    title: "Learning velocity > certainty",
    description: "I optimize for how quickly we can learn from creators and customers about their core jobs at scale.",
    example: "This means investing in capabilities for clear problem framing, continuous research, and UX governance that close data-informed feedback loops and generate insights that are useful inputs for OKRs, roadmaps, and sprint planning trade-offs."
  },
  {
    title: "Alignment with minimal overhead",
    description: "I want brand, design, product, and engineering to collaborate with minimal process. Just enough to work effectively. Meetings should either grow trust and community, unlock decisions or unblock teams.",
    example: "Let's build systems (visions, tenets, principles, maps, roadmaps) that align leadership across brand, experience, product, design, and engineering with as little overhead as possible."
  },
  {
    title: "Quality of bets and inputs",
    description: "I create space for a deliberate product investment mix, one that balances feature velocity with experience evolution and with speculative work.",
    example: "Any feature, experiment, or initiative should be tied to a clear problem, learning hypotheses and a deliberate place in our strategic map."
  }
];

export const leadershipValues = [
  { title: "Collaboration", desc: "Leadership isn’t just about setting a vision. It is about bringing it to life together, and it takes a village. Make better decisions by integrating diverse viewpoints." },
  { title: "Self-awareness", desc: "My leadership purpose is to elevate design leaders and their teams by inspiring personal growth through self-awareness and resilience." },
  { title: "Human-Centricity", desc: "Advocating for a human-centric approach, emphasizing a timeless way of building, context-awareness, and deep human connection. Injecting humanism into technology." },
  { title: "Resilience", desc: "Cultivate resilience in work/life to grow the willingness to move forward in the face of fear and anxiety." },
  { title: "Bias to action", desc: "Share early, share often. It will be pretty when we get there, but it won’t be pretty along the way. That is how it should be." },
  { title: "Generative Learning", desc: "Learning is the only infinite resource in business. Prepare for the unknown by promoting a culture of continuous learning." },
  { title: "Mastery", desc: "Dedication to honing skills and applying knowledge with precision. Strive for excellence through discipline and learning from failure." }
];

export const teamExpectations = [
  "I hope peers and teammates will turn to me for honest product design feedback, clear creative direction, leadership mentorship, and guidance in navigating complexity and ambiguity when things feel a little stuck.",
  "I aim to be the person who connects different disciplines, offers fresh perspectives on personal and business challenges, and builds momentum for sustainable, scalable product solutions.",
  "I commit to both giving and receiving direct, meaningful feedback that drives personal and team growth."
];

export const frameworks: Framework[] = [
  {
    title: "Designing Capabilities",
    description: "A model for shifting focus from 'shipping features' to 'enabling user abilities'. We map every feature to a specific new power the user gains.",
    visualDesc: "A concentric circle diagram: Core (User Power) -> Middle (Interface) -> Outer (Backend/Infra)."
  },
  {
    title: "IDOARRT Ritual",
    description: "Intention, Desired Outcome, Agenda, Roles, Rules, Time. A governance framework for every major collaboration to ensure zero wasted time.",
    visualDesc: "A structured canvas/table layout used at the start of every workshop or kick-off."
  },
  {
    title: "The Conversational UX Manifesto",
    description: "Principles for chat automation: 'Brevity is respect', 'Context is king', and 'Always offer an escape hatch'.",
    visualDesc: "A 3-pillar temple diagram supporting the roof of 'User Trust'."
  },
  {
    title: "Top Tasks Analysis",
    description: "Identifying the critical 5% of tasks that drive 95% of value (Commitment Memory, POPTASK, UpTasks), and aggressively optimizing them.",
    visualDesc: "A Pareto distribution chart highlighting the 'Long Neck' of critical tasks vs the 'Long Tail'."
  }
];

export const caseStudies: CaseStudy[] = [
  {
    id: "hometab",
    title: "Hometab Redesign: The Insights Engine",
    role: "Design Executive / Strategy Lead",
    summary: "Transforming the Manychat dashboard from a static notification center into a dynamic insights engine.",
    metrics: ["+18% Day-7 Retention", "+12% Feature Discovery", "Reductions in Support Tickets by 8%"],
    context: "Users were landing on a dashboard that offered no guidance on 'what to do next'. Churn was high in the first 14 days.",
    problem: "The existing architecture was a 'dead end'. It showed stats but didn't drive action.",
    strategy: "We shifted from 'Status' to 'Action'. Using an 'Insights-to-Action' loop, the new Hometab dynamically surfaces the highest-leverage task a creator can take right now.",
    results: "The redesign fundamentally changed user behavior, creating a daily habit loop. It became the launchpad for all platform growth."
  },
  {
    id: "org-scaling",
    title: "Scaling Manychat's Design Org",
    role: "Head of Design",
    summary: "Scaling from a small scrappy team to a mature, embedded design organization without losing soul.",
    metrics: ["eNPS score of 65+", "Hiring time reduced by 30%", "100% Squad Coverage"],
    context: "Rapid growth meant the design team was becoming a bottleneck. 'Service bureau' model was failing.",
    problem: "Designers were disconnected from engineering realities and business goals.",
    strategy: "Implemented the 'Embedded Squad' model. Created clear career ladders (IC vs Management tracks). Instituted 'Design Crit' as a cultural cornerstone, not a judgment zone.",
    results: "Built a high-performance culture where designers are strategic partners, not just ticket-takers. Retention of top talent is at an all-time high."
  },
  {
    id: "automation-arch",
    title: "Automation Architecture & Visual Logic",
    role: "Strategic Oversight",
    summary: "Redefining how non-technical users build complex logic flows.",
    metrics: ["+22% Flow Completion Rate", "Reduction in 'Logic Errors' by 40%"],
    context: "Building chatbots requires complex boolean logic. Our visual editor was powerful but intimidating.",
    problem: "Users were abandoning complex flows because they couldn't visualize the 'branches' clearly.",
    strategy: "We introduced 'Auto-Layout' and 'Logic Validation'—AI-assisted tools that predict what the user is trying to build and suggest corrections. We treated the canvas as an infinite whiteboard, not a rigid grid.",
    results: "Democratized complex automation. Small business owners could now build logic previously reserved for engineers."
  }
];

export const personalNarrative = `
  My journey is defined by a curiosity for building and making things. From taking things apart as a child to leading design organizations, I am driven to express my curiosity and hunger to create.

  **Key Career Stages:**
  - **Cognizant (2016):** Shifted focus to creative direction and design leadership. Learned to lead high-performing teams.
  - **Mendix (2018-2022):** As Head of Design, I scaled the team from 5 to 43 people, embedding design into the core of the scale-up. Recognized when Siemens board declared UX a core technology.
  - **Manychat (Current):** Leading design to redefine conversation automation.

  **Philosophy:**
  Leadership takes a village. It's about patience, persistence, and coaching. I view organizations as ecosystems that need resource management and resilience (Systems Thinking).

  **Inspirations:**
  Virgil Abloh, Jan Chipchase (Research), Hugh Dubberly (Interaction/Service Design), Alan Kay, Christopher Alexander (Pattern Language).

  **Life outside work:**
  Van-life adventurer (traveling Europe, off-grid living), DJing (TR-8S drum computer), and mentoring design leaders.
`;

export const thoughts = [
  {
    title: "The Era of 'Good Enough' is Over",
    snippet: "Why AI-generated mediocrity will drive a premium for human-centric craft.",
    category: "Strategy"
  },
  {
    title: "Designing for the Creator Economy",
    snippet: "Creators are not businesses. They are individuals scaling their personality. Our tools must reflect that intimacy.",
    category: "Market Watch"
  },
  {
    title: "The Death of the 'Generalist' Manager",
    snippet: "Why deep craft expertise is becoming a requirement for leadership again.",
    category: "Leadership"
  }
];