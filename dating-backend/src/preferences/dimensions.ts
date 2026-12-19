/**
 * Compatibility dimensions. Options are ordered so neighbouring values count
 * as "close". `topic` and `aligned` feed the explanation templates.
 * Every option is a legitimate preference; none is better than another.
 */
export interface DimensionDefinition {
  key: string;
  label: string;
  topic: string; // "You have different expectations around {topic}."
  options: { value: string; label: string; aligned: string }[]; // aligned: "You both {aligned}."
}

export const COMPATIBILITY_DIMENSIONS: DimensionDefinition[] = [
  {
    key: 'communication_style',
    label: 'Communication style',
    topic: 'how you like to communicate',
    options: [
      {
        value: 'quick_frequent',
        label: 'Quick, frequent messages',
        aligned: 'enjoy quick, frequent back-and-forth',
      },
      {
        value: 'mix',
        label: 'A mix',
        aligned: 'like a mix of quick and thoughtful messages',
      },
      {
        value: 'intentional',
        label: 'Fewer, thoughtful messages',
        aligned: 'prefer intentional, thoughtful messages',
      },
    ],
  },
  {
    key: 'emotional_support',
    label: 'Emotional support',
    topic: 'emotional support',
    options: [
      {
        value: 'listen',
        label: 'Mostly listening',
        aligned: 'value being listened to',
      },
      {
        value: 'mix',
        label: 'Listening and practical help',
        aligned: 'value both listening and practical help',
      },
      {
        value: 'practical',
        label: 'Mostly practical help',
        aligned: 'value practical support',
      },
    ],
  },
  {
    key: 'independence',
    label: 'Personal independence',
    topic: 'independence',
    options: [
      {
        value: 'high',
        label: 'Lots of independent time',
        aligned: 'value maintaining independent hobbies and time',
      },
      {
        value: 'balanced',
        label: 'Balanced',
        aligned: 'like a balance of together and independent time',
      },
      {
        value: 'together',
        label: 'Mostly together',
        aligned: 'enjoy doing most things together',
      },
    ],
  },
  {
    key: 'communication_frequency',
    label: 'Communication frequency',
    topic: 'how often you stay in touch',
    options: [
      {
        value: 'daily',
        label: 'Most days',
        aligned: 'prefer consistent communication throughout the week',
      },
      {
        value: 'few_times_week',
        label: 'A few times a week',
        aligned: 'like checking in a few times a week',
      },
      {
        value: 'flexible',
        label: 'Flexible',
        aligned: 'are comfortable with a flexible rhythm',
      },
    ],
  },
  {
    key: 'social_lifestyle',
    label: 'Social lifestyle',
    topic: 'social plans',
    options: [
      {
        value: 'homebody',
        label: 'Mostly quiet nights in',
        aligned: 'enjoy quieter nights in',
      },
      {
        value: 'mix',
        label: 'A mix',
        aligned: 'like a mix of social plans and quiet time',
      },
      {
        value: 'social',
        label: 'Very social',
        aligned: 'enjoy an active social life',
      },
    ],
  },
  {
    key: 'conflict_style',
    label: 'Conflict resolution',
    topic: 'working through disagreements',
    options: [
      {
        value: 'talk_now',
        label: 'Talk it through right away',
        aligned: 'prefer to talk disagreements through early',
      },
      {
        value: 'space_then_talk',
        label: 'Space first, then talk',
        aligned: 'like some space before talking things through',
      },
      {
        value: 'written',
        label: 'Write or message first',
        aligned: 'find writing helpful in disagreements',
      },
    ],
  },
  {
    key: 'shared_responsibility',
    label: 'Shared responsibility',
    topic: 'sharing everyday responsibilities',
    options: [
      {
        value: 'even',
        label: 'Split evenly',
        aligned: 'want responsibilities shared evenly',
      },
      {
        value: 'by_strengths',
        label: 'Split by strengths',
        aligned: 'like splitting responsibilities by strengths',
      },
      {
        value: 'as_we_go',
        label: 'Figure it out as we go',
        aligned: 'prefer to work out responsibilities as you go',
      },
    ],
  },
  {
    key: 'relationship_intent',
    label: 'Relationship intentions',
    topic: 'what you are each looking for',
    options: [
      {
        value: 'long_term',
        label: 'Long-term',
        aligned: 'are looking for something long-term',
      },
      {
        value: 'open',
        label: 'Open to serious',
        aligned: 'are open to things becoming serious',
      },
      {
        value: 'casual',
        label: 'Casual',
        aligned: 'are looking for something casual',
      },
    ],
  },
  {
    key: 'personal_space',
    label: 'Personal space',
    topic: 'personal space',
    options: [
      {
        value: 'lots',
        label: 'Plenty of personal space',
        aligned: 'value plenty of personal space',
      },
      {
        value: 'some',
        label: 'Some personal space',
        aligned: 'like some personal space',
      },
      {
        value: 'little',
        label: 'Little need for space',
        aligned: 'enjoy lots of time together',
      },
    ],
  },
  {
    key: 'planning_initiative',
    label: 'Planning and initiative',
    topic: 'planning and initiative',
    options: [
      {
        value: 'take_turns',
        label: 'Take turns planning',
        aligned: 'like taking turns with planning',
      },
      {
        value: 'i_plan',
        label: 'I like to plan',
        aligned: 'enjoy taking the lead on plans',
      },
      {
        value: 'together',
        label: 'Plan together',
        aligned: 'like planning together',
      },
      {
        value: 'spontaneous',
        label: 'Spontaneous',
        aligned: 'enjoy spontaneous plans',
      },
    ],
  },
];

export const IMPORTANCE_LEVELS = [
  'important',
  'flexible',
  'dealbreaker',
] as const;
export type Importance = (typeof IMPORTANCE_LEVELS)[number];
