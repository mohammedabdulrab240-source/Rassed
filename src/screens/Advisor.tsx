import React, { useEffect, useRef, useState } from 'react';
import { ADVISOR_PROBLEMS, AdvisorOption } from '../data/mockData';
import {
  AdvisorLinkTarget,
  askAdvisor,
  getAdvisorRuleById,
} from '../lib/advisorEngine';
import { STRINGS, arrowChar, pick } from '../i18n/strings';
import { useApp } from '../store/AppStore';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { ScreenHeader } from '../components/ScreenHeader';

const DOT_BG = {
  red: 'bg-[#D92D20]',
  orange: 'bg-[#F79009]',
  amber: 'bg-[#B54708]',
};

const RISK_COLOR = {
  low: 'text-[#085D3A]',
  medium: 'text-[#93370D]',
  high: 'text-[#912018]',
};

export const AdvisorScreen: React.FC = () => {
  const {
    state,
    navigate,
    showToast,
    setAdvisorProblem,
    setAdvisorOption,
    setAdvisorStepsOpen,
    toggleValve,
    setAc24,
    toggleTechBooked,
    toggleAdvisorDone,
    addChatMessage,
  } = useApp();
  const lang = state.lang;
  const isRtl = lang === 'ar';

  const [question, setQuestion] = useState('');
  const [typing, setTyping] = useState(false);

  const stepsRef = useRef<HTMLDivElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const activeProblem =
    ADVISOR_PROBLEMS.find((p) => p.id === state.advisorProblem) ?? ADVISOR_PROBLEMS[0];
  const selectedOption = activeProblem.options[state.advisorOption] ?? activeProblem.options[0];

  useEffect(() => {
    if (state.advisorStepsOpen && stepsRef.current) {
      stepsRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [state.advisorStepsOpen]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [state.chatMessages.length, typing]);

  const isOptionDone = (opt: AdvisorOption): boolean => {
    if (opt.sharedStateKey === 'valveClosed.g') return state.valveClosed.g;
    if (opt.sharedStateKey === 'acSet24') return state.acSet24;
    if (opt.sharedStateKey === 'techBooked') return state.techBooked;
    return Boolean(state.advisorDone[opt.id]);
  };

  const handleOptionCta = (opt: AdvisorOption) => {
    if (opt.kind === 'steps') {
      setAdvisorStepsOpen(!state.advisorStepsOpen);
      return;
    }

    const currentlyDone = isOptionDone(opt);
    if (opt.sharedStateKey === 'valveClosed.g') {
      toggleValve('g');
    } else if (opt.sharedStateKey === 'techBooked') {
      toggleTechBooked();
    } else {
      toggleAdvisorDone(opt.id);
    }

    if (!currentlyDone && opt.doneToast) {
      showToast(pick(opt.doneToast, lang));
    } else if (currentlyDone && opt.undoToast) {
      showToast(pick(opt.undoToast, lang));
    }
  };

  const handleStepsFinish = (opt: AdvisorOption) => {
    if (opt.sharedStateKey === 'acSet24') {
      setAc24(true);
    }
    if (opt.stepsFinishToast) {
      showToast(pick(opt.stepsFinishToast, lang));
    }
  };

  const navigateTarget = (target: AdvisorLinkTarget) => {
    if (target.screen === 'water') {
      navigate('water', { floor: target.floor ?? 'ground' });
    } else if (target.screen === 'energy') {
      navigate('energy', { openRoom: target.openRoom });
    } else {
      navigate(target.screen);
    }
  };

  const submitQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || typing) return;

    setQuestion('');
    addChatMessage({
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    });
    setTyping(true);

    const [res] = await Promise.all([
      askAdvisor(trimmed, lang),
      new Promise((resolve) => setTimeout(resolve, 650)),
    ]);

    setTyping(false);
    addChatMessage({
      id: `a-${Date.now()}`,
      role: 'advisor',
      ruleId: res.rule.ruleId,
      text: res.customText,
      source: res.source,
    });

    if (res.rule.problem) {
      setAdvisorProblem(res.rule.problem);
    }
  };

  const optionDone = isOptionDone(selectedOption);

  const problemCardColors =
    activeProblem.badgeTone === 'danger'
      ? 'border-[#FECDCA] bg-white'
      : activeProblem.badgeTone === 'warning'
      ? 'border-[#FEDF89] bg-white'
      : 'border-[#FEDF89] bg-white';

  return (
    <div className="pb-6">
      <ScreenHeader
        title={pick(STRINGS.advisor.title, lang)}
        subtitle={pick(STRINGS.advisor.subtitle, lang)}
      />

      <div className="px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4 items-start">
        <div className="lg:col-span-7 flex flex-col gap-3">
        {/* 3 problem chips */}
        <div className="grid grid-cols-3 gap-2">
          {ADVISOR_PROBLEMS.map((p) => {
            const active = p.id === activeProblem.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setAdvisorProblem(p.id)}
                aria-pressed={active}
                className={`min-h-[44px] px-2 rounded-[12px] text-[12px] font-bold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#17211F] text-white border-[#17211F]'
                    : 'bg-white text-[#17211F] border-[#E3E8E6] hover:bg-[#F5F6F4]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${DOT_BG[p.dotColor]}`} />
                <span className="truncate">{pick(p.chipLabel, lang)}</span>
              </button>
            );
          })}
        </div>

        {/* Problem card */}
        <div
          className={`rounded-[16px] border p-4 shadow-[0_1px_2px_rgba(23,33,31,0.06)] flex flex-col gap-2 ${problemCardColors}`}
        >
          <div className="flex items-center justify-between gap-2">
            <Badge tone={activeProblem.badgeTone}>{pick(activeProblem.badge, lang)}</Badge>
          </div>
          <h2 className="text-[16px] font-bold text-[#17211F]">
            {pick(activeProblem.title, lang)}
          </h2>
          <p className="text-[12px] text-[#5B6763] font-medium">
            {pick(activeProblem.where, lang)}
          </p>
          <p className="text-[13px] text-[#33403C] leading-relaxed">
            {pick(activeProblem.analysis, lang)}
          </p>
        </div>

        {/* Options */}
        <div className="flex flex-col gap-2">
          <h3 className="text-[15px] font-bold text-[#17211F]">
            {pick(STRINGS.advisor.pickFix, lang)}
          </h3>
          {activeProblem.options.map((opt, idx) => {
            const selected = idx === state.advisorOption;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAdvisorOption(idx as 0 | 1 | 2)}
                aria-pressed={selected}
                className={`w-full text-start bg-white rounded-[16px] p-3.5 transition-all cursor-pointer ${
                  selected
                    ? 'border-2 border-[#0F6E64] shadow-[0_1px_3px_rgba(15,110,100,0.12)]'
                    : 'border border-[#E3E8E6] hover:border-[#D0D7D4]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      selected ? 'border-[#0F6E64]' : 'border-[#D0D7D4]'
                    }`}
                  >
                    {selected && <span className="w-2.5 h-2.5 rounded-full bg-[#0F6E64]" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[14px] font-bold text-[#17211F]">
                        {pick(opt.title, lang)}
                      </span>
                      {opt.recommended && (
                        <Badge tone="success">{pick(STRINGS.advisor.recommended, lang)}</Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-2.5 pt-2 border-t border-[#E3E8E6]/60 text-[11px]">
                      <div>
                        <div className="text-[#5B6763]">{pick(STRINGS.advisor.cost, lang)}</div>
                        <div className="font-bold text-[#17211F] mt-0.5">
                          {pick(opt.cost, lang)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#5B6763]">{pick(STRINGS.advisor.effect, lang)}</div>
                        <div className="font-bold text-[#17211F] mt-0.5">
                          {pick(opt.effect, lang)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#5B6763]">{pick(STRINGS.advisor.risk, lang)}</div>
                        <div className={`font-bold mt-0.5 ${RISK_COLOR[opt.riskLevel]}`}>
                          {pick(opt.risk, lang)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Steps panel when open */}
        {selectedOption.kind === 'steps' && state.advisorStepsOpen && selectedOption.steps && (
          <div
            ref={stepsRef}
            className="bg-white rounded-[16px] border border-[#0F6E64]/40 p-4 flex flex-col gap-3"
          >
            <ol className="flex flex-col gap-2.5">
              {selectedOption.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-[13px] text-[#33403C]">
                  <span className="w-6 h-6 rounded-full bg-[#0F6E64] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 leading-snug">{pick(step, lang)}</span>
                </li>
              ))}
            </ol>
            {selectedOption.stepsFinishLabel && (
              <button
                type="button"
                onClick={() => handleStepsFinish(selectedOption)}
                className="h-[44px] w-full rounded-[12px] bg-white border border-[#0F6E64] text-[#0F6E64] hover:bg-[#EEF6F5] text-[14px] font-bold transition-colors cursor-pointer"
              >
                {pick(selectedOption.stepsFinishLabel, lang)}
              </button>
            )}
          </div>
        )}

        {/* Primary CTA + place link */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => handleOptionCta(selectedOption)}
            className={`h-[44px] w-full rounded-[12px] text-[14px] font-bold transition-colors cursor-pointer ${
              selectedOption.kind === 'action' && optionDone
                ? 'bg-white border-2 border-[#0F6E64] text-[#0F6E64] hover:bg-[#EEF6F5]'
                : 'bg-[#0F6E64] hover:bg-[#0B5249] text-white'
            }`}
          >
            {selectedOption.kind === 'steps'
              ? state.advisorStepsOpen
                ? pick(STRINGS.advisor.hideSteps, lang)
                : pick(selectedOption.cta, lang)
              : optionDone && selectedOption.undoLabel
              ? pick(selectedOption.undoLabel, lang)
              : pick(selectedOption.cta, lang)}
          </button>

          <button
            type="button"
            onClick={() => {
              if (activeProblem.targetScreen === 'water') {
                navigate('water', { floor: activeProblem.targetFloor ?? 'ground' });
              } else {
                navigate('energy', { openRoom: 'kids' });
              }
            }}
            className="h-[44px] w-full rounded-[12px] bg-white border border-[#D0D7D4] hover:bg-[#F5F6F4] text-[#17211F] text-[14px] font-bold transition-colors cursor-pointer"
          >
            {pick(activeProblem.placeLabel, lang)} {arrowChar(lang)}
          </button>
        </div>
        </div>

        {/* Chat card */}
        <Card className="lg:col-span-5 lg:sticky lg:top-6 p-4 mt-1 lg:mt-0 flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#17211F]">
              {pick(STRINGS.advisor.askTitle, lang)}
            </h3>
            <span className="text-[11px] text-[#5B6763]">
              {pick(STRINGS.advisor.askSub, lang)}
            </span>
          </div>

          {/* Messages */}
          <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto no-scrollbar py-1">
            {state.chatMessages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[88%] rounded-[14px] bg-[#0F6E64] text-white px-3.5 py-2.5 text-[13px] leading-[1.6]">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              const rule = msg.ruleId ? getAdvisorRuleById(msg.ruleId) : null;
              const bodyText = msg.isWelcome
                ? pick(STRINGS.advisor.welcome, lang)
                : msg.text
                ? msg.text
                : rule
                ? pick(rule.reply, lang)
                : '';

              return (
                <div key={msg.id} className="flex flex-col items-start gap-1">
                  <div className="max-w-[88%] rounded-[14px] bg-[#F1F4F3] text-[#17211F] px-3.5 py-2.5 text-[13px] leading-[1.6]">
                    <p>{bodyText}</p>
                    {rule?.link && (
                      <button
                        type="button"
                        onClick={() => navigateTarget(rule.link!.target)}
                        className="mt-1.5 text-[12px] font-bold text-[#0F6E64] hover:text-[#0B5249] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>
                          {pick(rule.link.label, lang)} {arrowChar(lang)}
                        </span>
                      </button>
                    )}
                  </div>
                  {!msg.isWelcome && (
                    <span className="text-[10px] text-[#5B6763] px-1">
                      {msg.source === 'gemini' ? 'Gemini' : pick(STRINGS.advisor.localTag, lang)}
                    </span>
                  )}
                </div>
              );
            })}

            {typing && (
              <div className="flex justify-start">
                <div className="rounded-[14px] bg-[#F1F4F3] text-[#5B6763] px-3.5 py-2 text-[12px] font-medium">
                  {pick(STRINGS.advisor.typing, lang)}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Suggestion chips */}
          <div className="flex flex-wrap gap-1.5">
            {STRINGS.advisor.suggestions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => submitQuestion(pick(s.text, lang))}
                className="min-h-[34px] px-3 py-1 rounded-full bg-[#F5F6F4] hover:bg-[#EEF6F5] border border-[#E3E8E6] text-[12px] font-semibold text-[#17211F] transition-colors cursor-pointer"
              >
                {pick(s.text, lang)}
              </button>
            ))}
          </div>

          {/* Input form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuestion(question);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={pick(STRINGS.advisor.placeholder, lang)}
              aria-label={pick(STRINGS.advisor.placeholder, lang)}
              className="flex-1 min-w-0 h-[44px] px-3.5 rounded-[12px] bg-[#F5F6F4] border border-[#D0D7D4] text-[13px] text-[#17211F] focus:outline-none focus:border-[#0F6E64] focus:bg-white"
            />
            <button
              type="submit"
              aria-label={pick(STRINGS.advisor.send, lang)}
              className="w-[44px] h-[44px] rounded-[12px] bg-[#0F6E64] hover:bg-[#0B5249] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Icon name={isRtl ? 'send-rtl' : 'send-ltr'} size={18} />
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
};
