
export const serif =
  'font-[family-name:var(--font-display,Georgia,"Times_New_Roman",serif)]';

const u = (id: string, w = 1400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;


export const HERO_IMAGE = u('photo-1611892440504-42a792e24d32', 1200);

export const STATEMENT =
  'We built Grace Suites for travellers who want the calm of a boutique hotel without leaving the city. Every room is meant to feel like a place you could stay a little longer.'; 

export const STORY_PARAGRAPHS = [
  'Grace Suites is managed by MVR and sits in the heart of Kanpur, Uttar Pradesh. Tell the story of how the property began, who built it and why.', 
  'Describe what guests will notice first: the materials, the light, the garden views, the way the staff greet people. Specific details are what make a story believable.', 
];

export const PRINCIPLES = [
  {
    title: 'Rooms that let you rest',
    text: 'Good bedding, warm light and real quiet. Write what you do to make sleep easy here.', 
  },
  {
    title: 'Service that notices',
    text: 'Name one or two small things your team does that guests remember.',
  },
  {
    title: 'Rooted in Kanpur',
    text: 'Say how the hotel connects to the city: local food, local craft, local people.', 
  },
];

export const GALLERY = [
  { label: 'Stay', image: u('photo-1611892440504-42a792e24d32'), position: '40% center' },
  { label: 'Dine', image: u('photo-1414235077428-338989a2e8c0'), position: 'center' },
  { label: 'Unwind', image: u('photo-1571896349842-33c89424de2d'), position: 'center' },
  { label: 'The garden view', image: u('photo-1611892440504-42a792e24d32'), position: '15% center' }, 
];

export const NOTE = {
  paragraphs: [
    'Write a short, personal note here from the owner or manager. Two or three paragraphs is plenty.', 
    'Say what you hope guests feel when they leave, and invite them to tell you if you miss the mark.', 
  ],
  signature: 'The Grace Suites team', 
};
