---
name: external-social-blindspot-strategy
description: External social-data research and strategy workflow for Reddit, Instagram, and similar public social sources. Use when Codex needs to collect or analyze outside social-media opinion, label and classify posts/comments, extract customer pains, sentiment, themes, blind spots, competitive signals, unmet needs, or produce strategy recommendations that challenge a team's internal assumptions. Also use when asked to explain the relationship between a data pipeline requirement and an AI strategy/insight requirement.
---

# External Social Blindspot Strategy

## Purpose

Use this skill to turn external social data into strategy that exposes what the team may have missed. The work is not complete when it summarizes sentiment; it is complete when it shows evidence-backed blind spots, explains why internal assumptions may be incomplete, and recommends concrete strategic moves.

The two requirements are linked:

- Requirement 1 is the evidence engine: collect, label, classify, analyze, and synthesize outside social data.
- Requirement 2 is the value standard: use that evidence to produce insights and strategies the team did not think of or did not fully cover.

Treat Requirement 2 as the acceptance criterion for Requirement 1.

## Operating Principles

- Prefer real external evidence over generic market reasoning.
- Preserve traceability from every strategic claim back to source examples, counts, clusters, or direct observations.
- Separate what the data says from what is inferred.
- Hunt for contradictions, edge cases, minority-but-intense signals, and repeated complaints that do not appear in the team's stated assumptions.
- Do not overclaim from weak, tiny, or biased samples. Mark confidence clearly.
- When source access is unavailable, produce a research plan, taxonomy, and analysis template; do not pretend data was collected.
- Respect platform terms, privacy, and access limits. Use public data or user-provided exports unless the user explicitly provides lawful access.

## Quick Start

1. Clarify the strategic object: brand, product, category, campaign, audience, geography, time range, competitors, and known team assumptions.
2. Build or ingest the dataset from Reddit, Instagram, reviews, forums, comments, or exported CSV/JSON files.
3. Normalize each item into an evidence ledger with source, date, author/public handle if allowed, URL or source id, text/media description, engagement, and context.
4. Label each item for sentiment, pain, desire, use case, persona, purchase stage, competitor mention, severity, novelty, and strategy relevance.
5. Cluster labels into themes, subthemes, user jobs, objections, expectations, and opportunity areas.
6. Identify blind spots by comparing external signals against the team's assumptions, roadmap, messaging, or prior hypotheses.
7. Produce insights, strategy, risk notes, and experiments with evidence strength and recommended next actions.

For final report structure and quality checks, read `references/output-framework.md`.

## Inputs To Request Or Infer

Request only missing inputs that materially affect the work. If the user wants speed, proceed with explicit assumptions.

Useful inputs:

- Target: company, product, category, feature, campaign, or customer segment.
- Sources: Reddit subreddits/searches, Instagram profiles/hashtags/comments, competitor accounts, review sites, or user-provided files.
- Time range: default to the most recent 30-90 days when not specified.
- Geography/language: default to the user's stated market if given.
- Internal view: assumptions, strategy notes, roadmap, positioning, target personas, sales objections, or "what the team already believes."
- Output use: product roadmap, marketing strategy, positioning, customer support, investor memo, sales enablement, or executive decision.

If internal assumptions are not provided, reconstruct likely assumptions from the product/category and clearly label them as inferred assumptions.

## Evidence Ledger Schema

Use a table or structured dataset. Minimum fields:

| Field | Meaning |
| --- | --- |
| `source` | Reddit, Instagram, review site, forum, user file, etc. |
| `source_location` | Subreddit, hashtag, profile, thread, search query, or file name |
| `date` | Post/comment date if available |
| `url_or_id` | Link, platform id, row id, or stable source reference |
| `text_or_summary` | Original text excerpt or concise media/comment summary |
| `engagement` | Upvotes, comments, likes, replies, shares, or unavailable |
| `actor_type` | User, buyer, creator, competitor, support, employee, unknown |
| `sentiment` | Positive, negative, mixed, neutral |
| `emotion` | Frustration, delight, anxiety, skepticism, urgency, confusion, aspiration, etc. |
| `topic` | Main theme |
| `subtopic` | More specific issue or desire |
| `pain_or_desire` | Concrete need, complaint, wish, workaround, or motivation |
| `severity` | Low, medium, high, critical |
| `novelty` | Known, under-covered, surprising, contradiction |
| `competitor_signal` | Competitor mentioned, compared, praised, criticized, or none |
| `strategy_relevance` | Product, marketing, sales, support, pricing, brand, community, risk |
| `evidence_note` | Why this row matters |

## Labeling Taxonomy

Apply labels consistently, then revise the taxonomy if early data reveals better categories.

Sentiment:

- Positive: clear praise, advocacy, satisfaction, or recommendation.
- Negative: complaint, churn intent, distrust, disappointment, fear, or refusal.
- Mixed: meaningful pros and cons in the same item.
- Neutral: factual mention without clear attitude.

Blindspot novelty:

- Known: aligns with team assumptions or existing strategy.
- Under-covered: known topic, but data shows deeper frequency, severity, or different user language.
- Surprising: a new issue, desire, use case, or segment not represented in the internal view.
- Contradiction: external data conflicts with what the team believes or says.

Opportunity type:

- Product gap: missing feature, poor UX, workflow friction, reliability issue.
- Messaging gap: users use different language, value different outcomes, or misunderstand the offer.
- Segment gap: unexpected persona, community, geography, or use case.
- Trust gap: skepticism, safety, privacy, credibility, proof, or support concerns.
- Competitive opening: competitor weakness, comparison pattern, switching trigger.
- Pricing/package gap: perceived value, willingness to pay, bundle mismatch.
- Community/content gap: recurring questions, tutorials, influencer narratives, memes, or cultural framing.

Evidence strength:

- Strong: repeated across sources or high-engagement examples, with clear pattern and strategic relevance.
- Medium: repeated in one source or credible but narrower evidence.
- Weak: isolated signal, ambiguous source, small sample, or low relevance.

## Analysis Workflow

### 1. Frame The Strategic Question

Rewrite the task as one decision question:

- "What does the market know that the team is not fully seeing?"
- "Which external signals should change product, positioning, marketing, or sales strategy?"
- "Where do Reddit/Instagram users reveal unmet needs, objections, or competitor openings?"

List internal assumptions separately from external observations.

### 2. Collect Or Ingest Data

Use available tools or user-provided exports. For live collection, document:

- Search queries, hashtags, subreddits, accounts, competitor names, and filters.
- Time window.
- Inclusion and exclusion criteria.
- Sample size by source.
- Known bias, missing data, or platform limitations.

For Reddit, prioritize long-form posts, comments with concrete experience, comparison threads, troubleshooting threads, recommendation requests, and high-disagreement discussions.

For Instagram, prioritize comments, creator captions, user-generated content, complaints under brand/competitor posts, hashtag communities, repeated questions, and saves/shares when available.

### 3. Normalize And Deduplicate

Merge duplicates, remove spam/ads when appropriate, and retain enough original wording to preserve user language. Keep platform-specific engagement metrics as directional signals, not absolute truth.

### 4. Label And Classify

Classify at the item level first, then aggregate. Avoid skipping directly to themes because blind spots often live in small but sharp examples.

Required classification outputs:

- Sentiment distribution.
- Top pains and desires.
- Theme clusters with representative examples.
- Persona or segment clues.
- Competitor comparison patterns.
- High-intensity minority signals.
- Contradictions against internal assumptions.

### 5. Extract Blind Spots

A blind spot must satisfy at least two of these:

- External users repeatedly mention it, but the internal view does not.
- External language differs from team language in a way that would affect positioning.
- A small group expresses high urgency or willingness to switch/pay.
- Users solve around the product/category with workarounds.
- Competitor praise or criticism points to a strategic opening.
- The data contradicts team assumptions about audience, use case, channel, objection, or value driver.

For each blind spot, state:

- What the team likely believes.
- What the outside signal shows.
- Why the gap matters.
- Evidence strength.
- Recommended response.

### 6. Turn Insights Into Strategy

Do not stop at observations. Convert blind spots into strategic options:

- Product: roadmap changes, UX fixes, feature bets, research tasks.
- Marketing: positioning, messaging, proof points, creator/community angles, content themes.
- Sales: objection handling, buyer triggers, competitor battlecards.
- Support/community: FAQ, onboarding, education, trust-building.
- Experimentation: fast tests, expected signal, success metric, owner, risk.

Each recommendation must include:

- Evidence basis.
- Strategic logic.
- Action.
- Expected impact.
- Confidence.
- Test or next validation step.

## Relationship Between The Two Requirements

When the user asks about the relationship between the "external data workflow" requirement and the "AI strategy nobody thought of" requirement, answer:

- The data workflow is the means.
- Blindspot-aware strategy is the end.
- The pipeline creates reliable evidence; the strategy layer compares that evidence with internal beliefs to find missing, partial, or wrong assumptions.
- Without the strategy layer, the workflow becomes reporting.
- Without the evidence workflow, the strategy becomes generic brainstorming.
- The complete skill is therefore an evidence-to-blindspot-to-strategy system.

Use this relationship to prioritize work: every collection, label, and chart should help produce a better strategic judgment.

## Output Requirements

Always include:

- Scope and data basis.
- Method and source limitations.
- Executive answer.
- Evidence map.
- Theme and sentiment analysis.
- Blind spots.
- Strategies and experiments.
- Risks, uncertainty, and validation needs.

Read `references/output-framework.md` before producing a final deliverable, especially for the report skeleton and quality gates.

## Quality Gates

Before finalizing, check:

- Does every major recommendation trace back to evidence?
- Is at least one insight genuinely non-obvious, contrarian, under-covered, or more specific than "users want better quality/pricing/service"?
- Are weak signals labeled as weak?
- Are platform biases named?
- Are team assumptions separated from external observations?
- Are next actions testable?
- Is the final strategy specific enough that a team could assign owners and run experiments?

If the answer to any item is no, revise before delivering.
