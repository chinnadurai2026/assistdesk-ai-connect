// Fictional, public help articles returned by the demo's read-only MCP tool.

export const ARTICLES = [
  {
    id: 'account-access',
    title: 'Trouble signing in',
    category: 'Account',
    tags: ['login', 'sign in', 'password', 'account', 'locked'],
    body: 'Check that the email address is spelled correctly and that Caps Lock is off. If the password is not accepted, use the password reset link on the sign-in page. For a locked account, contact your organization’s help desk through its usual verified channel.',
  },
  {
    id: 'password-reset',
    title: 'Reset a forgotten password',
    category: 'Account',
    tags: ['password', 'reset', 'forgot', 'email'],
    body: 'Use the password reset link on the official sign-in page. Open the reset message only if you requested it. If no message arrives after a few minutes, check your spam folder or contact your organization’s help desk.',
  },
  {
    id: 'wifi-basics',
    title: 'Basic Wi-Fi troubleshooting',
    category: 'Network',
    tags: ['wifi', 'wi-fi', 'wireless', 'internet', 'network', 'connection'],
    body: 'Confirm Wi-Fi is enabled and airplane mode is off. Reconnect to the approved network and check whether another trusted site loads. If the problem continues, note the time and contact the network support team. Do not share a Wi-Fi password in chat.',
  },
  {
    id: 'remote-access',
    title: 'Remote access checklist',
    category: 'Remote work',
    tags: ['remote', 'vpn', 'work from home', 'access'],
    body: 'Use only the remote access app and sign-in page provided by your organization. Check your internet connection, device date and time, and multi-factor prompt. Never approve a sign-in request you did not start. Contact the help desk if access still fails.',
  },
  {
    id: 'software-request',
    title: 'Request approved software',
    category: 'Software',
    tags: ['software', 'install', 'application', 'app', 'request'],
    body: 'Use your organization’s approved software request process. Include the application name, business reason, and device type in that official request. Do not install software from an unverified download link or share administrator credentials.',
  },
];

export const SEARCH_ARTICLES = 'search_help_articles';

export const HELP_DESK_TOOLS = [
  {
    name: SEARCH_ARTICLES,
    description: 'Search the demo help centre for public, fictional support articles. This tool cannot access accounts or tickets.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          minLength: 2,
          maxLength: 120,
          description: 'A short support topic, such as Wi-Fi or password reset.',
        },
      },
      required: ['query'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
];

export function searchArticles(args = {}) {
  const query = args.query;
  if (typeof query !== 'string') {
    return { error: 'query must be text.' };
  }
  const normalized = query.trim().toLowerCase();
  if (normalized.length < 2 || normalized.length > 120) {
    return { error: 'query must contain between 2 and 120 characters.' };
  }

  const words = normalized.split(/\s+/);
  const matches = ARTICLES.map((article) => {
    const haystack = `${article.title} ${article.category} ${article.tags.join(' ')} ${article.body}`.toLowerCase();
    const score = words.reduce((total, word) => total + (haystack.includes(word) ? 1 : 0), 0);
    return { article, score };
  })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ article }) => ({ id: article.id, title: article.title, category: article.category, body: article.body }));

  return { articles: matches };
}
