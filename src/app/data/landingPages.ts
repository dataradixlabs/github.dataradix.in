export interface LandingPageData {
  slug: string;
  category: 'technology' | 'industry' | 'careers' | 'corporate';
  title: string;
  tagline: string;
  badge: string;
  description: string;
  highlights: string[];
  metrics: { label: string; value: string }[];
  sections: {
    heading: string;
    description: string;
    items?: string[];
  }[];
  ctaText: string;
  ctaLink: string;
}

export const LANDING_PAGES_REGISTRY: Record<string, LandingPageData> = {
  // 1. Tech Hubs
  'scala-development': {
    slug: 'scala-development',
    category: 'technology',
    title: 'Enterprise Scala Development',
    tagline: 'High-Throughput, Type-Safe Distributed Systems with Scala 3',
    badge: 'Core Technology Specialization',
    description: 'We build resilient, purely functional, and zero-allocation enterprise microservices using Scala 3, Typelevel Cats Effect, ZIO, and Apache Pekko. Designed for workloads demanding sub-millisecond tail latencies and deterministic concurrency.',
    highlights: [
      'Pure Functional Architecture (Cats Effect 3, FS2, Http4s, Tapir)',
      'ZIO 2 Concurrency with Fiber Runtimes & Software Transactional Memory',
      'Akka & Apache Pekko Actor Systems with Distributed Cluster Sharding',
      'Scala 3 Metaprogramming, Inlines, Quotes & Typelevel Context Functions',
      'Zero-Loss Event Streaming with Kafka Reactive Streams & Alpakka'
    ],
    metrics: [
      { label: 'Throughput Lift', value: '10x' },
      { label: 'p99 Tail Latency', value: '< 2ms' },
      { label: 'Production Uptime', value: '99.999%' }
    ],
    sections: [
      {
        heading: 'Why Global Leaders Build with Scala at DataRadix',
        description: 'Scala combines object-oriented design with pure functional programming to eliminate entire classes of concurrency bugs and runtime exceptions before production deployment.',
        items: [
          'Compile-Time Correctness: Mathematical type safety eliminates NullPointerExceptions and data race conditions.',
          'Lightweight Fiber Concurrency: Run hundreds of thousands of concurrent fibers per server node without OS thread starvation.',
          'Seamless JVM Ecosystem Interop: Integrate effortlessly with established enterprise Java libraries, Kafka drivers, and cloud storage.'
        ]
      },
      {
        heading: 'Production Architectural Capabilities',
        description: 'From low-latency banking ledgers to high-speed vehicle telemetry ingestion platforms, our Scala engineering squads design fault-tolerant topologies with automated backpressure and zero downtime.'
      }
    ],
    ctaText: 'Schedule a Scala Architecture Consultation',
    ctaLink: '/contact'
  },
  'hire-scala-developers': {
    slug: 'hire-scala-developers',
    category: 'technology',
    title: 'Hire Senior Scala Developers',
    tagline: 'Elite Scala 3, Akka, ZIO & Cats Effect Engineers Deployed in Days',
    badge: 'Staff Augmentation & Dedicated Squads',
    description: 'Scale your engineering squads rapidly with senior Scala architects and distributed systems engineers vetted for production rigor, functional domain modeling, and high-concurrency problem solving.',
    highlights: [
      'Top 2% Vetted Senior & Lead Scala Engineers',
      'Deep Expertise in Akka, Pekko, ZIO, Cats Effect, and Spark',
      'Direct Team Integration Across US, UK, and European Time Zones',
      'Flexible Models: Dedicated Squads, Staff Augmentation, or Tech Advisory',
      'Strict Zero-Downtime and Clean Code Delivery Standards'
    ],
    metrics: [
      { label: 'Onboarding Speed', value: '< 5 Days' },
      { label: 'Client Retention', value: '98%' },
      { label: 'Average Experience', value: '7+ Years' }
    ],
    sections: [
      {
        heading: 'Rigorous Technical Vetting & Engineering Mastery',
        description: 'Every DataRadix Scala developer undergoes intensive hands-on evaluations spanning distributed consensus, thread memory modeling, asynchronous IO backpressure, and JVM garbage collection tuning.',
        items: [
          'Functional Paradigm Fluency: Verified mastery of purely functional effect systems and tagless final architectures.',
          'Real-World Concurrency: Battle-tested in actor clustering, split-brain resolution, and event-sourced persistence.',
          'Enterprise Pragmatism: Balancing mathematical elegance with maintainable, well-documented production delivery.'
        ]
      }
    ],
    ctaText: 'Hire Senior Scala Engineers Now',
    ctaLink: '/contact'
  },
  'akka-scala-solutions': {
    slug: 'akka-scala-solutions',
    category: 'technology',
    title: 'Akka & Pekko Distributed Solutions',
    tagline: 'Elastic, Self-Healing Actor Clustering & Event Sourcing at Scale',
    badge: 'Distributed Systems & Reactive Architecture',
    description: 'Architecting high-frequency, resilient actor clusters and distributed data systems with the Akka Toolkit and Apache Pekko. We specialize in cluster sharding, distributed CQRS, and zero-downtime framework migrations.',
    highlights: [
      'Akka Cluster Sharding & Distributed State Coordination',
      'Event Sourcing & CQRS with Akka Persistence & JDBC/Cassandra Journals',
      'Apache Pekko Cloud Native Upgrades & Smooth License Transitions',
      'High-Throughput Reactive Streams with Alpakka Connectors',
      'Deterministic Split-Brain Resolvers & Kubernetes Lease Locks'
    ],
    metrics: [
      { label: 'Concurrent Entities', value: '1M+' },
      { label: 'Partition Recovery', value: '< 500ms' },
      { label: 'Network Efficiency', value: '3.8x' }
    ],
    sections: [
      {
        heading: 'Actor-Based Concurrency for Extreme Throughput',
        description: 'Traditional database-locked transactions choke under peak loads. By sharding stateful actors in-memory across distributed cluster nodes, Akka delivers lock-free, asynchronous execution with microsecond state access.',
        items: [
          'Stateful In-Memory Entities: Eliminate round-trip relational database bottlenecks during transaction execution.',
          'Event-Driven Durability: Append-only event journaling guarantees complete audit trails and instantaneous replay capabilities.',
          'Location Transparency: Scale workloads dynamically across multi-node Kubernetes clusters without code refactoring.'
        ]
      }
    ],
    ctaText: 'Discuss Your Akka Architecture',
    ctaLink: '/contact'
  },
  'rust-development': {
    slug: 'rust-development',
    category: 'technology',
    title: 'High-Performance Rust Systems Engineering',
    tagline: 'Memory-Safe, Ultra-Low Latency Backends and WebAssembly Runtimes',
    badge: 'Systems Programming & Bare-Metal Performance',
    description: 'We develop mission-critical systems in Rust, delivering bare-metal speed, zero-cost abstractions, and guaranteed memory safety without garbage collection overhead.',
    highlights: [
      'High-Throughput Async Networking with Tokio, Axum, and Actix-web',
      'Zero-GC Real-Time Trading Engines & Network Microservices',
      'WebAssembly (WASM) Plugins for Edge Compute & Browser Acceleration',
      'Embedded Systems & Hardware-Near Daemon Architecture',
      'Safe FFI Bridges Integrating Rust into Legacy Java and Python Systems'
    ],
    metrics: [
      { label: 'GC Pause Time', value: '0 ms' },
      { label: 'Memory Footprint', value: '-75%' },
      { label: 'Raw IO Speed', value: 'Near C/C++' }
    ],
    sections: [
      {
        heading: 'Why High-Stakes Platforms Choose Rust',
        description: 'Rust guarantees spatial and temporal memory safety at compile time through its strict ownership and borrow checker, ensuring flawless uptime without runtime memory leaks or segfaults.',
        items: [
          'Deterministic Latency: Eliminates unpredictable garbage collection spikes for real-time systems.',
          'Resource Optimization: Dramatically shrinks cloud infrastructure costs by slashing memory consumption.',
          'Unrivaled Security: Prevents buffer overflows, use-after-free, and thread-race vulnerabilities by default.'
        ]
      }
    ],
    ctaText: 'Explore Rust Engineering Solutions',
    ctaLink: '/contact'
  },
  'javascript-development': {
    slug: 'javascript-development',
    category: 'technology',
    title: 'Modern Full-Stack JavaScript & Node.js',
    tagline: 'Scalable Enterprise Applications Powered by Node.js, Next.js & Bun',
    badge: 'Full-Stack Web & Backend Engineering',
    description: 'We build high-velocity full-stack applications with modern JavaScript and TypeScript runtimes, leveraging Next.js 15, Node.js, Fastify, and Bun for modular, event-driven web platforms.',
    highlights: [
      'Next.js 15 & React 19 Server Components Architecture',
      'High-Throughput Microservices with Node.js, Fastify, and Bun',
      'Strict End-to-End Type Safety with TypeScript & Zod Validation',
      'Event-Driven Backends with WebSockets, Socket.IO, and Redis Streams',
      'Cloud-Native Serverless & Edge API Gateway Deployments'
    ],
    metrics: [
      { label: 'Lighthouse Score', value: '98+' },
      { label: 'API Response Time', value: '< 20ms' },
      { label: 'First Contentful Paint', value: '< 0.8s' }
    ],
    sections: [
      {
        heading: 'Engineered for Performance and Developer Velocity',
        description: 'Modern JavaScript platforms unify your frontend and backend ecosystems, reducing cognitive load and maximizing code reuse across the entire engineering pipeline.'
      }
    ],
    ctaText: 'Build Modern Full-Stack Platforms',
    ctaLink: '/contact'
  },
  'svelte-js-development': {
    slug: 'svelte-js-development',
    category: 'technology',
    title: 'High-Performance Svelte & SvelteKit Development',
    tagline: 'Compile-Time Reactivity with Minimal Bundle Size and Zero Virtual DOM',
    badge: 'Modern Reactive UI Architecture',
    description: 'We engineer ultra-lightweight, blazing-fast web applications with Svelte 5 and SvelteKit, shifting the heavy lifting of reactivity from client-side runtimes to compile-time code generation.',
    highlights: [
      'Compile-Time Reactivity with Zero Virtual DOM Overhead',
      'Minimal JavaScript Bundles for Instant Page Loads on Mobile Devices',
      'SvelteKit Full-Stack SSR, Static Pre-Rendering, and Edge APIs',
      'Fine-Grained Signals Architecture for Reactive State Management',
      'Seamless Real-Time Dashboard & Telemetry Visualization'
    ],
    metrics: [
      { label: 'Bundle Size', value: '-60%' },
      { label: 'DOM Update Speed', value: '4x' },
      { label: 'Mobile Time-to-Interactive', value: '< 0.6s' }
    ],
    sections: [
      {
        heading: 'The Power of Compile-Time Web Applications',
        description: 'By compiling components into highly efficient vanilla JavaScript code, Svelte applications execute smoothly on even the most constrained devices without sluggish virtual DOM diffing.'
      }
    ],
    ctaText: 'Build with SvelteKit Today',
    ctaLink: '/contact'
  },

  // 2. Industry Verticals
  'industries': {
    slug: 'industries',
    category: 'industry',
    title: 'Industry Solutions & Domain Engineering',
    tagline: 'Tailored Distributed Systems, AI & Cloud Platforms for Key Verticals',
    badge: 'Industry Verticals Overview',
    description: 'DataRadix partners with forward-thinking enterprises in regulated and mission-critical industries. We bring deep vertical compliance knowledge combined with bleeding-edge distributed engineering.',
    highlights: [
      'FinTech: High-speed ledgers, banking APIs, and fraud detection engines',
      'Healthcare: HIPAA/GDPR-compliant telemedicine and biomedical telemetry',
      'Gaming: Real-time multiplayer backends, tournaments, and casino state machines',
      'Enterprise Logistics: Real-time fleet IoT streaming and predictive maintenance',
      'Retail & E-Commerce: Distributed order management and high-concurrency checkouts'
    ],
    metrics: [
      { label: 'Global Verticals', value: '5+' },
      { label: 'Transactions Processed', value: '$10B+' },
      { label: 'SLA Reliability', value: '99.999%' }
    ],
    sections: [
      {
        heading: 'Engineering Grounded in Domain Precision',
        description: 'We do not believe in one-size-fits-all software. Every architecture we deliver is calibrated to the strict regulatory, throughput, and audit requirements of your industry.'
      }
    ],
    ctaText: 'Explore Your Industry Strategy',
    ctaLink: '/contact'
  },
  'industries/fintech': {
    slug: 'industries/fintech',
    category: 'industry',
    title: 'FinTech Software Engineering & Financial Systems',
    tagline: 'Ultra-Reliable Ledger Engines, Payment Rails & Compliance Platforms',
    badge: 'Banking & Financial Technology',
    description: 'We build institutional-grade financial technology platforms: real-time double-entry ledgers, PCI-DSS payment gateways, automated anti-fraud pipelines, and high-frequency trading backends.',
    highlights: [
      'Immutable Double-Entry Ledger Engines with Event Sourcing',
      'Real-Time Payment Integration (SEPA, Faster Payments, FedNow, Stripe)',
      'Sub-2ms Fraud Detection & Anomaly Screening via Kafka & Spark',
      'Strict PCI-DSS, SOC 2, and Open Banking Regulatory Compliance',
      'High-Speed Core Banking System Modernization without Downtime'
    ],
    metrics: [
      { label: 'Ledger Auditability', value: '100% Immutable' },
      { label: 'Payment Latency', value: '< 20ms' },
      { label: 'Fraud Detection Speed', value: '< 5ms' }
    ],
    sections: [
      {
        heading: 'Zero-Tolerance for Data Loss in Financial Engineering',
        description: 'In fintech, an inconsistent database state means real financial loss. Our architectures employ two-phase commits, distributed consensus, and idempotent message processing to guarantee zero duplicate charges and mathematically verified reconciliation.'
      }
    ],
    ctaText: 'Partner with FinTech Engineering Experts',
    ctaLink: '/contact'
  },
  'industries/healthcare': {
    slug: 'industries/healthcare',
    category: 'industry',
    title: 'Healthcare & Life Sciences Engineering',
    tagline: 'HIPAA-Compliant Telehealth, Biomedical Telemetry & Clinical AI',
    badge: 'Digital Health & Medical Technology',
    description: 'Empowering healthcare organizations with secure, HIPAA-compliant digital health applications, IoMT (Internet of Medical Things) patient data pipelines, and biomedical computer vision.',
    highlights: [
      'HIPAA, HITECH & GDPR Compliant Architectures with Field-Level Encryption',
      'HL7 & FHIR Standard Interoperability Bridges for Electronic Health Records (EHR)',
      'High-Frequency Continuous Patient Monitoring via Medical IoT Telemetry',
      'AI-Powered Computer Vision for Medical Image Analysis and Colony Counting',
      'Ultra-Secure WebRTC Video Consultations and Patient Telehealth Portals'
    ],
    metrics: [
      { label: 'Security Compliance', value: 'HIPAA & SOC 2' },
      { label: 'Data Encryption', value: 'AES-256 GCM' },
      { label: 'Uptime for Critical Care', value: '99.999%' }
    ],
    sections: [
      {
        heading: 'Protecting Sensitive Patient Data at Rest and in Motion',
        description: 'Our digital healthcare platforms enforce strict role-based access control (RBAC), immutable audit logging, and cryptographic field-level encryption for complete patient privacy.'
      }
    ],
    ctaText: 'Consult on Healthcare Systems',
    ctaLink: '/contact'
  },
  'industries/gaming': {
    slug: 'industries/gaming',
    category: 'industry',
    title: 'iGaming, Casino & Multiplayer Game Backends',
    tagline: 'Sub-Millisecond State Machines, Live Tournaments & Real-Time Leaderboards',
    badge: 'Real-Time Gaming & Casino Architecture',
    description: 'We engineer high-concurrency multiplayer game servers, Provably Fair casino game backends, live tournament brackets, and real-time gaming leaderboards supporting millions of concurrent players.',
    highlights: [
      'Low-Latency Multiplayer Game Servers with WebSockets and gRPC',
      'Provably Fair RNG Integration & Regulatory Gaming Compliance (GLI standards)',
      'Real-Time Leaderboard Engines with Redis Sorted Sets & In-Memory Shards',
      'High-Concurrency Casino Slot & Table Game State Machines via Akka Actors',
      'Automated Anti-Cheat, Collusion Detection & Live Risk Management'
    ],
    metrics: [
      { label: 'Concurrent Players', value: '500k+' },
      { label: 'Action Latency', value: '< 8ms' },
      { label: 'Leaderboard Updates', value: 'Sub-second' }
    ],
    sections: [
      {
        heading: 'Battle-Tested Real-Time Gaming Infrastructure',
        description: 'Sudden tournament spikes can crash fragile database-backed leaderboards. We structure gaming platforms using clustered actor state machines and lock-free Redis memory pools to deliver instant payouts and competitive gameplay.'
      }
    ],
    ctaText: 'Build Your Gaming Platform',
    ctaLink: '/contact'
  },

  // 3. Careers & Positions
  'careers': {
    slug: 'careers',
    category: 'careers',
    title: 'Careers at DataRadix',
    tagline: 'Solve Hard Distributed Systems Problems with World-Class Engineers',
    badge: 'Join Our Global Engineering Team',
    description: 'We are a distributed engineering consultancy where top technologists thrive. Work on petabyte-scale streaming pipelines, complex functional compilers, and low-latency financial systems with colleagues who value technical excellence.',
    highlights: [
      '100% Remote-First Culture with True Asynchronous Collaboration',
      'Challenging Projects at the Cutting Edge of Scala, Rust, Kafka, and Cloud',
      'Generous Learning & Conference Stipends (Scalar, Rustikon, StrangeLoop)',
      'Top-Tier Hardware (Max-Spec MacBook Pro or Custom Linux Workstations)',
      'Transparent Career Growth Pathways to Principal Engineer & Architecture'
    ],
    metrics: [
      { label: 'Workplace Flexibility', value: '100% Remote' },
      { label: 'Annual Learning Budget', value: '$2,500' },
      { label: 'Team Global Hubs', value: '12+ Countries' }
    ],
    sections: [
      {
        heading: 'Our Engineering Philosophy',
        description: 'We value deep technical understanding over buzzwords. We read papers, profile memory allocations, benchmark throughput, and ship robust code that stands the test of time.',
        items: [
          'High Autonomy: We hire experienced professionals and give them full ownership of architectural solutions.',
          'No Pointless Meetings: Deep, uninterrupted focus time is our most sacred operational principle.',
          'Continuous Mastery: Internal tech talks, peer code reviews, and open-source contributions are actively encouraged.'
        ]
      }
    ],
    ctaText: 'View Open Roles',
    ctaLink: '#open-roles'
  },
  'join-us/kafka-expert': {
    slug: 'join-us/kafka-expert',
    category: 'careers',
    title: 'Senior Apache Kafka Architect / Expert',
    tagline: 'Lead Petabyte-Scale Real-Time Streaming Initiatives for Global Clients',
    badge: 'Full-Time Remote Position',
    description: 'We are seeking an experienced Apache Kafka Architect to design, tune, and operate mission-critical data streaming platforms across multi-region cloud infrastructures.',
    highlights: [
      'Deep expertise in Apache Kafka internals (KRaft, log compaction, partition rebalances)',
      'Proven experience tuning producer/consumer configs for zero message loss and low latency',
      'Hands-on expertise with Kafka Streams, Flink, and Schema Registry (Avro, Protobuf)',
      'Experience managing Kafka on Kubernetes (Strimzi) and AWS MSK / Confluent Cloud',
      'Strong proficiency in JVM garbage collection tuning and Linux OS socket profiling'
    ],
    metrics: [
      { label: 'Role Level', value: 'Lead / Principal' },
      { label: 'Work Mode', value: 'Remote (Global)' },
      { label: 'Tech Focus', value: 'Kafka & Streaming' }
    ],
    sections: [
      {
        heading: 'What You Will Do',
        description: 'You will advise enterprise clients on multi-datacenter disaster recovery, diagnose subtle consumer lag bottlenecks, and build high-throughput event backbones processing millions of events per second.'
      }
    ],
    ctaText: 'Apply for Kafka Architect Role',
    ctaLink: '/contact'
  },
  'join-us/mid-scala-developer': {
    slug: 'join-us/mid-scala-developer',
    category: 'careers',
    title: 'Mid-Level Scala Developer',
    tagline: 'Build Type-Safe Reactive Microservices with Modern Scala 3 & Cats Effect',
    badge: 'Full-Time Remote Position',
    description: 'Looking for a skilled Scala developer with 3+ years of commercial experience in Scala 2/3, interested in deepening their knowledge of functional programming and distributed actor systems.',
    highlights: [
      'Solid commercial experience with Scala, sbt, and functional programming concepts',
      'Working knowledge of Cats Effect, ZIO, or Akka / Pekko',
      'Familiarity with RESTful / gRPC API design and PostgreSQL / NoSQL databases',
      'Comfortable writing comprehensive unit, integration, and property-based tests',
      'Strong problem-solving skills and eagerness to learn advanced concurrency patterns'
    ],
    metrics: [
      { label: 'Experience Required', value: '3+ Years' },
      { label: 'Work Mode', value: 'Remote' },
      { label: 'Stack', value: 'Scala 3 / FP' }
    ],
    sections: [
      {
        heading: 'Opportunity & Mentorship',
        description: 'Work alongside senior architects who will mentor you in advanced type systems, memory profiling, and high-performance event-driven architectures.'
      }
    ],
    ctaText: 'Apply for Mid-Level Scala Role',
    ctaLink: '/contact'
  },
  'join-us/senior-scala-developer': {
    slug: 'join-us/senior-scala-developer',
    category: 'careers',
    title: 'Senior Scala Distributed Systems Engineer',
    tagline: 'Architect Sub-Millisecond Financial & IoT Microservices in Scala 3',
    badge: 'Full-Time Remote Position',
    description: 'We are hiring a Senior Scala Engineer with 6+ years of distributed backend experience to take ownership of complex client architecture and lead functional programming initiatives.',
    highlights: [
      'Mastery of Scala 3, Typelevel Cats / Cats Effect 3, FS2, or ZIO 2',
      'Deep understanding of distributed consensus, actor clustering, and CQRS patterns',
      'Proven track record optimizing JVM performance, memory footprints, and async pipelines',
      'Experience mentoring mid-level engineers and interfacing with client technical directors',
      'Active contributor to open-source libraries or speaker at technical conferences is a plus'
    ],
    metrics: [
      { label: 'Experience Required', value: '6+ Years' },
      { label: 'Work Mode', value: 'Remote' },
      { label: 'Leadership', value: 'Tech Lead / Squad Lead' }
    ],
    sections: [
      {
        heading: 'High-Impact Technical Leadership',
        description: 'You will own system designs end-to-end, conduct high-standard code reviews, and guarantee that solutions adhere to our highest engineering standards.'
      }
    ],
    ctaText: 'Apply for Senior Scala Role',
    ctaLink: '/contact'
  },

  // 4. Corporate & Capabilities
  'insights': {
    slug: 'insights',
    category: 'corporate',
    title: 'Engineering Insights & Architectural Papers',
    tagline: 'In-Depth Research, System Benchmarks & Technology Perspectives',
    badge: 'Engineering Research & Perspectives',
    description: 'Explore technical whitepapers, real-world distributed system benchmarks, and tactical engineering analyses published by DataRadix architects and software engineers.',
    highlights: [
      'Original JMH Microbenchmarks on JVM, Rust, and Go runtimes',
      'Real-world Cloud Cost Reduction and Infrastructure FinOps Playbooks',
      'Comprehensive Architecture Comparisons (ZIO vs Cats, Kafka vs Pulsar)',
      'Technical Failure Postmortems and Production SRE Lessons Learned'
    ],
    metrics: [
      { label: 'Research Papers', value: '50+' },
      { label: 'Code Examples', value: '100% Open' },
      { label: 'Peer Reviewed', value: 'Yes' }
    ],
    sections: [
      {
        heading: 'Knowledge Grounded in Production Practice',
        description: 'Our insights are drawn directly from running petabyte-scale systems in production, not theoretical marketing materials.'
      }
    ],
    ctaText: 'Explore Research Articles',
    ctaLink: '/blog'
  },
  'technologies': {
    slug: 'technologies',
    category: 'corporate',
    title: 'Our Technology Radar & Engineering Stack',
    tagline: 'The Battle-Tested Languages, Frameworks, and Tools We Trust',
    badge: 'Engineering Radar & Toolchain',
    description: 'A transparent inventory of the programming languages, distributed databases, cloud platforms, and DevOps tooling we leverage to build resilient software.',
    highlights: [
      'Languages: Scala 3, Rust, Java 21-25, TypeScript, Kotlin, Python, Go',
      'Streaming & Data: Apache Kafka, Apache Flink, Apache Spark, Delta Lake, Iceberg',
      'Databases: PostgreSQL, Apache Cassandra, Redis, DuckDB, TigerBeetle',
      'Cloud & Infrastructure: AWS, Google Cloud, Azure, Kubernetes, Terraform, Pulumi',
      'Observability: OpenTelemetry, Grafana Mimir/Loki, Prometheus, Datadog'
    ],
    metrics: [
      { label: 'Supported Tech Stacks', value: '25+' },
      { label: 'Code Quality Standard', value: 'Strict' },
      { label: 'Modernization Readiness', value: '100%' }
    ],
    sections: [
      {
        heading: 'Our Strict Technology Selection Criteria',
        description: 'We choose technologies based on deterministic reliability, community health, maintainability, and resource efficiency.'
      }
    ],
    ctaText: 'Discuss Your Stack Requirements',
    ctaLink: '/contact'
  },
  'what-we-can-do': {
    slug: 'what-we-can-do',
    category: 'corporate',
    title: 'What We Can Do: Capabilities & Solutions',
    tagline: 'End-to-End Distributed Architecture, Cloud Modernization & Squad Delivery',
    badge: 'Core Capabilities Overview',
    description: 'From initial architectural discovery to full-cycle squad execution, DataRadix delivers bespoke software engineering that accelerates time-to-market and minimizes operational risk.',
    highlights: [
      'Architecture Audits & Technical Debt Remediation',
      'Custom Distributed Backend & Microservice Development',
      'Legacy System Modernization (Monolith to Cloud-Native Microservices)',
      'High-Throughput Real-Time Data Streaming & Analytics Platforms',
      'Dedicated Autonomous Engineering Squads'
    ],
    metrics: [
      { label: 'On-Time Delivery', value: '99%' },
      { label: 'Average Client Net Promoter Score (NPS)', value: '88' },
      { label: 'Repeat Enterprise Clients', value: '92%' }
    ],
    sections: [
      {
        heading: 'How We Partner with Engineering Teams',
        description: 'Whether you need specialized architects to solve a crippling database bottleneck or an entire autonomous team to build a new product, we adapt to your organizational model seamlessly.'
      }
    ],
    ctaText: 'Start a Project with Us',
    ctaLink: '/contact'
  },
  'become-partner': {
    slug: 'become-partner',
    category: 'corporate',
    title: 'Partner with DataRadix',
    tagline: 'Strategic Alliances with Technology Vendors, VCs, and System Integrators',
    badge: 'Alliance & Partner Network',
    description: 'We collaborate with cloud providers, venture capital funds, and technology platforms to deliver world-class engineering execution for high-growth portfolio companies.',
    highlights: [
      'VC Portfolio Technical Diligence & Rapid Prototyping',
      'Cloud Partner System Integrations (AWS, GCP, Confluent)',
      'Joint Go-To-Market Solutions & Co-Innovation Initiatives',
      'Dedicated Tier-3 Engineering Support for Enterprise Software Vendors'
    ],
    metrics: [
      { label: 'Strategic Partners', value: '15+' },
      { label: 'Joint Ventures Completed', value: '30+' },
      { label: 'Partner Satisfaction', value: '100%' }
    ],
    sections: [
      {
        heading: 'Mutual Growth through High-Value Engineering',
        description: 'We bring deep implementation expertise to help software vendors drive enterprise adoption and ensure customers extract maximum value from their platform.'
      }
    ],
    ctaText: 'Inquire About Partnerships',
    ctaLink: '/contact'
  },
  'life-at-datatroops': {
    slug: 'life-at-datatroops',
    category: 'corporate',
    title: 'Life at DataRadix (DataTroops Culture)',
    tagline: 'Inside Our Engineering Culture, Team Rhythms & Community Spirit',
    badge: 'Team Culture & Life at DataRadix',
    description: 'Meet the DataTroops! We believe that great software is created by well-rested, highly autonomous engineers who are treated with trust and respect.',
    highlights: [
      'Zero Bureaucracy, Pure Engineering Focus',
      'Annual In-Person Team Retreats & Hackathons in Scenic Destinations',
      'Wellness Days, Flexible Time Off, and Family-First Work Ethic',
      'Active Open-Source Fridays & Sponsorship Program',
      'Culture of Psychological Safety, Honest Blameless Postmortems, and Learning'
    ],
    metrics: [
      { label: 'Employee Glassdoor Rating', value: '4.9 / 5' },
      { label: 'Annual Turnover Rate', value: '< 4%' },
      { label: 'Avg Tenure of Engineers', value: '4.2 Years' }
    ],
    sections: [
      {
        heading: 'Built by Engineers, For Engineers',
        description: 'We reject micro-management and arbitrary time tracking. We judge success by the quality of code shipped and the resilience of systems deployed.'
      }
    ],
    ctaText: 'Explore Opportunities to Join Us',
    ctaLink: '/careers'
  },
  'technical-support': {
    slug: 'technical-support',
    category: 'corporate',
    title: 'Enterprise Technical Support & 24/7 SRE SLAs',
    tagline: 'Round-the-Clock Incident Response, Cluster Monitoring & Tier-3 Support',
    badge: 'Operational Resilience & Support',
    description: 'Ensure business continuity with dedicated SRE and distributed systems engineers monitoring your production clusters 24/7/365 with contractual response SLAs.',
    highlights: [
      'Guaranteed 15-Minute Critical Incident (P1) Response Time',
      'Proactive Cluster Health Monitoring (Kafka, Kubernetes, Cassandra)',
      'Automated Runbook Execution & Root-Cause Failure Analysis',
      'Scheduled Disaster Recovery Drills & Multi-Region Failover Drills',
      'Dedicated Private Slack Channel with Named Principal Engineers'
    ],
    metrics: [
      { label: 'P1 Response Time SLA', value: '< 15 Mins' },
      { label: 'Customer Availability SLA', value: '99.99%' },
      { label: 'Yearly Incidents Resolved', value: '100%' }
    ],
    sections: [
      {
        heading: 'Mission-Critical Peace of Mind',
        description: 'When production faces unexpected network partitions or storage degradation at 3 AM, our distributed systems specialists are already on the bridge diagnosing and remediating the issue.'
      }
    ],
    ctaText: 'Request Technical Support Details',
    ctaLink: '/contact'
  }
};
