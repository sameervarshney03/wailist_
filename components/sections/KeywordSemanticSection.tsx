'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { ArrowDown, Search } from 'lucide-react';
import { KEYWORD_SEMANTIC_CONTENT } from '@/data/capabilities';
import type { QuestionId, SearchDemoQuestion } from '@/data/searchDemo';
import { BorderGlow } from '@/components/ui/BorderGlow';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ComparisonExample {
  literalSnippet: Array<{ text: string; hit?: boolean }>;
  literalNote: string;
  semanticSnippet: Array<{ text: string; hit?: boolean }>;
  semanticNote: string;
  unifiedSummary: string;
  unifiedSource: string;
}

const COMPARISON_BY_QUERY: Record<QuestionId, ComparisonExample> = {
  'vector-db': {
    literalSnippet: [
      { text: '…' },
      { text: 'vector databases', hit: true },
      { text: ' persist dense numeric ' },
      { text: 'embeddings', hit: true },
      { text: ' alongside document IDs and payload metadata to ' },
      { text: 'store', hit: true },
      { text: ' high-dimensional features…' },
    ],
    literalNote: 'Exact terms matched in titles, headings, and indexed slices.',
    semanticSnippet: [
      { text: '…' },
      { text: 'HNSW graphs organize nearby meanings', hit: true },
      { text: ' into clusters so ' },
      { text: 'conceptually related items', hit: true },
      { text: ' are found without scanning every record…' },
    ],
    semanticNote: 'Meaning aligned even when words like “store” or “embeddings” do not appear.',
    unifiedSummary:
      'Hybrid retrieval ranks passages containing exact storage terminology alongside architectural explanations of HNSW and IVF indexing.',
    unifiedSource: 'example.org/embeddings-storage + example.net/vector-indexes',
  },
  'agent-search': {
    literalSnippet: [
      { text: '…when an ' },
      { text: 'AI agent', hit: true },
      { text: ' calls a ' },
      { text: 'search', hit: true },
      { text: ' tool against the ' },
      { text: 'web', hit: true },
      { text: ', it submits a focused query string…' },
    ],
    literalNote: 'Exact query words matched inside engineering documentation.',
    semanticSnippet: [
      { text: '…stripping scripts and banners ' },
      { text: 'preserves model context budget', hit: true },
      { text: ' and carries ' },
      { text: 'verifiable source provenance', hit: true },
      { text: ' into each reasoning step…' },
    ],
    semanticNote: 'Surfaces context-hygiene and grounding principles related to the agent workflow.',
    unifiedSummary:
      'Combines tool-calling invocation guides with structured passage extraction principles so agents receive clean, citable context.',
    unifiedSource: 'example.org/agent-tool-calling + example.net/retrieval-for-agents',
  },
  'sql-nosql': {
    literalSnippet: [
      { text: '…comparing ' },
      { text: 'SQL', hit: true },
      { text: ' tables against ' },
      { text: 'NoSQL', hit: true },
      { text: ' stores clarifies the ' },
      { text: 'difference', hit: true },
      { text: ' in query flexibility…' },
    ],
    literalNote: 'Literal matches locate direct comparison tables and definitions.',
    semanticSnippet: [
      { text: '…choosing between ' },
      { text: 'strict transactional integrity', hit: true },
      { text: ' and ' },
      { text: 'horizontal schema agility', hit: true },
      { text: ' depends on evolving workload shapes…' },
    ],
    semanticNote: 'Captures architectural tradeoffs even without repeating “SQL” or “NoSQL”.',
    unifiedSummary:
      'Pairs concrete table-vs-document definitions with workload decision guidance to answer comparative questions clearly.',
    unifiedSource: 'example.org/relational-foundations + example.com/choosing-data-stores',
  },
  'semantic-search': {
    literalSnippet: [
      { text: '…' },
      { text: 'semantic search', hit: true },
      { text: ' pipelines blend lexical scoring to ' },
      { text: 'understand', hit: true },
      { text: ' user ' },
      { text: 'meaning', hit: true },
      { text: ' accurately…' },
    ],
    literalNote: 'Keeps technical terminology and exact phrases anchored.',
    semanticSnippet: [
      { text: '…encoders map phrases into ' },
      { text: 'continuous geometric space', hit: true },
      { text: ' so ' },
      { text: 'similar ideas cluster closely', hit: true },
      { text: ' regardless of exact spelling…' },
    ],
    semanticNote: 'Connects natural intent to underlying representation geometry.',
    unifiedSummary:
      'Merges exact lexical anchors with embedding-space proximity to surface explanations that match both wording and intent.',
    unifiedSource: 'example.org/meaning-vectors + example.net/hybrid-ranking',
  },
};

interface KeywordSemanticSectionProps {
  question?: SearchDemoQuestion;
}

export function KeywordSemanticSection({ question }: KeywordSemanticSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  const glowColors: [string, string, string] = isLight
    ? ['#2563eb', '#60a5fa', '#818cf8']
    : ['#3b82f6', '#38bdf8', '#818cf8'];

  const { heading, subhead, left, right, center } = KEYWORD_SEMANTIC_CONTENT;

  const activeQueryId: QuestionId = question?.id ?? 'vector-db';
  const activeQueryText =
    question?.question ?? 'How do vector databases store embeddings?';
  const comparison = useMemo(
    () => COMPARISON_BY_QUERY[activeQueryId],
    [activeQueryId]
  );

  // Reversible scroll-driven convergence: passages highlight, connecting lines draw, unified result reveals
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    let ctx: { revert: () => void } | null = null;
    let mounted = true;

    const setup = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (!mounted) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const lines = gsap.utils.toArray<SVGGeometryElement>('.ks-merge-line');
        lines.forEach((line) => {
          const len = typeof line.getTotalLength === 'function' ? line.getTotalLength() : 160;
          gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: '.ks-workspace',
            start: 'top 80%',
            end: 'bottom 58%',
            scrub: 0.55,
          },
        });

        // Subtle left-to-right mask reveal of both panes
        tl.fromTo(
          '.ks-pane-left',
          { opacity: 0.45, x: -24, y: -6 },
          { opacity: 1, x: 0, y: 0, duration: 0.35, ease: 'power2.out' },
          0
        )
          .fromTo(
            '.ks-pane-right',
            { opacity: 0.45, x: 24, y: -6 },
            { opacity: 1, x: 0, y: 0, duration: 0.35, ease: 'power2.out' },
            0
          )
          // Highlights wipe smoothly left-to-right
          .fromTo(
            '.ks-kw-mark',
            { backgroundSize: '0% 100%' },
            { backgroundSize: '100% 100%', stagger: 0.06, duration: 0.3, ease: 'power2.out' },
            0.12
          )
          .fromTo(
            '.ks-sem-mark',
            { backgroundSize: '0% 100%' },
            { backgroundSize: '100% 100%', stagger: 0.06, duration: 0.3, ease: 'power2.out' },
            0.18
          )
          // Thin connecting lines draw down from both halves
          .to(
            '.ks-merge-line',
            { strokeDashoffset: 0, duration: 0.32, ease: 'power2.inOut' },
            0.42
          )
          // Both excerpts nudge subtly toward the unified result area
          .to(
            '.ks-pane-excerpt-left',
            { y: 6, duration: 0.28, ease: 'power2.out' },
            0.48
          )
          .to(
            '.ks-pane-excerpt-right',
            { y: 6, duration: 0.28, ease: 'power2.out' },
            0.48
          )
          // Unified result row reveals cleanly via mask wipe
          .fromTo(
            '.ks-unified-result',
            { opacity: 0.2, y: 18, clipPath: 'inset(0% 0% 40% 0%)' },
            {
              opacity: 1,
              y: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.36,
              ease: 'power2.out',
            },
            0.58
          );
      }, el);
    };

    setup();

    return () => {
      mounted = false;
      ctx?.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="our-approach"
      ref={sectionRef}
      aria-label="Keyword Search and Semantic Search Comparison"
      className="relative scroll-mt-24 overflow-x-clip border-t border-[var(--border)] bg-[var(--background)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
            {heading}
          </h2>
          <p className="mt-4 max-w-[60ch] font-body text-[length:var(--fs-body)] leading-[1.6] text-[var(--foreground-secondary)]">
            {subhead}
          </p>
        </div>

        {/* Wide Split-Screen Glass Workspace */}
        <div className="ks-workspace mt-12 sm:mt-14">
          <BorderGlow
            edgeSensitivity={30}
            glowColor="217 91 60"
            borderRadius={28}
            glowRadius={40}
            glowIntensity={0.95}
            coneSpread={25}
            animated={false}
            colors={glowColors}
          >
            <div className="glass-optical overflow-hidden rounded-[28px]">
              {/* Top Query Header Strip */}
              <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-8 sm:py-5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Search className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="min-w-0 flex-1 font-body text-[16px] font-medium text-[var(--foreground)] sm:text-[18px]">
                  {activeQueryText}
                </p>
                <span className="font-mono text-[13px] text-[var(--foreground-muted)]">
                  Example query
                </span>
              </div>

              {/* Split-Screen Balanced Areas */}
              <div className="grid grid-cols-1 divide-y divide-[var(--border)] md:grid-cols-2 md:divide-x md:divide-y-0">
                {/* LEFT — KEYWORD SEARCH (Precise Blue Highlights) */}
                <div className="ks-pane-left flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-[22px] font-medium tracking-[-0.02em] text-[var(--foreground)] sm:text-[26px]">
                        {left.title}
                      </h3>
                      <span className="font-mono text-[12.5px] font-medium text-[var(--accent)]">
                        Exact match
                      </span>
                    </div>
                    <p className="mt-2 font-body text-[15.5px] leading-[1.55] text-[var(--foreground-secondary)]">
                      {left.description}
                    </p>

                    <div className="ks-pane-excerpt-left mt-6 border-l-2 border-[var(--accent)] pl-4 sm:pl-5">
                      <p className="font-body text-[16px] leading-[1.7] text-[var(--foreground)] sm:text-[17px]">
                        {comparison.literalSnippet.map((seg, i) =>
                          seg.hit ? (
                            <mark
                              key={i}
                              className="ks-kw-mark rounded-[5px] bg-transparent px-1 py-0.5 text-[var(--accent)] font-medium"
                              style={{
                                backgroundImage: isLight
                                  ? 'linear-gradient(90deg, rgba(37, 99, 235, 0.16), rgba(37, 99, 235, 0.16))'
                                  : 'linear-gradient(90deg, rgba(59, 130, 246, 0.24), rgba(59, 130, 246, 0.24))',
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: reducedMotion ? '100% 100%' : '0% 100%',
                              }}
                            >
                              {seg.text}
                            </mark>
                          ) : (
                            <React.Fragment key={i}>{seg.text}</React.Fragment>
                          )
                        )}
                      </p>
                      <p className="mt-3 font-body text-[13.5px] text-[var(--foreground-muted)]">
                        {comparison.literalNote}
                      </p>
                    </div>
                  </div>
                </div>

                {/* RIGHT — SEMANTIC SEARCH (Subtle Indigo Highlights) */}
                <div className="ks-pane-right flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-[22px] font-medium tracking-[-0.02em] text-[var(--foreground)] sm:text-[26px]">
                        {right.title}
                      </h3>
                      <span className="font-mono text-[12.5px] font-medium text-[#6366f1] dark:text-[#818cf8]">
                        Meaning &amp; intent
                      </span>
                    </div>
                    <p className="mt-2 font-body text-[15.5px] leading-[1.55] text-[var(--foreground-secondary)]">
                      {right.description}
                    </p>

                    <div className="ks-pane-excerpt-right mt-6 border-l-2 border-[#6366f1] pl-4 sm:pl-5 dark:border-[#818cf8]">
                      <p className="font-body text-[16px] leading-[1.7] text-[var(--foreground)] sm:text-[17px]">
                        {comparison.semanticSnippet.map((seg, i) =>
                          seg.hit ? (
                            <mark
                              key={i}
                              className="ks-sem-mark rounded-[5px] bg-transparent px-1 py-0.5 font-medium text-[#4338ca] dark:text-[#c7d2fe]"
                              style={{
                                backgroundImage: isLight
                                  ? 'linear-gradient(90deg, rgba(99, 102, 241, 0.14), rgba(99, 102, 241, 0.14))'
                                  : 'linear-gradient(90deg, rgba(129, 140, 248, 0.22), rgba(129, 140, 248, 0.22))',
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: reducedMotion ? '100% 100%' : '0% 100%',
                              }}
                            >
                              {seg.text}
                            </mark>
                          ) : (
                            <React.Fragment key={i}>{seg.text}</React.Fragment>
                          )
                        )}
                      </p>
                      <p className="mt-3 font-body text-[13.5px] text-[var(--foreground-muted)]">
                        {comparison.semanticNote}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Thin Connecting Lines converging toward Unified Result Area */}
              <div className="relative border-t border-[var(--border)] bg-[var(--background-secondary)]/45 px-6 pb-7 pt-2 sm:px-10 sm:pb-9">
                <svg
                  viewBox="0 0 600 44"
                  preserveAspectRatio="none"
                  className="mx-auto hidden h-10 w-full max-w-3xl md:block"
                  aria-hidden="true"
                >
                  <path
                    className="ks-merge-line"
                    d="M 150 0 C 150 24, 300 20, 300 44"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.5"
                  />
                  <path
                    className="ks-merge-line"
                    d="M 450 0 C 450 24, 300 20, 300 44"
                    fill="none"
                    stroke={isLight ? '#6366f1' : '#818cf8'}
                    strokeWidth="1.5"
                  />
                </svg>

                <div className="my-2 flex justify-center md:hidden" aria-hidden="true">
                  <ArrowDown className="h-4 w-4 text-[var(--accent)]" />
                </div>

                <div className="ks-unified-result mx-auto max-w-3xl rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-subtle)] px-5 py-5 sm:px-7 sm:py-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-[19px] font-medium tracking-[-0.02em] text-[var(--foreground)] sm:text-[21px]">
                      {center.title} · Unified result
                    </span>
                    <span className="font-mono text-[12.5px] text-[var(--accent)]">
                      Hybrid ranking
                    </span>
                  </div>
                  <p className="mt-2 font-body text-[15.5px] leading-[1.6] text-[var(--foreground-secondary)] sm:text-[16.5px]">
                    {comparison.unifiedSummary}
                  </p>
                  <p className="mt-3 font-mono text-[13px] text-[var(--foreground-muted)]">
                    Illustrative sources: {comparison.unifiedSource}
                  </p>
                </div>
              </div>
            </div>
          </BorderGlow>
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center font-body text-[16px] leading-[1.6] text-[var(--foreground-secondary)]">
          {center.subtitle}
        </p>
      </div>
    </section>
  );
}
