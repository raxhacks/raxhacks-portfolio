// Work history, newest first. Edit here.

export type Job = {
    company: string;
    role: string;
    year: string;
    // Shown when the job is expanded.
    period?: string;
    location?: string;
    highlights?: string[];
};

export const experience: Job[] = [
    {
        company: "Bloomberg",
        role: "Software Engineer",
        year: "2026",
        period: "February 2026 to now",
        location: "New York",
        highlights: [
            "Built an engineering-wide SLO maturity analysis pipeline in Python and GraphQL, the baseline for standardizing SLO thresholds across teams.",
            "Implemented RED monitoring with Python and Kafka for the real-time health signal platform, reaching 99.99% uptime.",
            "Optimized distributed workflow monitoring in C++, Python and Kafka: 50B+ logs a day, with the latency SLO raised from 90% to 99.9%.",
        ],
    },
    {
        company: "Microsoft",
        role: "Software Engineer Intern",
        year: "2025",
        period: "February to August 2025",
        location: "Remote from Mexico, team in Redmond",
        highlights: [
            "Built end-to-end ETL pipelines with Synapse, Python, Kusto and Grafana for observability data across Storage Fabric services.",
            "Automated log and metric preprocessing for an AI model's training and inference, turning about 6 hours of manual work into an 8-minute pipeline.",
            "Wrote a C#/.NET deployment pipeline for Kusto queries, functions and Synapse workspaces, removing every manual deployment step.",
        ],
    },
    {
        company: "Oracle",
        role: "Software Engineer Intern",
        year: "2024",
        period: "July 2024 to January 2025",
        location: "Zapopan, Jalisco",
        highlights: [
            "Deployed a cloud-native Kubernetes environment for 20+ engineers, cutting onboarding and configuration time by 60%.",
            "Designed a Java/Spring Boot validation system for 5G session metrics: 7M+ sessions a day at 99% accuracy.",
            "Improved a Java/Spring Boot logging system with backoff retries and richer metadata, cutting 5G troubleshooting time by 80% across 5B+ logs a year.",
        ],
    },
];
