export const CATEGORIES = [
  { name: 'Geolocation Intelligence', icon: '📍', order: 1, description: 'Pinpoint and verify the physical location behind digital evidence.' },
  { name: 'Reverse Image Search', icon: '🖼️', order: 2, description: 'Find the origin and other appearances of an image across the web.' },
  { name: 'Breach & Leak Databases', icon: '🔓', order: 3, description: 'Search leaked credential and breach databases for exposure.' },
  { name: 'Phone Intelligence', icon: '☎️', order: 4, description: 'Carrier lookup, reputation, and identity tools for phone numbers.' },
];

export const TOOLS_BY_CATEGORY = {
  'Geolocation Intelligence': [
    { name: 'IPinfo', link: 'https://ipinfo.io', description: 'Resolves an IP address to its approximate geographic location, ISP, and hosting details.', shortDescription: 'IP address geolocation and ISP lookup.', pricingType: 'Freemium', sourceType: 'Website', tags: ['geolocation', 'ip'] },
    { name: 'Wigle', link: 'https://wigle.net', description: 'Crowdsourced database mapping the physical location of wireless access points worldwide.', shortDescription: 'Crowdsourced wireless network geolocation.', pricingType: 'Free', sourceType: 'Website', tags: ['geolocation', 'wifi'] },
    { name: 'What3Words', link: 'https://what3words.com', description: 'Encodes any 3x3 meter location on Earth as a unique three-word address for precise referencing.', shortDescription: 'Precise three-word location addressing.', pricingType: 'Free', sourceType: 'Website', tags: ['geolocation'] },
    { name: 'SunCalc', link: 'https://suncalc.org', description: 'Models sun position and shadow length at a given time and place, useful for verifying photo geolocation claims.', shortDescription: 'Sun position and shadow analysis for verification.', pricingType: 'Free', sourceType: 'Website', tags: ['geolocation', 'verification'] },
    { name: 'Overpass Turbo', link: 'https://overpass-turbo.eu', description: 'Web IDE for running custom OpenStreetMap queries to find and verify geographic features.', shortDescription: 'OpenStreetMap query IDE for geo-verification.', pricingType: 'Free', sourceType: 'Website', tags: ['geolocation', 'mapping'] },
    { name: 'Flightradar24', link: 'https://www.flightradar24.com', description: 'Real-time global flight tracking useful for correlating air traffic with ground-level events.', shortDescription: 'Real-time global flight tracking.', pricingType: 'Freemium', sourceType: 'Website', tags: ['geolocation', 'tracking'] },
  ],
  'Reverse Image Search': [
    { name: 'TinEye', link: 'https://tineye.com', description: 'Reverse image search engine that finds where an image appears elsewhere online and its earliest known use.', shortDescription: 'Reverse image search and origin tracing.', pricingType: 'Freemium', sourceType: 'Website', tags: ['image', 'search'] },
    { name: 'Google Images', link: 'https://images.google.com', description: 'Upload or paste an image URL to find visually similar images and matching pages across the web.', shortDescription: 'Visual search for similar images.', pricingType: 'Free', sourceType: 'Website', tags: ['image', 'search'] },
    { name: 'Yandex Images', link: 'https://yandex.com/images', description: 'Reverse image search with strong facial recognition matching, often surfacing results other engines miss.', shortDescription: 'Reverse image search with strong face matching.', pricingType: 'Free', sourceType: 'Website', tags: ['image', 'search'] },
    { name: 'PimEyes', link: 'https://pimeyes.com', description: 'Facial recognition search engine that finds other photos of a face appearing across the public web.', shortDescription: 'Facial recognition reverse image search.', pricingType: 'Paid', sourceType: 'Website', tags: ['image', 'facial-recognition'] },
    { name: 'Bing Visual Search', link: 'https://www.bing.com/visualsearch', description: 'Microsoft\'s reverse image search with object and landmark recognition inside images.', shortDescription: 'Visual search with object recognition.', pricingType: 'Free', sourceType: 'Website', tags: ['image', 'search'] },
    { name: 'Berify', link: 'https://www.berify.com', description: 'Monitors the web for unauthorized use of specific images and alerts on new matches.', shortDescription: 'Ongoing image use monitoring service.', pricingType: 'Paid', sourceType: 'Website', tags: ['image', 'monitoring'] },
  ],
  'Breach & Leak Databases': [
    { name: 'DeHashed', link: 'https://dehashed.com', description: 'Searches a massive index of breached credentials, usernames, and personal data.', shortDescription: 'Search indexed breach and credential data.', pricingType: 'Paid', sourceType: 'Website', tags: ['breach', 'credentials'] },
    { name: 'Intelligence X', link: 'https://intelx.io', description: 'Search engine and data archive covering leaks, darknet content, and historical document caches.', shortDescription: 'Leak, darknet, and document archive search.', pricingType: 'Freemium', sourceType: 'Website', tags: ['breach', 'archive'] },
    { name: 'LeakCheck', link: 'https://leakcheck.io', description: 'Checks emails, usernames, or phone numbers against a continuously updated breach database.', shortDescription: 'Breach lookup by email, username, or phone.', pricingType: 'Freemium', sourceType: 'Website', tags: ['breach'] },
    { name: 'BreachDirectory', link: 'https://breachdirectory.org', description: 'Free searchable index of leaked databases for checking credential exposure.', shortDescription: 'Free searchable leaked-database index.', pricingType: 'Free', sourceType: 'Website', tags: ['breach'] },
    { name: 'Snusbase', link: 'https://snusbase.com', description: 'Searches a large index of database breaches with support for partial and wildcard queries.', shortDescription: 'Breach database search with wildcard queries.', pricingType: 'Paid', sourceType: 'Website', tags: ['breach'] },
    { name: 'Firefox Monitor', link: 'https://monitor.firefox.com', description: "Mozilla's free breach-monitoring service that alerts when an email appears in a new breach.", shortDescription: 'Free ongoing breach exposure monitoring.', pricingType: 'Free', sourceType: 'Website', tags: ['breach', 'monitoring'] },
  ],
  'Phone Intelligence': [
    { name: 'NumLookup', link: 'https://www.numlookup.com', description: 'Free reverse phone lookup showing carrier, line type, and location for a phone number.', shortDescription: 'Free reverse phone number lookup.', pricingType: 'Free', sourceType: 'Website', tags: ['phone', 'lookup'] },
    { name: 'Truecaller', link: 'https://www.truecaller.com', description: 'Crowdsourced caller ID and spam-detection database covering billions of phone numbers.', shortDescription: 'Crowdsourced caller ID and spam detection.', pricingType: 'Freemium', sourceType: 'Website', tags: ['phone', 'caller-id'] },
    { name: 'PhoneInfoga', link: 'https://github.com/sundowndev/phoneinfoga', description: 'Advanced open-source framework for scanning phone numbers using only free resources.', shortDescription: 'Open-source phone number OSINT framework.', pricingType: 'Open Source', sourceType: 'GitHub', tags: ['phone', 'framework'] },
    { name: 'Sync.me', link: 'https://sync.me', description: 'Identifies unknown callers and blocks spam using a large community-sourced number database.', shortDescription: 'Caller identification and spam blocking.', pricingType: 'Freemium', sourceType: 'Website', tags: ['phone', 'caller-id'] },
    { name: 'Free Carrier Lookup', link: 'https://freecarrierlookup.com', description: 'Identifies the mobile carrier associated with a given phone number at no cost.', shortDescription: 'Free mobile carrier identification.', pricingType: 'Free', sourceType: 'Website', tags: ['phone', 'carrier'] },
    { name: 'OpenCNAM', link: 'https://www.opencnam.com', description: 'API service for caller ID name (CNAM) lookups, commonly used to enrich phone number data.', shortDescription: 'Caller ID name (CNAM) lookup API.', pricingType: 'Freemium', sourceType: 'Website', tags: ['phone', 'api'] },
  ],
};

export const PREMIUM_TOOL_NAMES = ['PimEyes', 'DeHashed', 'Truecaller'];

export default { CATEGORIES, TOOLS_BY_CATEGORY, PREMIUM_TOOL_NAMES };
