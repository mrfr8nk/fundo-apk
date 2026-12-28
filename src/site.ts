export const site = {
  name: 'Fundo AI',
  tagline: 'Learn • Create • Build • Excel',
  // Fundo AI backend (the Flask site in /web). Can be changed in More → Server.
  defaultApi: 'https://fundoai.synapex.co.zw',
  whatsapp: '263776046121',
  whatsappPretty: '+263 77 604 6121',
  creator: 'Darrell Mucheri',
  partner: 'Crejinai Makanyisa',
} as const
export const waLink = (t = 'Hi Fundo AI') => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t)}`
