/**
 * Relationship Readiness question bank: original, gender-neutral questions
 * written for Flick. They are not taken or adapted from any licensed
 * instrument, and they are NOT clinically validated.
 *
 * Design rules:
 * - No option is "correct" and nothing is scored. Each option maps to a
 *   neutral, self-described statement (`theme`) shown only to the user.
 * - An optional `growth` line appears only when the user picked an option
 *   that hints they'd like to work on something; it is always phrased as an
 *   invitation, never a deficit.
 * - Circumstances (single parent, introvert, grief, small social circle,
 *   neurodivergence, disability, recent divorce) are never framed as worse.
 * - Every question can be skipped.
 */

export type QuestionFormat =
  | 'situational'
  | 'multiple_choice'
  | 'likert'
  | 'preference'
  | 'reflection';

export const READINESS_CATEGORIES = {
  reciprocity: 'Emotional reciprocity',
  availability: 'Emotional availability',
  self_regulation: 'Emotional self-regulation',
  accountability: 'Personal accountability',
  support_network: 'Support networks',
  independent_interests: 'Independent interests',
  conflict: 'Conflict resolution',
  consistency: 'Communication consistency',
  boundaries: 'Boundaries',
  mental_load: 'Shared mental load',
  expectations: 'Relationship expectations',
  initiative: 'Initiative and mutual effort',
  interdependence: 'Healthy interdependence',
  intentions: 'Dating intentions',
  burnout: 'Dating burnout',
} as const;

export type ReadinessCategory = keyof typeof READINESS_CATEGORIES;

export interface QuestionOption {
  id: string;
  label: string;
  /** Neutral, self-described statement shown to the user only. */
  theme: string;
  /** Optional invitation shown in "growth opportunities". */
  growth?: string;
}

export interface QuestionDefinition {
  id: string;
  category: ReadinessCategory;
  format: QuestionFormat;
  prompt: string;
  /** Allow choosing more than one option. */
  multi?: boolean;
  options: QuestionOption[];
}

/** Likert helper: agreement scale with neutral statements for each end and the middle. */
function likert(
  agree: string,
  neutral: string,
  disagree: string,
): QuestionOption[] {
  return [
    { id: 'l5', label: 'Strongly agree', theme: agree },
    { id: 'l4', label: 'Agree', theme: agree },
    { id: 'l3', label: 'Neither / it depends', theme: neutral },
    { id: 'l2', label: 'Disagree', theme: disagree },
    { id: 'l1', label: 'Strongly disagree', theme: disagree },
  ];
}

export const QUESTION_BANK: QuestionDefinition[] = [
  // ── Emotional reciprocity ───────────────────────────────────────────────
  {
    id: 'rec-01',
    category: 'reciprocity',
    format: 'situational',
    prompt:
      "You've spent most of a call talking through a rough week. Near the end, what usually happens?",
    options: [
      {
        id: 'a',
        label: 'I make a point of asking how their week went',
        theme: 'You make room for the other person after you share.',
      },
      {
        id: 'b',
        label: 'It depends on how much time is left',
        theme: 'You balance sharing with practical limits like time.',
      },
      {
        id: 'c',
        label: 'I often realize later I did most of the talking',
        theme: 'You notice afterwards when a conversation was one-sided.',
        growth: 'Try a quick "and how are you, really?" before wrapping up.',
      },
      {
        id: 'd',
        label: 'They usually bring up their side without prompting',
        theme: 'You tend to connect with people who share openly.',
      },
    ],
  },
  {
    id: 'rec-02',
    category: 'reciprocity',
    format: 'likert',
    prompt:
      'When someone supports me, I find it natural to offer support back.',
    options: likert(
      'Giving support back feels natural to you.',
      'How you return support depends on the situation.',
      'Offering support back is something you are still finding your way with.',
    ),
  },
  {
    id: 'rec-03',
    category: 'reciprocity',
    format: 'reflection',
    prompt:
      'Think of a time support felt balanced between you and someone close. What made it feel that way?',
    options: [],
  },

  // ── Emotional availability ──────────────────────────────────────────────
  {
    id: 'ava-01',
    category: 'availability',
    format: 'multiple_choice',
    prompt:
      'Right now, how much room do you have in your life for getting to know someone new?',
    options: [
      {
        id: 'a',
        label: 'Plenty, I am ready to invest time',
        theme: 'You have room to invest in someone new.',
      },
      {
        id: 'b',
        label: 'Some, alongside other priorities',
        theme: 'You are fitting dating alongside other priorities.',
      },
      {
        id: 'c',
        label: 'Limited, because of caregiving, work or recovery',
        theme: 'You know your current capacity and want a pace that fits it.',
      },
      {
        id: 'd',
        label: "I'm not sure yet",
        theme: 'You are still figuring out how much room you have.',
        growth: 'Check in with yourself about what pace would feel good.',
      },
    ],
  },
  {
    id: 'ava-02',
    category: 'availability',
    format: 'likert',
    prompt:
      "I can usually tell when I'm too drained to be present with someone.",
    options: likert(
      'You can usually tell when you need to recharge first.',
      'Sometimes you notice your energy, sometimes it sneaks up on you.',
      'Your energy levels can be hard to read in the moment.',
    ),
  },
  {
    id: 'ava-03',
    category: 'availability',
    format: 'situational',
    prompt:
      'A match wants to talk about something heavy while you are already stretched thin. What do you most likely do?',
    options: [
      {
        id: 'a',
        label: 'Listen anyway, and pay for it later',
        theme: 'You show up for people even when it costs you.',
        growth:
          'It is okay to say "I want to hear this properly. Can we talk tonight?"',
      },
      {
        id: 'b',
        label: 'Say I want to give it proper attention later',
        theme: 'You protect your attention so you can give it fully.',
      },
      {
        id: 'c',
        label: 'Offer a short check-in now and more later',
        theme: 'You find middle ground between their needs and yours.',
      },
      {
        id: 'd',
        label: 'It depends a lot on who it is',
        theme: 'How available you are depends on the relationship.',
      },
    ],
  },

  // ── Emotional self-regulation ───────────────────────────────────────────
  {
    id: 'reg-01',
    category: 'self_regulation',
    format: 'multiple_choice',
    prompt: 'When you feel lonely, what do you typically do first?',
    multi: true,
    options: [
      {
        id: 'a',
        label: 'Reach out to a friend or family member',
        theme: 'You reach out to people you trust when you feel lonely.',
      },
      {
        id: 'b',
        label: 'Do something I enjoy on my own',
        theme: 'You have solo activities that help when you feel lonely.',
      },
      {
        id: 'c',
        label: 'Go somewhere with people around, even strangers',
        theme: 'Being around people helps you feel less alone.',
      },
      {
        id: 'd',
        label: 'Message whoever I am dating',
        theme: 'You turn to a dating connection for company.',
        growth:
          'Having a few different sources of comfort can take pressure off new connections.',
      },
      {
        id: 'e',
        label: 'Sit with it until it passes',
        theme: 'You let feelings run their course.',
      },
    ],
  },
  {
    id: 'reg-02',
    category: 'self_regulation',
    format: 'situational',
    prompt:
      "A match hasn't replied for a day after a great conversation. What is closest to your reaction?",
    options: [
      {
        id: 'a',
        label: "I assume they're busy and carry on with my day",
        theme: 'You give people the benefit of the doubt on reply times.',
      },
      {
        id: 'b',
        label: 'I wonder a bit, then let it go',
        theme: 'You notice uncertainty and can set it aside.',
      },
      {
        id: 'c',
        label: 'I find it hard to focus until they reply',
        theme: 'Waiting for replies can take up a lot of your headspace.',
        growth:
          'Try an anchor activity while you wait: something that is fully yours.',
      },
      {
        id: 'd',
        label: 'I send a light follow-up',
        theme: 'You prefer to gently reconnect rather than wait.',
      },
    ],
  },
  {
    id: 'reg-03',
    category: 'self_regulation',
    format: 'likert',
    prompt:
      'When I am upset, I prefer to take some time before talking it through.',
    options: likert(
      'You like to cool down before talking things through.',
      'Whether you need time first depends on the situation.',
      'You prefer to talk things through right away.',
    ),
  },

  // ── Personal accountability ─────────────────────────────────────────────
  {
    id: 'acc-01',
    category: 'accountability',
    format: 'situational',
    prompt:
      'You realize you said something hurtful during a disagreement. What do you usually do?',
    options: [
      {
        id: 'a',
        label: 'Apologize for that part specifically',
        theme: 'You name your specific part when you apologize.',
      },
      {
        id: 'b',
        label: 'Wait until things calm down, then bring it up',
        theme: 'You revisit your part once things are calmer.',
      },
      {
        id: 'c',
        label: 'Show it through actions rather than words',
        theme: 'You tend to make amends through actions.',
      },
      {
        id: 'd',
        label: 'Find it hard to bring up again',
        theme: 'Revisiting a hard moment is not easy for you.',
        growth: 'A short "I didn\'t like how I said that" can go a long way.',
      },
    ],
  },
  {
    id: 'acc-02',
    category: 'accountability',
    format: 'multiple_choice',
    prompt:
      'When was the last time you acknowledged your own contribution to a disagreement?',
    options: [
      {
        id: 'a',
        label: 'Within the last month',
        theme: 'You have recently acknowledged your part in a disagreement.',
      },
      {
        id: 'b',
        label: 'Within the last year',
        theme: 'You can recall acknowledging your part in a disagreement.',
      },
      {
        id: 'c',
        label: "I can't remember a specific time",
        theme: 'You do not have a recent example in mind, which is common.',
        growth:
          'Next time, notice one small thing you could own, even if most of it was not on you.',
      },
      {
        id: 'd',
        label: "I haven't had disagreements recently",
        theme: 'Disagreements have not come up much lately.',
      },
    ],
  },
  {
    id: 'acc-03',
    category: 'accountability',
    format: 'likert',
    prompt:
      'I can admit a mistake even when the other person was also in the wrong.',
    options: likert(
      'You can own your part even when it is shared.',
      'Owning your part depends on the circumstances.',
      'Owning your part when blame is shared feels hard right now.',
    ),
  },

  // ── Social support networks ─────────────────────────────────────────────
  {
    id: 'sup-01',
    category: 'support_network',
    format: 'multiple_choice',
    prompt:
      'When you go through something stressful, who do you typically turn to for support?',
    multi: true,
    options: [
      {
        id: 'a',
        label: 'Close friends',
        theme: 'Friends are part of your support system.',
      },
      {
        id: 'b',
        label: 'Family',
        theme: 'Family is part of your support system.',
      },
      {
        id: 'c',
        label: 'A therapist, counselor or support group',
        theme: 'You use professional or group support.',
      },
      {
        id: 'd',
        label: 'Online communities',
        theme: 'Online communities are part of your support system.',
      },
      {
        id: 'e',
        label: 'A partner or person I am dating',
        theme: 'You lean on a partner for support.',
      },
      {
        id: 'f',
        label: 'Mostly myself',
        theme: 'You often work through stress on your own.',
      },
    ],
  },
  {
    id: 'sup-02',
    category: 'support_network',
    format: 'situational',
    prompt:
      'How do you keep up with friendships while you are in a relationship?',
    options: [
      {
        id: 'a',
        label: 'Regular plans that stay on the calendar',
        theme: 'You keep regular time for friends.',
      },
      {
        id: 'b',
        label: 'Loosely: we catch up when we can',
        theme: 'Your friendships are flexible and low-maintenance.',
      },
      {
        id: 'c',
        label: 'I tend to see friends less',
        theme: 'Friend time tends to shrink when you are seeing someone.',
        growth:
          'Consider protecting one standing friend plan, even a small one.',
      },
      {
        id: 'd',
        label: 'My circle is small, and that suits me',
        theme: 'A small circle suits you.',
      },
    ],
  },
  {
    id: 'sup-03',
    category: 'support_network',
    format: 'reflection',
    prompt: 'Who or what helps you feel steady when dating feels uncertain?',
    options: [],
  },

  // ── Independent interests ───────────────────────────────────────────────
  {
    id: 'ind-01',
    category: 'independent_interests',
    format: 'multiple_choice',
    prompt: 'Which of these do you have that is just yours?',
    multi: true,
    options: [
      {
        id: 'a',
        label: 'A hobby or creative outlet',
        theme: 'You have a hobby or creative outlet of your own.',
      },
      {
        id: 'b',
        label: 'Physical activity or sport',
        theme: 'Movement or sport is part of your life.',
      },
      {
        id: 'c',
        label: 'Learning something',
        theme: 'You enjoy learning on your own terms.',
      },
      {
        id: 'd',
        label: 'Community, faith or volunteering',
        theme: 'You are part of a community or cause.',
      },
      {
        id: 'e',
        label: 'Honestly, not much right now',
        theme: 'Your time is mostly spoken for right now.',
        growth:
          'Even 20 minutes a week for something that is yours can be grounding.',
      },
    ],
  },
  {
    id: 'ind-02',
    category: 'independent_interests',
    format: 'likert',
    prompt:
      'I would keep doing my favorite activities even if a partner did not share them.',
    options: likert(
      'You keep your own interests, shared or not.',
      'Keeping your interests depends on the relationship.',
      'You tend to adapt your interests to a partner.',
    ),
  },
  {
    id: 'ind-03',
    category: 'independent_interests',
    format: 'preference',
    prompt: 'How much do you want a partner to join in your interests?',
    options: [
      {
        id: 'a',
        label: 'Mostly separate is great',
        theme: 'You enjoy having interests that stay separate.',
      },
      {
        id: 'b',
        label: 'A mix of shared and separate',
        theme: 'You like a mix of shared and separate interests.',
      },
      {
        id: 'c',
        label: 'I would love to share most of them',
        theme: 'You would love to share most interests with a partner.',
      },
    ],
  },

  // ── Conflict resolution ─────────────────────────────────────────────────
  {
    id: 'con-01',
    category: 'conflict',
    format: 'situational',
    prompt: 'How do you usually handle a disagreement with a partner?',
    options: [
      {
        id: 'a',
        label: 'Talk it through soon, while it is fresh',
        theme: 'You like to address disagreements early.',
      },
      {
        id: 'b',
        label: 'Take space first, then talk',
        theme: 'You prefer some space before working things out.',
      },
      {
        id: 'c',
        label: 'Write my thoughts down or message first',
        theme: 'Writing helps you express yourself in a disagreement.',
      },
      {
        id: 'd',
        label: 'Let small things go entirely',
        theme: 'You let minor disagreements go.',
      },
      {
        id: 'e',
        label: 'Avoid it, and it sometimes builds up',
        theme: 'Disagreements can feel easier to avoid.',
        growth: 'Try naming one small concern early, before it builds.',
      },
    ],
  },
  {
    id: 'con-02',
    category: 'conflict',
    format: 'preference',
    prompt: 'During a disagreement, what helps you most from the other person?',
    multi: true,
    options: [
      {
        id: 'a',
        label: 'Hearing that they understand my side',
        theme: 'Feeling understood helps you in disagreements.',
      },
      {
        id: 'b',
        label: 'A concrete plan to fix things',
        theme: 'Practical solutions help you in disagreements.',
      },
      {
        id: 'c',
        label: 'Patience if I need time',
        theme: 'Patience with your pace helps you in disagreements.',
      },
      {
        id: 'd',
        label: 'Humor once things cool down',
        theme: 'Lightness after tension helps you reconnect.',
      },
    ],
  },
  {
    id: 'con-03',
    category: 'conflict',
    format: 'reflection',
    prompt:
      'What is one thing you would like to do differently in your next disagreement?',
    options: [],
  },

  // ── Communication consistency ───────────────────────────────────────────
  {
    id: 'cns-01',
    category: 'consistency',
    format: 'preference',
    prompt:
      'While getting to know someone, how often do you like to be in touch?',
    options: [
      {
        id: 'a',
        label: 'Most days',
        theme: 'You like being in touch most days.',
      },
      {
        id: 'b',
        label: 'A few times a week',
        theme: 'A few times a week feels right to you.',
      },
      {
        id: 'c',
        label: 'It varies, and that is fine',
        theme: 'You are comfortable with a varying rhythm.',
      },
    ],
  },
  {
    id: 'cns-02',
    category: 'consistency',
    format: 'situational',
    prompt:
      "Your week suddenly gets busy and you won't be able to reply much. What do you usually do?",
    options: [
      {
        id: 'a',
        label: 'Give my match a quick heads-up',
        theme: 'You give a heads-up when you will be less available.',
      },
      {
        id: 'b',
        label: 'Reply when I can without explaining',
        theme: 'You reply when you can and keep it simple.',
      },
      {
        id: 'c',
        label: 'Go quiet and catch up later',
        theme: 'You tend to go quiet during busy stretches.',
        growth: 'A one-line heads-up can keep things warm while you are busy.',
      },
    ],
  },
  {
    id: 'cns-03',
    category: 'consistency',
    format: 'likert',
    prompt:
      "I'd rather get fewer messages that are thoughtful than lots of quick ones.",
    options: likert(
      'You value intentional, thoughtful communication.',
      'You enjoy both quick and thoughtful messages.',
      'You enjoy frequent, quick back-and-forth.',
    ),
  },

  // ── Boundaries ──────────────────────────────────────────────────────────
  {
    id: 'bnd-01',
    category: 'boundaries',
    format: 'situational',
    prompt:
      'Someone you are dating says they would rather not text late at night. How do you respond?',
    options: [
      {
        id: 'a',
        label: 'Thank them and adjust',
        theme: 'You adjust readily when someone shares a boundary.',
      },
      {
        id: 'b',
        label: 'Ask what times work better',
        theme: 'You get curious about what works for the other person.',
      },
      {
        id: 'c',
        label: 'Adjust, but feel a little rejected',
        theme: 'Boundaries can sting a little, even when you respect them.',
        growth:
          'A boundary is often information about their life, not about you.',
      },
      {
        id: 'd',
        label: 'Share my own preferences too',
        theme: 'You use boundaries as a chance to share your own needs.',
      },
    ],
  },
  {
    id: 'bnd-02',
    category: 'boundaries',
    format: 'likert',
    prompt:
      'I find it easy to tell someone when something does not work for me.',
    options: likert(
      'Saying what does not work for you comes fairly easily.',
      'Voicing your limits depends on the person and the moment.',
      'Voicing your own limits is something you are working on.',
    ),
  },
  {
    id: 'bnd-03',
    category: 'boundaries',
    format: 'multiple_choice',
    prompt: 'Which boundaries matter most to you early in dating?',
    multi: true,
    options: [
      {
        id: 'a',
        label: 'Pace of physical intimacy',
        theme: 'The pace of physical intimacy matters to you.',
      },
      {
        id: 'b',
        label: 'How fast things get serious',
        theme: 'The pace of commitment matters to you.',
      },
      {
        id: 'c',
        label: 'Time and availability',
        theme: 'Respect for your time matters to you.',
      },
      {
        id: 'd',
        label: 'Privacy, such as social media and sharing',
        theme: 'Privacy matters to you.',
      },
      {
        id: 'e',
        label: 'Topics I am not ready to discuss yet',
        theme: 'Being able to keep some topics for later matters to you.',
      },
    ],
  },

  // ── Shared mental load ──────────────────────────────────────────────────
  {
    id: 'mlo-01',
    category: 'mental_load',
    format: 'situational',
    prompt:
      'How do you usually divide responsibility for planning activities with someone you are seeing?',
    options: [
      {
        id: 'a',
        label: 'We take turns',
        theme: 'You like taking turns with planning.',
      },
      {
        id: 'b',
        label: 'I usually plan, and I enjoy it',
        theme: 'You enjoy being the planner.',
      },
      {
        id: 'c',
        label: 'I usually plan, and it gets tiring',
        theme: 'You often end up planning and it can wear on you.',
        growth: 'It is fair to ask "want to pick next time?"',
      },
      {
        id: 'd',
        label: 'They usually plan',
        theme: 'You are used to the other person planning.',
        growth:
          'Offering to plan the next one can be a nice way to share the effort.',
      },
      {
        id: 'e',
        label: 'We decide together each time',
        theme: 'You prefer deciding plans together.',
      },
    ],
  },
  {
    id: 'mlo-02',
    category: 'mental_load',
    format: 'preference',
    prompt:
      "In a relationship, how would you like everyday logistics to be handled (remembering dates, booking things, keeping in touch with each other's people)?",
    options: [
      {
        id: 'a',
        label: 'Split roughly evenly',
        theme: 'You would like logistics shared roughly evenly.',
      },
      {
        id: 'b',
        label: 'Split by strengths, even if uneven',
        theme: 'You would like logistics split by what each person is good at.',
      },
      {
        id: 'c',
        label: 'Figure it out as we go',
        theme: 'You prefer to work out logistics as you go.',
      },
    ],
  },
  {
    id: 'mlo-03',
    category: 'mental_load',
    format: 'reflection',
    prompt:
      'Is there anything you have quietly carried in past relationships that you would like to share next time?',
    options: [],
  },

  // ── Relationship expectations ───────────────────────────────────────────
  {
    id: 'exp-01',
    category: 'expectations',
    format: 'multiple_choice',
    prompt:
      'What do you expect from a partner when you are struggling emotionally?',
    multi: true,
    options: [
      {
        id: 'a',
        label: 'To listen without fixing',
        theme: 'When you struggle, you want to be listened to.',
      },
      {
        id: 'b',
        label: 'Help with practical things',
        theme: 'When you struggle, practical help means a lot.',
      },
      {
        id: 'c',
        label: 'Space, with a check-in later',
        theme: 'When you struggle, you want space plus a check-in.',
      },
      {
        id: 'd',
        label: 'Encouragement to lean on others too',
        theme: 'You appreciate a partner who encourages other support too.',
      },
      {
        id: 'e',
        label: 'I am not sure what I need',
        theme: 'You are still discovering what helps when you struggle.',
        growth: 'Noticing what helped last time can make it easier to ask.',
      },
    ],
  },
  {
    id: 'exp-02',
    category: 'expectations',
    format: 'situational',
    prompt: 'How do you support a partner who is experiencing burnout?',
    options: [
      {
        id: 'a',
        label: 'Take a few things off their plate',
        theme: 'You support others by lightening their load.',
      },
      {
        id: 'b',
        label: 'Encourage rest and give space',
        theme: 'You support others by giving them room to rest.',
      },
      {
        id: 'c',
        label: 'Ask what would actually help',
        theme: 'You ask before assuming what someone needs.',
      },
      {
        id: 'd',
        label: "I'm not sure, and I'd want to learn",
        theme: 'You are open to learning how to support someone.',
      },
    ],
  },
  {
    id: 'exp-03',
    category: 'expectations',
    format: 'likert',
    prompt: 'I expect a partner to be reachable most of the day.',
    options: likert(
      'Being reachable during the day matters to you.',
      'Reachability expectations depend on the relationship stage.',
      'You do not expect a partner to be reachable all day.',
    ),
  },

  // ── Initiative and mutual effort ────────────────────────────────────────
  {
    id: 'ini-01',
    category: 'initiative',
    format: 'likert',
    prompt: 'I usually start conversations with people I am interested in.',
    options: likert(
      'You often take the first step.',
      'Who starts depends on the situation.',
      'You tend to let others start.',
    ),
  },
  {
    id: 'ini-02',
    category: 'initiative',
    format: 'preference',
    prompt: 'How important is it to you that effort feels shared early on?',
    options: [
      {
        id: 'a',
        label: 'Very important',
        theme: 'Shared effort early on is very important to you.',
      },
      {
        id: 'b',
        label: 'Somewhat important',
        theme: 'Shared effort matters to you, with some flexibility.',
      },
      {
        id: 'c',
        label: 'Not very: it evens out over time',
        theme: 'You trust effort to even out over time.',
      },
    ],
  },
  {
    id: 'ini-03',
    category: 'initiative',
    format: 'situational',
    prompt: "You've suggested the last three plans. What do you do next?",
    options: [
      {
        id: 'a',
        label: 'Keep suggesting; I like planning',
        theme: 'You are happy to keep initiating.',
      },
      {
        id: 'b',
        label: 'Mention I would love them to pick next',
        theme: 'You ask openly for shared initiative.',
      },
      {
        id: 'c',
        label: 'Wait to see if they suggest something',
        theme: 'You wait and see whether effort is mutual.',
      },
      {
        id: 'd',
        label: 'Quietly lose interest',
        theme: 'Uneven effort can quietly cool your interest.',
        growth:
          'Saying what you would like can give the other person a fair chance.',
      },
    ],
  },

  // ── Healthy interdependence ─────────────────────────────────────────────
  {
    id: 'int-01',
    category: 'interdependence',
    format: 'situational',
    prompt: 'How do you respond when a partner needs time alone?',
    options: [
      {
        id: 'a',
        label: 'Happily use the time for myself',
        theme: 'You are comfortable when a partner takes time alone.',
      },
      {
        id: 'b',
        label: 'Fine, as long as I know roughly when we will reconnect',
        theme: 'A rough reconnect time helps you relax into space.',
      },
      {
        id: 'c',
        label: 'I find it hard not to take it personally',
        theme: 'A partner needing space can feel personal to you.',
        growth:
          'Planning something for yourself during their alone time can help.',
      },
      {
        id: 'd',
        label: 'I need a lot of alone time myself, so it suits me',
        theme: 'You value alone time for both people.',
      },
    ],
  },
  {
    id: 'int-02',
    category: 'interdependence',
    format: 'preference',
    prompt: 'Which balance sounds closest to what you want?',
    options: [
      {
        id: 'a',
        label: 'Two separate lives that overlap',
        theme: 'You want two full lives that overlap.',
      },
      {
        id: 'b',
        label: 'A shared life with independent pockets',
        theme: 'You want a shared life with independent pockets.',
      },
      {
        id: 'c',
        label: 'Doing most things together',
        theme: 'You want to do most things together.',
      },
    ],
  },
  {
    id: 'int-03',
    category: 'interdependence',
    format: 'likert',
    prompt: 'I can feel close to someone even when we spend time apart.',
    options: likert(
      'Closeness survives time apart for you.',
      'Time apart affects closeness differently at different times.',
      'Time together is a big part of feeling close for you.',
    ),
  },

  // ── Dating intentions ───────────────────────────────────────────────────
  {
    id: 'itn-01',
    category: 'intentions',
    format: 'preference',
    prompt: 'What are you hoping to find right now?',
    options: [
      {
        id: 'a',
        label: 'A long-term relationship',
        theme: 'You are looking for something long-term.',
      },
      {
        id: 'b',
        label: 'Something that could become serious',
        theme: 'You are open to things becoming serious.',
      },
      {
        id: 'c',
        label: 'Casual dating',
        theme: 'You are looking for something casual.',
      },
      {
        id: 'd',
        label: 'New friends or company',
        theme: 'You are looking for connection and company.',
      },
      {
        id: 'e',
        label: 'Still figuring it out',
        theme: 'You are still figuring out what you want.',
      },
    ],
  },
  {
    id: 'itn-02',
    category: 'intentions',
    format: 'likert',
    prompt: 'I find it easy to tell a match early on what I am looking for.',
    options: likert(
      'You are comfortable sharing your intentions early.',
      'Sharing intentions depends on how the conversation goes.',
      'Sharing your intentions early does not come easily yet.',
    ),
  },
  {
    id: 'itn-03',
    category: 'intentions',
    format: 'reflection',
    prompt:
      'What would a good first month of dating someone look like for you?',
    options: [],
  },

  // ── Dating burnout ──────────────────────────────────────────────────────
  {
    id: 'brn-01',
    category: 'burnout',
    format: 'multiple_choice',
    prompt: 'How does dating feel lately?',
    options: [
      {
        id: 'a',
        label: 'Energizing',
        theme: 'Dating feels energizing lately.',
      },
      {
        id: 'b',
        label: 'Fine, with ups and downs',
        theme: 'Dating feels steady, with ups and downs.',
      },
      {
        id: 'c',
        label: 'Tiring',
        theme: 'Dating has felt tiring lately.',
        growth: 'A slower pace or a short break are both valid choices.',
      },
      {
        id: 'd',
        label: 'I need a break',
        theme: 'You feel ready for a break from dating.',
        growth: 'Pausing is a healthy choice. Your matches will still be here.',
      },
    ],
  },
  {
    id: 'brn-02',
    category: 'burnout',
    format: 'likert',
    prompt:
      'I sometimes keep swiping or chatting out of habit rather than interest.',
    options: likert(
      'You notice when dating turns into habit.',
      'Sometimes dating feels like habit, sometimes not.',
      'Dating mostly feels intentional for you right now.',
    ),
  },
  {
    id: 'brn-03',
    category: 'burnout',
    format: 'multiple_choice',
    prompt: 'What helps you recharge from dating?',
    multi: true,
    options: [
      {
        id: 'a',
        label: 'Time with friends',
        theme: 'Friends help you recharge from dating.',
      },
      {
        id: 'b',
        label: 'Time completely offline',
        theme: 'Going offline helps you recharge.',
      },
      {
        id: 'c',
        label: 'Focusing on a project or goal',
        theme: 'Focusing on your own goals helps you recharge.',
      },
      {
        id: 'd',
        label: 'Talking it through with someone',
        theme: 'Talking it through helps you recharge.',
      },
      {
        id: 'e',
        label: "I haven't found what works yet",
        theme: 'You are still finding what helps you recharge.',
      },
    ],
  },
];

export const QUESTION_BANK_VERSION = '2026.12.1';
