import type { Company } from '../src/evidence';

const post = (id: number) => `https://leetcode.com/discuss/post/${id}/`;

/** Every company we know something about: reports, or how its interviews work. */
export const companies: Company[] = [
  {
    name: 'Adobe',
    format: [
      {
        text: 'Several rounds of an hour. Each mixes a coding problem with close questions about the language you work in, and the manager and director rounds can have coding too.',
        url: post(6805427),
        source: 'A candidate for MTS 2 who got the offer',
        date: '2025-06',
      },
      {
        text: 'A C++ team started with a hard coding problem, short debugging questions and two logic puzzles, then gave a whole round to C++ and class design.',
        url: post(8569781),
        source: 'A candidate for MTS',
        date: '2026-09',
      },
    ],
  },
  {
    name: 'Airbnb',
    format: [
      {
        text: 'Online assessment in four levels that build on one another, each adding to the program you already have.',
        url: post(8577480),
        source: 'A candidate',
        date: '2026-10',
      },
      {
        text: 'After the coding rounds, which leaned on dynamic programming: a review of three pull requests, system design, a talk about core values, and then a search for a team.',
        url: post(7621156),
        source: 'A candidate',
        date: '2026-03',
      },
    ],
  },
  {
    name: 'Amazon',
    format: [
      {
        text: 'Online assessment with two coding problems in 90 minutes, system design scenarios and a survey about how you work. Then a loop of four interviews of 55 minutes. They want code that would run, not pseudocode.',
        url: 'https://amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep',
        source: 'Amazon’s own guide for SDE II',
        date: '2026-12',
      },
      {
        text: 'About half of each round goes to the Leadership Principles, so only 30 minutes may be left for the problem. Prepare stories that cover all of them.',
        url: post(6558499),
        source: 'A candidate for SDE II who got the offer',
        date: '2025-03',
      },
      {
        text: 'The assessment can now include a task in an existing code base, where you fix behaviour until the tests pass.',
        url: post(8624935),
        source: 'A candidate for SDE II',
        date: '2026-11',
      },
      {
        text: 'The manager asked how they use AI tools at work, and how they check the code those tools write.',
        url: post(8014509),
        source: 'A candidate for SDE I',
        date: '2026-04',
      },
    ],
  },
  {
    name: 'Apple',
    format: [
      {
        text: 'Every team hires for itself, so the rounds differ from team to team. Problems may be vague on purpose, and you are expected to ask questions first.',
        url: post(6579616),
        source: 'A candidate',
        date: '2025-03',
      },
      {
        text: 'A call with the recruiter, a technical screen, then five rounds by video: the manager, two coding rounds with two or three easy or medium problems each, system design, and behavioural questions.',
        url: post(8556186),
        source: 'A candidate',
        date: '2026-10',
      },
    ],
  },
  {
    name: 'Atlassian',
    format: [
      {
        text: 'The first interview is run by another company, Karat: short questions about system design, then coding. After that come code design, data structures, system design, management and values.',
        url: post(7099587),
        source: 'A candidate for P50',
        date: '2025-08',
      },
      {
        text: 'Take the management and values rounds as seriously as the others. At P50 and above they can lower your level or end the process.',
        url: post(6344788),
        source: 'A candidate for P50 who got the offer',
        date: '2025-01',
      },
    ],
  },
  {
    name: 'Bloomberg',
    format: [
      {
        text: 'Phone interviews spend 15 to 20 minutes on your CV, which leaves 20 to 25 for one coding problem. The next stage has coding and system design, then talks with managers and HR.',
        url: post(7363661),
        source: 'A candidate for senior engineer, New York',
        date: '2025-11',
      },
    ],
  },
  {
    name: 'Citadel',
    format: [
      {
        text: 'For students and graduates: one interview of 45 minutes on coding, data structures and your projects, then usually three more of the same length. It takes about eight weeks.',
        url: 'https://www.citadel.com/careers/career-perspectives/our-engineering-interview-process/',
        source: 'Citadel’s own guide',
        date: '2024-11',
      },
      {
        text: 'For experienced engineers at Citadel Securities: a coding screen, then four to five hours on one problem. You design it, write it, go through the code with a reviewer, and change it when the requirements change.',
        url: 'https://www.citadelsecurities.com/careers/career-perspectives/our-engineering-interview-process/',
        source: 'Citadel Securities’ own guide',
        date: '2026-07',
      },
    ],
  },
  {
    name: 'Databricks',
    format: [
      {
        text: 'One technical screen, two coding rounds and a class design round. The problems are longer and less standard than usual, such as checking an IP address against a list of allowed ranges.',
        url: post(7614788),
        source: 'A candidate for SDE II',
        date: '2026-02',
      },
      {
        text: 'One coding round is about algorithms. In the other you build a small working component.',
        url: post(6525129),
        source: 'A candidate',
        date: '2025-03',
      },
    ],
  },
  {
    name: 'Goldman Sachs',
    format: [
      {
        text: 'Online assessment, then an hour on CoderPad with two problems. The last stage, the “super day”, is three interviews on one day: data structures, software engineering practice and design.',
        url: post(7567993),
        source: 'A candidate, Hyderabad',
        date: '2026-02',
      },
      {
        text: 'The super day was in person, with 45 minutes for each interview, and a talk about team fit came after it.',
        url: post(7757824),
        source: 'A candidate, Dallas',
        date: '2026-03',
      },
      {
        text: 'Expect one or two months in total. Anything on your CV can be asked about in depth.',
        url: post(7294290),
        source: 'A candidate who got the offer',
        date: '2025-10',
      },
    ],
  },
  {
    name: 'Google',
    format: [
      {
        text: 'An assessment first, then two interviews by video, one technical and one about how you work with others. If those go well, two more technical interviews follow at the office.',
        url: post(8543506),
        source: 'A candidate for L3, India',
        date: '2026-09',
      },
      {
        text: 'A hiring committee then decides, and you still have to be matched with a team.',
        url: post(8385810),
        source: 'A candidate for L3, US',
        date: '2026-07',
      },
      {
        text: 'Google is trying a round where you read, debug and improve existing code with Gemini’s help. It covers junior and mid-level roles in some US teams. Ask your recruiter whether yours has it.',
        url: 'https://finance.yahoo.com/sectors/technology/articles/asking-kid-math-test-without-151500986.html',
        source: 'A news article based on Business Insider’s report',
        date: '2026-05',
      },
    ],
  },
  {
    name: 'Jane Street',
    format: [
      {
        text: 'You work through a program with one or two interviewers and talk as you go. How you get there counts more than finishing.',
        url: 'https://blog.janestreet.com/software-engineering-interviews-are-changing-a-little/',
        source: 'Jane Street’s blog',
        date: '2026-11',
      },
      {
        text: 'Most rounds are without AI tools. Some onsites for students now have a round on software design, on checking code, or on writing code with a language model. They tell you before it starts.',
        url: 'https://blog.janestreet.com/software-engineering-interviews-are-changing-a-little/',
        source: 'Jane Street’s blog',
        date: '2026-11',
      },
    ],
  },
  {
    name: 'JPMorgan',
    format: [
      {
        text: 'Online assessment, then three interviews on one day: coding together with a code review, system design, and behavioural questions.',
        url: post(7128358),
        source: 'A candidate for software engineer 3',
        date: '2025-08',
      },
      {
        text: 'You are shown a pull request and asked whether you would approve it. The coding problem is then short and easy, but there may be only ten minutes left for it.',
        url: post(7232697),
        source: 'A candidate',
        date: '2025-09',
      },
      {
        text: 'The design round was a rate limiter for at least two candidates, with questions about what happens when a part fails.',
        url: post(7455878),
        source: 'A candidate for software engineer 2, offer',
        date: '2026-01',
      },
    ],
  },
  {
    name: 'LinkedIn',
    format: [
      {
        text: 'A phone interview with two problems, then two coding rounds of two problems each, a talk about a project of yours, system design and the hiring manager.',
        url: post(6957300),
        source: 'A candidate with two years of experience',
        date: '2025-07',
      },
      {
        text: 'At staff level the shape is similar: two coding rounds, system design, and a round on how you work with others.',
        url: post(6858262),
        source: 'A candidate for staff engineer',
        date: '2025-06',
      },
    ],
  },
  {
    name: 'Meta',
    format: [
      {
        text: 'Two problems in a 45-minute phone interview, and again in the coding round. That leaves under 20 minutes for each, so practise well-known problems until they come quickly.',
        url: post(7357112),
        source: 'A candidate, Bengaluru',
        date: '2025-10',
      },
      {
        text: 'Since October 2025 one of the two onsite coding rounds is done with an AI assistant, in a project with several files that you haven’t seen before. The other is still without AI.',
        url: 'https://www.hellointerview.com/blog/meta-ai-enabled-coding',
        source: 'Hello Interview, from talks with candidates',
        date: '2026-02',
      },
      {
        text: 'In the onsite coding rounds you can’t run your code, so get used to checking it by hand with an example.',
        url: post(6391263),
        source: 'A candidate for E4',
        date: '2025-02',
      },
      {
        text: 'A coding assessment in four stages and a questionnaire about how you work can come before the phone interview.',
        url: post(7352680),
        source: 'A candidate for E4',
        date: '2025-11',
      },
    ],
  },
  {
    name: 'Microsoft',
    format: [
      {
        text: 'Online assessment with two problems, then coding, class design and system design, often all on one day. A last talk with a senior manager can include coding too.',
        url: post(7769548),
        source: 'A candidate for SDE II, India',
        date: '2026-04',
      },
      {
        text: 'In the coding round they had an hour for two medium problems. The code had to run, with test cases they wrote themselves.',
        url: post(7518104),
        source: 'A candidate for SDE II who was selected',
        date: '2026-01',
      },
      {
        text: 'One design round was done with AI. The interviewer looked at how they wrote prompts and judged the answers.',
        url: post(8462091),
        source: 'A candidate for SDE II, Windows team',
        date: '2026-08',
      },
    ],
  },
  {
    name: 'Netflix',
    format: [
      {
        text: 'Each team runs its own interviews: a call with the manager, a coding interview of 45 to 60 minutes, then a long onsite of about eight interviews. Most are about system design, then behaviour, then coding.',
        url: 'https://interviewing.io/guides/hiring-process/netflix',
        source: 'interviewing.io’s guide',
        date: '2026-12',
      },
      {
        text: 'Some teams ask no LeetCode-style problems. Others ask medium ones with a practical twist.',
        url: 'https://interviewing.io/guides/hiring-process/netflix',
        source: 'interviewing.io’s guide',
        date: '2026-12',
      },
    ],
  },
  {
    name: 'Nvidia',
    format: [
      {
        text: 'Very different from team to team. This one had string problems in C++ without the standard library, and a hash map written from nothing.',
        url: post(7542688),
        source: 'A candidate for senior engineer',
        date: '2026-02',
      },
      {
        text: 'A design screen and a coding screen, then the manager, behavioural questions, class design, a review of Python code and one medium problem.',
        url: post(7820756),
        source: 'A candidate for senior engineer',
        date: '2026-04',
      },
    ],
  },
  {
    name: 'Oracle',
    format: [
      {
        text: 'In the cloud teams: a screen with two coding problems, then four or five rounds that mix coding, design and your own projects. One interviewer comes from another team.',
        url: post(6814795),
        source: 'A candidate for IC3',
        date: '2025-06',
      },
      {
        text: 'Every round had behavioural questions like Amazon’s.',
        url: post(7132898),
        source: 'A candidate for IC3, US',
        date: '2025-08',
      },
      {
        text: 'A networking team also asked how you would find where a packet gets lost. Read up on what the team does.',
        url: post(7523859),
        source: 'A candidate for IC3',
        date: '2026-01',
      },
    ],
  },
  {
    name: 'Salesforce',
    format: [
      {
        text: 'An assessment with two medium problems in 75 minutes, a screening interview with two more, then two coding interviews and the hiring manager on one day.',
        url: post(8373008),
        source: 'A candidate for MTS who got the offer',
        date: '2026-06',
      },
      {
        text: 'Class design can come up for MTS even when the recruiter says it won’t. This candidate had to design a board game.',
        url: post(8508596),
        source: 'A candidate for MTS',
        date: '2026-08',
      },
      {
        text: 'For SMTS: the assessment, coding with a long look at one of your projects, system design, and the manager with class design.',
        url: post(8286427),
        source: 'A candidate for SMTS',
        date: '2026-05',
      },
    ],
  },
  {
    name: 'Stripe',
    format: [
      {
        text: 'The screen is one long, practical problem in several parts, not a LeetCode problem. Later rounds have you work in an existing code base and find a bug in one.',
        url: post(8597814),
        source: 'A candidate',
        date: '2026-11',
      },
      {
        text: 'One round is programming with AI tools, which you are allowed to use.',
        url: post(8597814),
        source: 'A candidate',
        date: '2026-11',
      },
      {
        text: 'The parts build on each other and speed matters: solving two of three in an hour wasn’t enough.',
        url: post(7499635),
        source: 'A new graduate, India',
        date: '2026-01',
      },
    ],
  },
  {
    name: 'TikTok',
    format: [
      {
        text: 'Interviews of an hour by video, planned one at a time and about a week apart: coding, system design and behavioural questions.',
        url: post(6802671),
        source: 'A candidate',
        date: '2025-06',
      },
      {
        text: 'The assessment for graduates had four problems in 70 minutes. The first two were easy.',
        url: post(7123217),
        source: 'A candidate, Sydney',
        date: '2025-08',
      },
    ],
  },
  {
    name: 'Two Sigma',
    format: [
      {
        text: 'They want you to think and ask before you write code, and to weigh memory and speed. Hints are given, and taking them is fine.',
        url: 'https://www.twosigma.com/careers/interviewing-for-software-engineering/',
        source: 'Two Sigma’s own guide',
        date: '2026-12',
      },
    ],
  },
  {
    name: 'Uber',
    format: [
      {
        text: 'An assessment, a phone interview with one problem, then coding, system design, the hiring manager, and a round where you build a small program that has to run and handle several threads.',
        url: post(7498134),
        source: 'A candidate for SDE II',
        date: '2026-01',
      },
    ],
  },
];
