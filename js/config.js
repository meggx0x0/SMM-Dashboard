
const CONFIG = Object.freeze({

    APP_NAME: "Social Media Management HQ",

    VERSION: "1.0.0",

    SUPABASE_URL: "",

    SUPABASE_PUBLISHABLE_KEY: "",

    TIMEZONE: "America/New_York",

    SECONDARY_TIMEZONE: "Asia/Manila",

    PLATFORMS: Object.freeze([
        "Facebook",
        "Instagram",
        "TikTok",
        "YouTube",
        "LinkedIn"
    ]),

    CONTENT_FORMATS: Object.freeze([
        "Image",
        "Carousel",
        "Reel",
        "Short Video",
        "Story",
        "Text Post",
        "Long-form Video"
    ]),

    CONTENT_STATUSES: Object.freeze([
        "Draft",
        "In Production",
        "Pending Approval",
        "Revision Requested",
        "Approved",
        "Scheduled",
        "Published"
    ]),

    CONTENT_PILLARS: Object.freeze([
        "Educational",
        "Promotional",
        "Brand Awareness",
        "Customer Testimonials",
        "Behind the Scenes",
        "Industry News",
        "Community Engagement"
    ]),

    TREND_STATUSES: Object.freeze([
        "New",
        "Reviewing",
        "Saved",
        "Used",
        "Archived"
    ])

});
