'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  DEMO_DISCLAIMER,
  STAGE_LABELS,
  type SearchDemoQuestion,
} from '@/data/searchDemo';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useViewportCapabilities } from '@/hooks/useViewportCapabilities';
import type { PlaybackMode } from '@/hooks/useDemoPlayback';
import { ExperienceProgress } from './ExperienceProgress';
import { PlaybackControls } from './PlaybackControls';
import { BorderGlow } from '@/components/ui/BorderGlow';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { cn } from '@/lib/utils';

function splitQuestionByKeywords(question: string, keywords: string[]): Array<{ text: string; isKeyword: boolean }> {
  if (!keywords.length) return [{ text: question, isKeyword: false }];
  const escaped = keywords
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return [{ text: question, isKeyword: false }];
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  return question
    .split(regex)
    .filter(Boolean)
    .map((part) => ({
      text: part,
      isKeyword: keywords.some((k) => k.toLowerCase() === part.toLowerCase()),
    }));
}

interface SearchExperienceProps {
  question: SearchDemoQuestion;
  mode: PlaybackMode;
  trackRef: React.RefObject<HTMLDivElement | null>;
  onScrollBoundsChange: (bounds: { start: number; end: number } | null) => void;
  onProgressEndReached: () => void;
  onPause: () => void;
  onResume: () => void;
  onReplay: () => void;
  onSkip: () => void;
  onJumpToStageProgress: (normalized: number) => void;
  onExploreAnother: () => void;
  onJoinWaitlist: () => void;
}

const STAGE_BOUNDS = [
  { start: 0.0, end: 0.14, jump: 0.06 },
  { start: 0.14, end: 0.30, jump: 0.22 },
  { start: 0.30, end: 0.47, jump: 0.38 },
  { start: 0.47, end: 0.65, jump: 0.56 },
  { start: 0.65, end: 0.82, jump: 0.73 },
  { start: 0.82, end: 1.0, jump: 0.96 },
] as const;

function getStageIndex(progress: number): number {
  for (let i = STAGE_BOUNDS.length - 1; i >= 0; i--) {
    if (progress >= STAGE_BOUNDS[i].start) return i;
  }
  return 0;
}

export function SearchExperience({
  question,
  mode,
  trackRef,
  onScrollBoundsChange,
  onProgressEndReached,
  onPause,
  onResume,
  onReplay,
  onSkip,
  onJumpToStageProgress,
  onExploreAnother,
  onJoinWaitlist,
}: SearchExperienceProps) {
  const reducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const { canPinHeight } = useViewportCapabilities();
  const usePinnedDesktop = canPinHeight && !reducedMotion;

  const glowColors: [string, string, string] = isLight
    ? ['#1d4ed8', '#312e81', '#4f46e5']
    : ['#3b82f6', '#38bdf8', '#818cf8'];

  const stageRef = useRef<HTMLDivElement>(null);
  const queryRef = useRef<HTMLSpanElement>(null);
  const sourceCardRef = useRef<HTMLDivElement>(null);
  const pipelineBarRef = useRef<HTMLDivElement>(null);
  const pipelinePctRef = useRef<HTMLSpanElement>(null);

  const [answerChars, setAnswerChars] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [stageVisible, setStageVisible] = useState(false);
  const lastAnswerCharsRef = useRef(-1);
  const [citationChoice, setCitationChoice] = useState<{
    questionId: SearchDemoQuestion['id'];
    citationId: number;
  }>({ questionId: question.id, citationId: 1 });
  const [hoveredCitation, setHoveredCitation] = useState<{
    questionId: SearchDemoQuestion['id'];
    citationId: number;
  } | null>(null);
  const [sourcePulse, setSourcePulse] = useState(false);
  const sourcePulseTimerRef = useRef<number | null>(null);

  const lockedCitation =
    citationChoice.questionId === question.id ? citationChoice.citationId : 1;
  const selectedCitation =
    hoveredCitation?.questionId === question.id ? hoveredCitation.citationId : lockedCitation;
  const lastStageRef = useRef(-1);
  const modeRef = useRef<PlaybackMode>(mode);
  const questionRef = useRef(question.question);

  const questionParts = useMemo(
    () => splitQuestionByKeywords(question.question, question.keywords),
    [question.question, question.keywords]
  );

  const handleActivateCitation = (citationId: number) => {
    setCitationChoice({ questionId: question.id, citationId });
    setSourcePulse(true);
    if (sourcePulseTimerRef.current) window.clearTimeout(sourcePulseTimerRef.current);
    sourcePulseTimerRef.current = window.setTimeout(() => setSourcePulse(false), 750);
  };

  useEffect(() => {
    return () => {
      if (sourcePulseTimerRef.current) window.clearTimeout(sourcePulseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    questionRef.current = question.question;
    if (queryRef.current) {
      queryRef.current.textContent = question.question;
    }
  }, [question.question]);

  const answerSlices = useMemo(() => {
    return question.answerSegments.reduce<
      Array<SearchDemoQuestion['answerSegments'][number] & { start: number; end: number }>
    >((acc, seg) => {
      const prevEnd = acc.length > 0 ? acc[acc.length - 1].end : 0;
      acc.push({ ...seg, start: prevEnd, end: prevEnd + seg.text.length });
      return acc;
    }, []);
  }, [question.answerSegments]);

  const answerTotalLength = useMemo(
    () => question.answerSegments.reduce((sum, seg) => sum + seg.text.length, 0),
    [question.answerSegments]
  );

  // Observe when #how-it-works track enters viewport to show PlaybackControls
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setStageVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.04 }
    );
    io.observe(track);
    return () => io.disconnect();
  }, [trackRef]);

  // Desktop Pinned GSAP Master ScrollTrigger Timeline + Mobile Directional Focus-and-Reveal
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track) {
      onScrollBoundsChange(null);
      return;
    }

    if (!usePinnedDesktop) {
      onScrollBoundsChange(null);
      if (reducedMotion) return;

      let mCtx: { revert: () => void } | null = null;
      let mounted = true;
      const setupMobile = async () => {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (!mounted) return;
        gsap.registerPlugin(ScrollTrigger);
        mCtx = gsap.context(() => {
          const cards = gsap.utils.toArray<HTMLElement>('.mobile-stage-card');
          cards.forEach((card, i) => {
            const fromX = i % 3 === 0 ? -20 : i % 3 === 1 ? 20 : 0;
            const fromY = i % 3 === 2 ? 22 : 12;
            gsap.fromTo(
              card,
              { opacity: 0, x: fromX, y: fromY, scale: 0.96, filter: 'blur(4px)' },
              {
                opacity: 1,
                x: 0,
                y: 0,
                scale: 1,
                filter: 'blur(0px)',
                duration: 0.72,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 86%',
                  once: true,
                },
              }
            );
          });
        }, track);
      };
      setupMobile();
      return () => {
        mounted = false;
        mCtx?.revert();
      };
    }

    if (!stage) {
      onScrollBoundsChange(null);
      return;
    }

    let ctx: { revert: () => void } | null = null;
    let activeTrigger: import('gsap/ScrollTrigger').ScrollTrigger | null = null;
    let mounted = true;

    const setup = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (!mounted) return;

      gsap.registerPlugin(ScrollTrigger);

      const gCtx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'none' } });

        // Continuous cinematic perspective modulation across all 6 stages
        tl.fromTo(
          '.camera-rig',
          { rotateX: 3, scale: 0.975 },
          { rotateX: 0, scale: 1, duration: 0.14, ease: 'power2.out' },
          0
        )
          .to('.camera-rig', { rotateX: 3.5, scale: 0.99, duration: 0.16, ease: 'power2.inOut' }, 0.14)
          .to('.camera-rig', { rotateX: 0, scale: 1.01, duration: 0.17, ease: 'power2.inOut' }, 0.30)
          .to('.camera-rig', { rotateX: -2.5, scale: 0.99, duration: 0.18, ease: 'power2.inOut' }, 0.47)
          .to('.camera-rig', { rotateX: 1.5, scale: 1.0, duration: 0.17, ease: 'power2.inOut' }, 0.65)
          .to('.camera-rig', { rotateX: 0, scale: 1, duration: 0.18, ease: 'power3.out' }, 0.82);

        const trails = gsap.utils.toArray<SVGGeometryElement>('.film-trail-path');
        trails.forEach((path, i) => {
          const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 280;
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
          tl.to(path, { strokeDashoffset: 0, duration: 0.11, ease: 'power2.inOut' }, 0.05 + i * 0.04);
        });

        // SCENE 01 — ASK (0.00 -> 0.14)
        tl.fromTo(
          '.stage-layer-0',
          { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
          { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.11 },
          0
        )
          .fromTo(
            '.stage1-query-box',
            { scale: 0.96, y: 12 },
            { scale: 1, y: 0, duration: 0.05, ease: 'power3.out' },
            0
          )
          .to(
            '.stage-layer-0',
            { opacity: 0, y: -20, scale: 0.96, filter: 'blur(5px)', duration: 0.055, ease: 'power2.inOut' },
            0.105
          );

        // SCENE 02 — UNDERSTAND (0.14 -> 0.305): GPU-friendly directional wipe (no blur/CSS-var tween stalls)
        const understandConnectors = gsap.utils.toArray<SVGGeometryElement>('.understand-connector');
        understandConnectors.forEach((path) => {
          const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 260;
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        });

        tl.fromTo(
          '.stage-layer-1',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.028, ease: 'power2.out' },
          0.132
        )
          // 1. Subtle blue sweep left-to-right across the selected question
          .fromTo(
            '.understand-sweep',
            { scaleX: 0, opacity: 0.9 },
            { scaleX: 1, opacity: 0.32, duration: 0.044, ease: 'power2.inOut' },
            0.142
          )
          // 2. Progressively illuminate meaningful keywords inline (numeric RGBA — safe for GSAP scrub)
          .fromTo(
            '.understand-inline-kw',
            { backgroundColor: 'rgba(59, 130, 246, 0)', boxShadow: 'inset 0 0 0 1px rgba(59, 130, 246, 0)' },
            {
              backgroundColor: 'rgba(59, 130, 246, 0.22)',
              boxShadow: 'inset 0 0 0 1px rgba(59, 130, 246, 0.45)',
              stagger: 0.01,
              duration: 0.022,
              ease: 'power2.out',
            },
            0.15
          )
          // 3. Draw SVG connecting lines from question downward
          .to(
            '.understand-connector',
            { strokeDashoffset: 0, stagger: 0.008, duration: 0.032, ease: 'power2.inOut' },
            0.168
          )
          // 4. Left-to-right masked wipe revealing the three Understand panels (staggered)
          .fromTo(
            '.stage2-panel-wipe',
            { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.3 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              stagger: 0.014,
              duration: 0.042,
              ease: 'power2.inOut',
            },
            0.184
          )
          // 5. Progressive reveal of keyword chips and related concepts
          .fromTo(
            '.stage2-kw-chip',
            { opacity: 0, x: -6 },
            { opacity: 1, x: 0, stagger: 0.01, duration: 0.024, ease: 'power2.out' },
            0.21
          )
          .fromTo(
            '.stage2-concept-item',
            { opacity: 0, x: -8 },
            { opacity: 1, x: 0, stagger: 0.01, duration: 0.024, ease: 'power2.out' },
            0.22
          )
          // Hold completed composition briefly, then transition smoothly out (no blur raster choke!)
          .to(
            '.stage-layer-1',
            { opacity: 0, y: -14, scale: 0.98, duration: 0.036, ease: 'power2.inOut' },
            0.274
          );

        // SCENE 03 — DISCOVER (0.29 -> 0.47): Search results emerge from alternating left & right directions
        tl.fromTo(
          '.stage-layer-2',
          { opacity: 0, y: 18, scale: 0.96, filter: 'blur(5px)' },
          { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.05, ease: 'power3.out' },
          0.29
        )
          .fromTo(
            '.stage3-result-left',
            { x: -46, scale: 0.96, opacity: 0, filter: 'blur(4px)' },
            { x: 0, scale: 1, opacity: 1, filter: 'blur(0px)', stagger: 0.025, duration: 0.06, ease: 'power3.out' },
            0.31
          )
          .fromTo(
            '.stage3-result-right',
            { x: 46, scale: 0.96, opacity: 0, filter: 'blur(4px)' },
            { x: 0, scale: 1, opacity: 1, filter: 'blur(0px)', stagger: 0.025, duration: 0.06, ease: 'power3.out' },
            0.32
          )
          .to(
            '.stage3-result-drop',
            { opacity: 0.5, scale: 0.97, duration: 0.04, ease: 'power2.inOut' },
            0.405
          )
          .to(
            '.stage-layer-2',
            { opacity: 0, y: -18, scale: 0.96, filter: 'blur(5px)', duration: 0.05, ease: 'power2.inOut' },
            0.445
          );

        // SCENE 04 — RETRIEVE (0.46 -> 0.65): Perspective stack spread & relevant passages separate forward
        tl.fromTo(
          '.stage-layer-3',
          { opacity: 0, scale: 0.96, filter: 'blur(5px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.05, ease: 'power3.out' },
          0.46
        )
          .fromTo(
            '.stage4-doc-card',
            {
              yPercent: (i: number) => (i === 0 ? 36 : i === 1 ? -18 : -72),
              scale: (i: number) => 1 - i * 0.04,
              rotateX: (i: number) => 4 + i * 2.5,
              opacity: (i: number) => 0.88 - i * 0.14,
            },
            {
              yPercent: 0,
              scale: 1,
              rotateX: 0,
              opacity: 1,
              stagger: 0.018,
              duration: 0.075,
              ease: 'power2.inOut',
            },
            0.475
          )
          .to(
            '.stage4-noise-slice',
            { opacity: 0.3, scale: 0.96, filter: 'blur(1px)', duration: 0.055, ease: 'power2.inOut' },
            0.545
          )
          .to(
            '.stage4-kept-slice',
            { y: -3, scale: 1.025, duration: 0.055, ease: 'power3.out' },
            0.545
          )
          .to(
            '.stage-layer-3',
            { opacity: 0, y: -18, scale: 0.96, filter: 'blur(5px)', duration: 0.05, ease: 'power2.inOut' },
            0.625
          );

        // SCENE 05 — RANK (0.64 -> 0.82): Cards smoothly rearrange by relevance & signal bars expand
        tl.fromTo(
          '.stage-layer-4',
          { opacity: 0, y: 18, scale: 0.96, filter: 'blur(5px)' },
          { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.05, ease: 'power3.out' },
          0.64
        )
          .fromTo(
            '.stage5-rank-card',
            {
              yPercent: (i: number) => (i === 0 ? 112 : i === 1 ? -112 : 0),
              scale: 0.96,
              opacity: 0.72,
            },
            {
              yPercent: 0,
              scale: 1,
              opacity: 1,
              stagger: 0.015,
              duration: 0.085,
              ease: 'power2.inOut',
            },
            0.665
          )
          .fromTo(
            '.stage5-bar-fill',
            { scaleX: 0.18 },
            { scaleX: 1, stagger: 0.008, duration: 0.075, ease: 'power3.out' },
            0.685
          )
          .to(
            '.stage-layer-4',
            { opacity: 0, y: -18, scale: 0.96, filter: 'blur(5px)', duration: 0.05, ease: 'power2.inOut' },
            0.795
          );

        // SCENE 06 — RESPOND (0.81 -> 1.00): Documents converge into cited answer interface
        tl.fromTo(
          '.stage-layer-5',
          { opacity: 0, scale: 0.96, filter: 'blur(5px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.05, ease: 'power3.out' },
          0.81
        )
          .fromTo(
            '.stage6-converge-pill',
            {
              x: (i: number) => (i === 0 ? -48 : i === 2 ? 48 : 0),
              y: -20,
              scale: 0.92,
              opacity: 0.4,
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              stagger: 0.012,
              duration: 0.055,
              ease: 'power2.inOut',
            },
            0.815
          )
          .fromTo(
            '.stage6-answer-panel',
            { x: -24, scale: 0.96, filter: 'blur(4px)' },
            { x: 0, scale: 1, filter: 'blur(0px)', duration: 0.06, ease: 'power3.out' },
            0.818
          )
          .fromTo(
            '.stage6-source-panel',
            { x: 26, scale: 0.96, filter: 'blur(4px)' },
            { x: 0, scale: 1, filter: 'blur(0px)', duration: 0.06, ease: 'power3.out' },
            0.825
          );

        activeTrigger = ScrollTrigger.create({
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          animation: tl,
          onRefresh: (self) => {
            onScrollBoundsChange({ start: self.start, end: self.end });
          },
          onUpdate: (self) => {
            const p = self.progress;

            // Update progress visuals directly on DOM refs (zero React re-renders per scroll pixel!)
            if (pipelineBarRef.current) {
              const fill = Math.min(1, Math.max(0.04, p));
              pipelineBarRef.current.style.transform = `scaleY(${fill.toFixed(4)})`;
            }
            if (pipelinePctRef.current) {
              pipelinePctRef.current.textContent = `${Math.round(p * 100)}%`;
            }

            if (queryRef.current) {
              const qText = questionRef.current;
              const typeRatio = Math.min(Math.max(p / 0.09, 0), 1);
              const chars = Math.max(1, Math.round(qText.length * typeRatio));
              queryRef.current.textContent = qText.slice(0, chars);
            }

            // Only update React state for streamed answer characters while inside Stage 06
            const nextRatio = Math.min(Math.max((p - 0.84) / 0.09, 0), 1);
            const nextChars = nextRatio <= 0 ? 0 : nextRatio >= 1 ? 9999 : Math.round(nextRatio * 1000);
            if (nextChars !== lastAnswerCharsRef.current) {
              lastAnswerCharsRef.current = nextChars;
              setAnswerChars(nextRatio);
            }

            const nextIdx = getStageIndex(p);
            if (nextIdx !== lastStageRef.current) {
              lastStageRef.current = nextIdx;
              setStageIndex(nextIdx);
            }

            if (p >= 0.992 && modeRef.current === 'autoplay') {
              onProgressEndReached();
            }
          },
        });

        onScrollBoundsChange({ start: activeTrigger.start, end: activeTrigger.end });
      }, track);

      ctx = gCtx;
    };

    setup();

    return () => {
      mounted = false;
      ctx?.revert();
      onScrollBoundsChange(null);
    };
  }, [
    onProgressEndReached,
    onScrollBoundsChange,
    reducedMotion,
    trackRef,
    usePinnedDesktop,
  ]);

  // Subtle 3D perspective tilt on Stage 06 source inspect card
  const handleSourceCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const card = sourceCardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -5;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    card.style.transform = `perspective(900px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
  };

  const handleSourceCardLeave = () => {
    if (sourceCardRef.current) {
      sourceCardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    }
  };

  const answerRevealRatio = usePinnedDesktop ? answerChars : 1;

  const visibleCharBudget = Math.round(answerTotalLength * answerRevealRatio);
  const currentStageMeta = STAGE_LABELS[stageIndex] ?? STAGE_LABELS[0];
  const highlightedPassage =
    question.rankedPassages.find((r) => r.citationId === selectedCitation) ??
    question.rankedPassages[0];

  // Unpinned natural-scroll stacked presentation for Mobile, Short Landscape, High Browser Zoom (< 660px tall), or Reduced Motion
  if (!usePinnedDesktop) {
    return (
      <section
        id="how-it-works"
        ref={trackRef}
        aria-label="How SearchEngine works"
        className="relative bg-[var(--background)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
      >
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
                How it works.
              </h2>
              <p className="mt-2 font-body text-[length:var(--fs-body)] text-[var(--foreground-secondary)]">
                {question.question}
              </p>
            </div>
            <span className="font-body text-[length:var(--fs-small)] text-[var(--foreground-muted)]">
              {DEMO_DISCLAIMER}
            </span>
          </div>

          <div className="sticky top-[74px] z-30 rounded-2xl bg-[var(--background)]/85 py-2 backdrop-blur-md">
            <ExperienceProgress
              variant="mobile"
              activeStageIndex={stageIndex}
              progress={0}
              onJumpToStage={(idx) => {
                setStageIndex(idx);
                const el = document.getElementById(`mobile-stage-${idx}`);
                el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div id="mobile-stage-0" className="mobile-stage-card glass-frosted rounded-3xl p-[var(--card-padding)]">
              <p className="font-body text-[length:var(--fs-small)] font-medium text-[var(--accent-amber)]">
                Step 01 · Ask
              </p>
              <p className="mt-2 font-display text-[length:var(--fs-card-title)] text-[var(--foreground)]">
                {question.question}
              </p>
              <p className="mt-2 font-body text-[length:var(--fs-small)] text-[var(--foreground-muted)]">
                Query submitted into SearchEngine for intent and entity resolution.
              </p>
            </div>

            <div id="mobile-stage-1" className="mobile-stage-card glass-frosted rounded-3xl p-[var(--card-padding)]">
              <p className="font-body text-[length:var(--fs-small)] font-medium text-[var(--accent-amber)]">
                Step 02 · Understand
              </p>
              <p className="mt-2 font-body text-[length:var(--fs-body)] font-medium text-[var(--foreground)]">
                Intent: {question.intent}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {question.concepts.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-[var(--border)] px-3 py-1 font-body text-[14px] text-[var(--foreground-secondary)]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div id="mobile-stage-2" className="mobile-stage-card glass-frosted rounded-3xl p-[var(--card-padding)]">
              <p className="font-body text-[length:var(--fs-small)] font-medium text-[var(--accent-amber)]">
                Step 03 · Discover
              </p>
              <ul className="mt-3 space-y-2.5">
                {question.candidatePages.slice(0, 3).map((page) => (
                  <li key={page.id} className="border-b border-[var(--border)] pb-2 last:border-b-0 last:pb-0">
                    <span className="block font-body text-[16px] font-medium text-[var(--foreground)]">
                      {page.title}
                    </span>
                    <span className="font-mono text-[14px] text-[var(--accent-ice)]">
                      {page.domain}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div id="mobile-stage-3" className="mobile-stage-card glass-frosted rounded-3xl p-[var(--card-padding)]">
              <p className="font-body text-[length:var(--fs-small)] font-medium text-[var(--accent-amber)]">
                Steps 04–05 · Retrieve &amp; Rank
              </p>
              <ul className="mt-3 space-y-3">
                {question.rankedPassages.map((p) => (
                  <li key={p.citationId} className="border-b border-[var(--border)] pb-2.5 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-[16px] font-medium text-[var(--foreground)]">
                        [{p.citationId}] {p.sourceTitle}
                      </span>
                      <span className="font-mono text-[14px] text-[var(--accent)]">
                        Rank 0{p.rank}
                      </span>
                    </div>
                    <p className="mt-1 font-body text-[15px] leading-[1.5] text-[var(--foreground-secondary)]">
                      {p.excerpt}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div id="mobile-stage-5" className="mobile-stage-card glass-optical rounded-3xl p-[var(--card-padding)]">
            <p className="font-body text-[length:var(--fs-small)] font-medium text-[var(--accent)]">
              Step 06 · Respond with sources
            </p>
            <p className="mt-3 font-body text-[length:var(--fs-body)] leading-[1.7] text-[var(--foreground)]">
              {question.answerSegments.map((seg, i) => {
                const trimmed = seg.text.replace(/\s+$/, '');
                const hasTrailingSpace = trimmed.length < seg.text.length;
                return (
                  <React.Fragment key={i}>
                    <span>{trimmed}</span>
                    {seg.citationId && (
                      <button
                        type="button"
                        onClick={() => handleActivateCitation(seg.citationId!)}
                        onMouseEnter={() =>
                          setHoveredCitation({ questionId: question.id, citationId: seg.citationId! })
                        }
                        onMouseLeave={() => setHoveredCitation(null)}
                        onFocus={() =>
                          setHoveredCitation({ questionId: question.id, citationId: seg.citationId! })
                        }
                        onBlur={() => setHoveredCitation(null)}
                        aria-label={`Inspect source ${seg.citationId}: ${question.rankedPassages.find((p) => p.citationId === seg.citationId)?.sourceTitle ?? ''}`}
                        className={cn(
                          'ml-1 inline-flex cursor-pointer items-center rounded px-1.5 py-0.5 align-baseline font-mono text-[13px] font-medium transition-colors',
                          selectedCitation === seg.citationId
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white'
                        )}
                      >
                        [{seg.citationId}]
                      </button>
                    )}
                    {hasTrailingSpace && ' '}
                  </React.Fragment>
                );
              })}
            </p>

            <blockquote
              className={cn(
                'mt-4 rounded-2xl border bg-[var(--glass-subtle)] p-4 font-body text-[15px] text-[var(--foreground-secondary)] transition-all duration-300',
                sourcePulse
                  ? 'border-[var(--accent)] shadow-[0_0_0_2px_var(--accent-soft)]'
                  : 'border-[var(--glass-border)]'
              )}
            >
              <strong className="block font-medium text-[var(--foreground)]">
                Source [{highlightedPassage.citationId}]: {highlightedPassage.sourceTitle}
              </strong>
              <span className="mt-0.5 block font-mono text-[13px] text-[var(--accent)]">
                {highlightedPassage.domain}
              </span>
              <span className="mt-2 block">&ldquo;{highlightedPassage.excerpt}&rdquo;</span>
            </blockquote>

            <div className="mt-6 flex flex-wrap gap-3">
              <SpecularButton
                type="button"
                onClick={onExploreAnother}
                size="md"
                radius={999}
                tint={isLight ? '#3b82f6' : '#ffffff'}
                tintOpacity={0.04}
                textColor={isLight ? '#0d1322' : '#f5f5f5'}
                lineColor={isLight ? '#2563eb' : '#ffffff'}
                baseColor={isLight ? '#93b0ea' : '#525252'}
                intensity={1}
                idleIntensity={0.35}
                shineSize={10}
                shineFade={34}
                thickness={1.2}
                glow={isLight ? 0.45 : 0.85}
                followMouse
                proximity={250}
                className="btn-secondary-glass glass-frosted font-body text-[15px] font-medium text-[var(--foreground)]"
              >
                <ArrowUp className="h-4 w-4" />
                <span>Explore another question</span>
              </SpecularButton>
              <SpecularButton
                type="button"
                onClick={onJoinWaitlist}
                size="md"
                radius={999}
                tint="#ffffff"
                tintOpacity={0.04}
                textColor="#f5f5f5"
                lineColor="#ffffff"
                baseColor={isLight ? '#93c5fd' : '#525252'}
                intensity={1}
                idleIntensity={0.35}
                shineSize={10}
                shineFade={34}
                thickness={1.2}
                glow={isLight ? 0.65 : 1}
                followMouse
                proximity={250}
                className="btn-primary-gloss bg-[var(--accent)] font-body text-[15px] font-medium text-white"
              >
                <span>Join the Waitlist</span>
                <ArrowRight className="h-4 w-4" />
              </SpecularButton>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Desktop Pinned 6-Stage Interactive Product Film (viewport >= 1024w x 660h)
  return (
    <section
      id="how-it-works"
      ref={trackRef}
      aria-label="SearchEngine interactive six-stage product demonstration"
      className="relative h-[380svh] bg-[var(--background)]"
    >
      {/* Ambient backdrop glow inside pinned track */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 h-0 w-full overflow-visible"
      >
        <div
          className="absolute left-1/2 top-[28vh] h-[440px] w-[760px] max-w-full -translate-x-1/2 rounded-full opacity-50 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, var(--ambient-glow) 0%, transparent 72%)',
          }}
        />
      </div>

      {/* Pinned Viewport Stage */}
      <div
        ref={stageRef}
        className="sticky top-0 flex min-h-[100svh] flex-col justify-between px-[var(--page-gutter)] pt-[68px] pb-[68px]"
      >
        {/* Top stage summary bar */}
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <span className="font-mono text-[14px] font-medium text-[var(--accent-amber)] shrink-0">
              {currentStageMeta.step} · {currentStageMeta.label}
            </span>
            <span className="truncate font-body text-[15px] xl:text-[16px] text-[var(--foreground-secondary)] max-w-xl">
              {question.question}
            </span>
          </div>

          <span className="font-body text-[14px] text-[var(--foreground-muted)] shrink-0">
            {DEMO_DISCLAIMER}
          </span>
        </div>

        {/* Desktop Asymmetric Stage + 264px Interactive Pipeline Navigator */}
        <div className="mx-auto my-auto flex w-full max-w-[1440px] flex-1 items-center gap-8 xl:gap-10 py-1.5">
          <div
            className="camera-rig relative flex h-full min-h-[380px] max-h-[calc(100svh-164px)] flex-1 items-center justify-center rounded-3xl"
            style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
          >
            {/* ======================== SCENE 01 — ASK ======================== */}
            <div
              className={cn(
                'stage-layer-0 absolute inset-0 flex flex-col items-center justify-center',
                stageIndex !== 0 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-2xl">
                <div className="mb-4 text-center xl:mb-6">
                  <h3 className="font-display text-[length:var(--fs-subheading)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    A query enters SearchEngine.
                  </h3>
                </div>

                <div className="stage1-query-box glass-optical relative rounded-3xl p-5 xl:p-7">
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-white shadow-[0_0_24px_rgba(59,130,246,0.45)]">
                      <Search className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 font-body text-[18px] xl:text-[21px] text-[var(--foreground)]">
                        <span ref={queryRef}>{question.question}</span>
                        <span
                          aria-hidden="true"
                          className="inline-block h-5 w-[2px] bg-[var(--accent)] animate-cursor-blink"
                        />
                      </div>
                      <p className="mt-1 font-body text-[14px] text-[var(--foreground-muted)] xl:text-[15px]">
                        Submitting query · Reading intent and structure…
                      </p>
                    </div>
                  </div>
                </div>

                <svg
                  viewBox="0 0 200 60"
                  className="mx-auto mt-2 h-12 w-36 overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d="M 100 0 L 100 60"
                    fill="none"
                    stroke="var(--connection-line)"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <path
                    className="film-trail-path"
                    d="M 100 0 L 100 60"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* ======================== SCENE 02 — UNDERSTAND ======================== */}
            <div
              className={cn(
                'stage-layer-1 absolute inset-0 flex flex-col items-center justify-center opacity-0',
                stageIndex !== 1 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-4xl">
                <div className="mb-3.5 text-center xl:mb-5">
                  <h3 className="font-display text-[length:var(--fs-subheading)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    Reading meaning beyond literal keywords.
                  </h3>
                </div>

                {/* Selected question with clean theme-aware left-to-right highlight wipe & inline keyword highlights */}
                <div className="stage2-prompt-pill glass-frosted relative mx-auto max-w-2xl overflow-hidden rounded-2xl px-6 py-3.5 text-center">
                  <span
                    aria-hidden="true"
                    className="understand-sweep pointer-events-none absolute inset-0 origin-left"
                    style={{
                      background:
                        'linear-gradient(90deg, var(--highlight-sweep-a) 0%, var(--highlight-sweep-b) 55%, transparent 100%)',
                    }}
                  />
                  <span className="relative z-10 font-body text-[17px] xl:text-[19px] font-medium leading-[1.45] text-[var(--foreground)]">
                    &ldquo;
                    {questionParts.map((part, idx) =>
                      part.isKeyword ? (
                        <span
                          key={idx}
                          className="understand-inline-kw rounded-md px-1 py-0.5 font-medium"
                        >
                          {part.text}
                        </span>
                      ) : (
                        <React.Fragment key={idx}>{part.text}</React.Fragment>
                      )
                    )}
                    &rdquo;
                  </span>
                </div>

                <svg
                  viewBox="0 0 600 44"
                  className="mx-auto h-9 w-full max-w-2xl"
                  aria-hidden="true"
                >
                  <path
                    className="understand-connector"
                    d="M 300 0 C 300 22, 100 20, 100 44"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    className="understand-connector"
                    d="M 300 0 L 300 44"
                    fill="none"
                    stroke="var(--connection-line)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    className="understand-connector"
                    d="M 300 0 C 300 22, 500 20, 500 44"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="grid grid-cols-3 gap-4">
                  <div className="stage2-panel-wipe">
                    <BorderGlow
                      edgeSensitivity={30}
                      glowColor="217 91 60"
                      borderRadius={20}
                      glowRadius={40}
                      glowIntensity={0.85}
                      coneSpread={25}
                      animated={false}
                      colors={glowColors}
                      className="h-full"
                    >
                      <div className="glass-frosted h-full rounded-[20px] p-4 xl:p-5">
                        <span className="font-body text-[14px] font-medium text-[var(--accent)]">
                          Detected intent
                        </span>
                        <p className="mt-1.5 font-body text-[16px] xl:text-[17px] font-medium leading-[1.35] text-[var(--foreground)]">
                          {question.intent}
                        </p>
                        <p className="mt-2 font-mono text-[13px] text-[var(--foreground-secondary)]">
                          {question.topic}
                        </p>
                      </div>
                    </BorderGlow>
                  </div>

                  <div className="stage2-panel-wipe">
                    <BorderGlow
                      edgeSensitivity={30}
                      glowColor="217 91 60"
                      borderRadius={20}
                      glowRadius={40}
                      glowIntensity={0.85}
                      coneSpread={25}
                      animated={false}
                      colors={glowColors}
                      className="h-full"
                    >
                      <div className="glass-frosted h-full rounded-[20px] p-4 xl:p-5">
                        <span className="font-body text-[14px] font-medium text-[var(--accent-ice)]">
                          Core keywords
                        </span>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {question.keywords.map((kw) => (
                            <span
                              key={kw}
                              className="stage2-kw-chip glass-subtle rounded-lg border border-[var(--glass-highlight)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[13.5px] text-[var(--foreground)]"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    </BorderGlow>
                  </div>

                  <div className="stage2-panel-wipe">
                    <BorderGlow
                      edgeSensitivity={30}
                      glowColor="217 91 60"
                      borderRadius={20}
                      glowRadius={40}
                      glowIntensity={0.85}
                      coneSpread={25}
                      animated={false}
                      colors={glowColors}
                      className="h-full"
                    >
                      <div className="glass-frosted h-full rounded-[20px] p-4 xl:p-5">
                        <span className="font-body text-[14px] font-medium text-[var(--accent)]">
                          Related concepts
                        </span>
                        <ul className="mt-2 space-y-1.5">
                          {question.concepts.slice(0, 3).map((concept) => (
                            <li
                              key={concept}
                              className="stage2-concept-item flex items-start gap-2 font-body text-[14.5px] leading-[1.35] text-[var(--foreground-secondary)]"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                              <span>{concept}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </BorderGlow>
                  </div>
                </div>
              </div>
            </div>

            {/* ======================== SCENE 03 — DISCOVER ======================== */}
            <div
              className={cn(
                'stage-layer-2 absolute inset-0 flex flex-col items-center justify-center opacity-0',
                stageIndex !== 2 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-4xl">
                <div className="mb-3.5 text-center xl:mb-5">
                  <h3 className="font-display text-[length:var(--fs-subheading)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    Scanning the index for candidate webpages.
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3.5 xl:gap-4">
                  {question.candidatePages.map((page, i) => (
                    <div
                      key={page.id}
                      className={cn(
                        'flex flex-col justify-between rounded-2xl border p-4 xl:p-5 transition-colors',
                        i % 2 === 0 ? 'stage3-result-left' : 'stage3-result-right',
                        i < 3
                          ? 'glass-frosted border-[var(--glass-highlight)]'
                          : 'stage3-result-drop border-[var(--border)] bg-[var(--surface)]/60'
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[14px] text-[var(--accent-ice)]">
                            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{page.domain}</span>
                          </span>
                          <span className="shrink-0 font-body text-[14px] text-[var(--foreground-secondary)]">
                            {page.sourceType}
                          </span>
                        </div>
                        <h4 className="mt-2 font-display text-[18px] xl:text-[21px] font-medium leading-[1.28] text-[var(--foreground)]">
                          {page.title}
                        </h4>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-2.5 font-body text-[14px] text-[var(--foreground-muted)]">
                        <span>Topic: {page.topicTag}</span>
                        <span className="font-mono text-[var(--accent)]">
                          Candidate #{page.citationId}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ======================== SCENE 04 — RETRIEVE ======================== */}
            <div
              className={cn(
                'stage-layer-3 absolute inset-0 flex flex-col items-center justify-center opacity-0',
                stageIndex !== 3 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-4xl">
                <div className="mb-2.5 text-center xl:mb-4">
                  <h3 className="font-display text-[clamp(22px,2.2vw,36px)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    Isolating structured slices, dropping noise.
                  </h3>
                </div>

                <div className="space-y-2 xl:space-y-3" style={{ perspective: '900px' }}>
                  {question.candidatePages.slice(0, 3).map((page) => (
                    <BorderGlow
                      key={page.id}
                      edgeSensitivity={30}
                      glowColor="217 91 60"
                      borderRadius={16}
                      glowRadius={36}
                      glowIntensity={0.8}
                      coneSpread={25}
                      animated={false}
                      colors={glowColors}
                      className="stage4-doc-card"
                    >
                    <div
                      className="glass-frosted rounded-[16px] border border-[var(--border)] bg-[var(--surface)]/75 p-3 xl:p-4"
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-mono text-[14px] text-[var(--foreground-secondary)]">
                          <Layers className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                          <span>{page.domain}</span>
                        </span>
                        <span className="font-body text-[14px] text-[var(--foreground-muted)]">
                          Structured slices
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 xl:gap-3">
                        {page.slices.map((slice, idx) => (
                          <div
                            key={idx}
                            className={cn(
                              'rounded-xl border px-3 py-2 xl:px-3.5 xl:py-2.5',
                              slice.relevant
                                ? 'stage4-kept-slice border-[var(--accent)] bg-[var(--accent-soft)] shadow-[0_8px_22px_-10px_var(--ambient-glow)]'
                                : 'stage4-noise-slice border-[var(--border)] bg-transparent'
                            )}
                          >
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className={cn(
                                    'font-mono text-[14px]',
                                    slice.relevant
                                      ? 'text-[var(--accent-amber)]'
                                      : 'text-[var(--foreground-muted)]'
                                  )}
                                >
                                  {slice.kind}
                                </span>
                                <span
                                  className={cn(
                                    'font-body text-[14px]',
                                    slice.relevant
                                      ? 'font-medium text-[var(--accent-ice)]'
                                      : 'text-[var(--foreground-muted)]'
                                  )}
                                >
                                  {slice.relevant ? 'Kept' : 'Filtered'}
                                </span>
                              </div>
                              <p className="mt-1 line-clamp-2 font-body text-[14px] xl:text-[15px] leading-[1.35] text-[var(--foreground)]">
                                {slice.label}
                              </p>
                            </div>
                          ))}
                      </div>
                    </div>
                    </BorderGlow>
                  ))}
                </div>
              </div>
            </div>

            {/* ======================== SCENE 05 — RANK ======================== */}
            <div
              className={cn(
                'stage-layer-4 absolute inset-0 flex flex-col items-center justify-center opacity-0',
                stageIndex !== 4 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-4xl">
                <div className="mb-2.5 text-center xl:mb-4">
                  <h3 className="font-display text-[clamp(22px,2.2vw,36px)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    Ordering retrieved context by relevance.
                  </h3>
                </div>

                <div className="space-y-2 xl:space-y-3.5">
                  {question.rankedPassages.map((item) => (
                    <BorderGlow
                      key={item.citationId}
                      edgeSensitivity={30}
                      glowColor="217 91 60"
                      borderRadius={16}
                      glowRadius={36}
                      glowIntensity={0.85}
                      coneSpread={25}
                      animated={false}
                      colors={glowColors}
                      className="stage5-rank-card"
                    >
                    <div
                      className="glass-frosted rounded-[16px] p-3.5 xl:p-5"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span className="flex h-8 w-8 xl:h-9 xl:w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-[14px] font-medium text-white">
                            0{item.rank}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-display text-[17px] xl:text-[20px] font-medium text-[var(--foreground)]">
                                {item.sourceTitle}
                              </span>
                              <span className="font-body text-[14px] font-medium text-[var(--accent-amber)]">
                                {item.relevanceLabel}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 font-body text-[14.5px] xl:text-[15.5px] leading-[1.45] text-[var(--foreground-secondary)]">
                              {item.excerpt}
                            </p>
                          </div>
                        </div>

                        <div className="w-40 xl:w-48 shrink-0 space-y-1.5">
                          {[
                            { label: 'Semantic', val: item.signals.semanticAlignment },
                            { label: 'Coverage', val: item.signals.conceptCoverage },
                            { label: 'Clarity', val: item.signals.sourceClarity },
                          ].map((sig) => (
                            <div key={sig.label} className="flex items-center gap-2">
                              <span className="w-20 font-body text-[14px] text-[var(--foreground-muted)]">
                                {sig.label}
                              </span>
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--glass-subtle)]">
                                <div
                                  className="stage5-bar-fill h-full origin-left rounded-full bg-[var(--accent)]"
                                  style={{ width: `${Math.round(sig.val)}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    </BorderGlow>
                  ))}
                </div>
              </div>
            </div>

            {/* ======================== SCENE 06 — RESPOND ======================== */}
            <div
              className={cn(
                'stage-layer-5 absolute inset-0 flex flex-col items-center justify-center opacity-0',
                stageIndex !== 5 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-4xl">
                <div className="mb-2.5 text-center xl:mb-3.5">
                  <h3 className="font-display text-[clamp(22px,2.2vw,36px)] font-normal leading-[1.08] tracking-[-0.03em] text-[var(--foreground)]">
                    Source-grounded answer ready to inspect.
                  </h3>
                </div>

                {/* Converging document pills acting as interactive source selectors */}
                <div className="mb-3 xl:mb-4 flex flex-wrap items-center justify-center gap-2">
                  {question.rankedPassages.map((p) => {
                    const isSelected = selectedCitation === p.citationId;
                    return (
                      <button
                        key={p.citationId}
                        type="button"
                        data-autoplay-exempt="true"
                        onClick={() => handleActivateCitation(p.citationId)}
                        onMouseEnter={() =>
                          setHoveredCitation({ questionId: question.id, citationId: p.citationId })
                        }
                        onMouseLeave={() => setHoveredCitation(null)}
                        onFocus={() =>
                          setHoveredCitation({ questionId: question.id, citationId: p.citationId })
                        }
                        onBlur={() => setHoveredCitation(null)}
                        className={cn(
                          'stage6-converge-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[13px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)] shadow-[0_6px_18px_-8px_var(--ambient-glow)]'
                            : 'border-[var(--glass-border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)] hover:border-[var(--accent)]/60 hover:text-[var(--foreground)]'
                        )}
                      >
                        <span className="text-[var(--accent-ice)]">[{p.citationId}]</span>
                        <span className="max-w-[160px] truncate">{p.domain.split('/')[0]}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-12 gap-4 xl:gap-5">
                  <BorderGlow
                    edgeSensitivity={30}
                    glowColor="217 91 60"
                    borderRadius={24}
                    glowRadius={40}
                    glowIntensity={0.95}
                    coneSpread={25}
                    animated={false}
                    colors={glowColors}
                    className="stage6-answer-panel col-span-7"
                  >
                    <div className="glass-optical flex h-full flex-col justify-between rounded-[24px] p-4 xl:p-6">
                      <div>
                        <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
                          <span className="inline-flex items-center gap-2 font-body text-[14px] xl:text-[15px] font-medium text-[var(--foreground)]">
                            <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                            <span>Grounded synthesis</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-body text-[13.5px] xl:text-[14px] text-[var(--success)]">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>{question.rankedPassages.length} cited sources</span>
                          </span>
                        </div>

                        <div className="min-h-[82px] xl:min-h-[112px] font-body text-[15px] leading-[1.56] xl:text-[17px] xl:leading-[1.62] text-[var(--foreground)]">
                          {answerSlices.map((seg, i) => {
                            const sliceLen = Math.max(0, visibleCharBudget - seg.start);
                            const rawShown = seg.text.slice(0, sliceLen);
                            const finished = sliceLen >= seg.text.length;
                            const trimmed = finished ? rawShown.replace(/\s+$/, '') : rawShown;
                            const hasTrailingSpace = finished && trimmed.length < rawShown.length;
                            const showCite = Boolean(seg.citationId) && finished;
                            const isActive = seg.citationId === selectedCitation;
                            const matchingSource = seg.citationId
                              ? question.rankedPassages.find((p) => p.citationId === seg.citationId)
                              : null;

                            return (
                              <React.Fragment key={i}>
                                <span>{trimmed}</span>
                                {showCite && seg.citationId && (
                                  <button
                                    type="button"
                                    data-autoplay-exempt="true"
                                    onClick={() => handleActivateCitation(seg.citationId!)}
                                    onMouseEnter={() =>
                                      setHoveredCitation({
                                        questionId: question.id,
                                        citationId: seg.citationId!,
                                      })
                                    }
                                    onMouseLeave={() => setHoveredCitation(null)}
                                    onFocus={() =>
                                      setHoveredCitation({
                                        questionId: question.id,
                                        citationId: seg.citationId!,
                                      })
                                    }
                                    onBlur={() => setHoveredCitation(null)}
                                    title={matchingSource ? `Source [${seg.citationId}]: ${matchingSource.sourceTitle}` : undefined}
                                    className={cn(
                                      'ml-1 inline-flex cursor-pointer items-center rounded-md px-1.5 py-0.5 align-baseline font-mono text-[12.5px] font-medium leading-none transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                                      isActive
                                        ? 'bg-[var(--accent)] text-white shadow-[0_0_10px_var(--ambient-glow)]'
                                        : 'bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white'
                                    )}
                                    aria-label={`Inspect source ${seg.citationId}: ${matchingSource?.sourceTitle ?? ''}`}
                                  >
                                    [{seg.citationId}]
                                  </button>
                                )}
                                {hasTrailingSpace && ' '}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border)] pt-3">
                        <span className="font-body text-[13px] text-[var(--foreground-muted)]">
                          Hover or click markers to inspect sources
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          <SpecularButton
                            type="button"
                            dataAutoplayExempt
                            onClick={onExploreAnother}
                            size="sm"
                            radius={999}
                            tint={isLight ? '#3b82f6' : '#ffffff'}
                            tintOpacity={0.04}
                            textColor={isLight ? '#0d1322' : '#f5f5f5'}
                            lineColor={isLight ? '#2563eb' : '#ffffff'}
                            baseColor={isLight ? '#93b0ea' : '#525252'}
                            intensity={1}
                            idleIntensity={0.35}
                            shineSize={10}
                            shineFade={34}
                            thickness={1.2}
                            glow={isLight ? 0.45 : 0.85}
                            followMouse
                            proximity={250}
                            className="btn-secondary-glass font-body text-[13.5px] font-medium text-[var(--foreground)]"
                            contentClassName="gap-1.5"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                            <span>Explore another</span>
                          </SpecularButton>
                          <SpecularButton
                            type="button"
                            dataAutoplayExempt
                            onClick={onJoinWaitlist}
                            size="sm"
                            radius={999}
                            tint="#ffffff"
                            tintOpacity={0.04}
                            textColor="#f5f5f5"
                            lineColor="#ffffff"
                            baseColor={isLight ? '#93c5fd' : '#525252'}
                            intensity={1}
                            idleIntensity={0.35}
                            shineSize={10}
                            shineFade={34}
                            thickness={1.2}
                            glow={isLight ? 0.65 : 1}
                            followMouse
                            proximity={250}
                            className="btn-primary-gloss bg-[var(--accent)] font-body text-[13.5px] font-medium text-white hover:brightness-110"
                            contentClassName="gap-1.5"
                          >
                            <span>Join Waitlist</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </SpecularButton>
                        </div>
                      </div>
                    </div>
                  </BorderGlow>

                  {/* Interactive Source Card with BorderGlow & Subtle 3D Cursor Tilt */}
                  <BorderGlow
                    edgeSensitivity={30}
                    glowColor="217 91 60"
                    borderRadius={24}
                    glowRadius={40}
                    glowIntensity={0.95}
                    coneSpread={25}
                    animated={false}
                    colors={glowColors}
                    className="stage6-source-panel col-span-5"
                  >
                    <div
                      ref={sourceCardRef}
                      onPointerMove={handleSourceCardMove}
                      onPointerLeave={handleSourceCardLeave}
                      className={cn(
                        'glass-frosted flex h-full flex-col justify-between rounded-[24px] p-4 xl:p-6 transition-all duration-250 will-change-transform',
                        sourcePulse && 'ring-2 ring-[var(--accent)]/60'
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 font-body text-[14px] font-medium text-[var(--accent)]">
                            <FileText className="h-4 w-4" aria-hidden="true" />
                            <span>Source [{highlightedPassage.citationId}]</span>
                          </span>
                          <span className="font-mono text-[13.5px] text-[var(--foreground-muted)]">
                            Rank 0{highlightedPassage.rank}
                          </span>
                        </div>

                        <h4 className="mt-2 xl:mt-2.5 font-display text-[17px] xl:text-[20px] font-medium leading-[1.25] text-[var(--foreground)]">
                          {highlightedPassage.sourceTitle}
                        </h4>

                        <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[13px] xl:text-[13.5px] text-[var(--accent-ice)]">
                          <span className="truncate">{highlightedPassage.domain}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </p>

                        <blockquote className="mt-2.5 xl:mt-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-subtle)] p-3 xl:p-3.5 font-body text-[14px] xl:text-[15.5px] leading-[1.48] text-[var(--foreground-secondary)]">
                          &ldquo;{highlightedPassage.excerpt}&rdquo;
                        </blockquote>
                      </div>

                      <p className="mt-2 xl:mt-3 font-body text-[13px] xl:text-[13.5px] text-[var(--foreground-muted)]">
                        Illustrative example · Every snippet traces to its source.
                      </p>
                    </div>
                  </BorderGlow>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop 264px Side-by-Side Pipeline Navigator */}
          <ExperienceProgress
            variant="desktop"
            activeStageIndex={stageIndex}
            progress={0}
            progressBarRef={pipelineBarRef}
            progressLabelRef={pipelinePctRef}
            onJumpToStage={(idx) => {
              const target = STAGE_BOUNDS[idx]?.jump ?? 0;
              onJumpToStageProgress(target);
            }}
          />
        </div>
      </div>

      {/* Floating Playback Controls visible during journey or inside #how-it-works */}
      <PlaybackControls
        mode={mode}
        visible={stageVisible || mode === 'autoplay' || mode === 'manual'}
        onPause={onPause}
        onResume={onResume}
        onReplay={onReplay}
        onSkip={onSkip}
      />
    </section>
  );
}
