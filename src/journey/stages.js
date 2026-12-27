/**
 * The home page journey: one system carried from a vague request to production.
 * `side` is where the 3D object sits, opposite the text. What each stage looks
 * like is in scene.js (STAGE); where the threads go is in layouts.js.
 */
export const STAGES = [
  { key: "top", short: "Start", side: 0 },
  {
    key: "explore",
    short: "Explore",
    title: ["Explore", "the requirement"],
    body: "Requests arrive as a pile of notes, opinions and edge cases. I keep asking until the pile turns into a short brief that says what to build and what to leave out.",
    proof: "On MahaKavach, a crowd-safety MVP, that meant risk signals on a dashboard and no push alerts, so people wouldn't learn to ignore them.",
    link: { to: "/behind-the-build/crowd-signals-from-snapshots", label: "How MahaKavach was scoped" },
    action: "Tangle it again",
    side: 1,
  },
  {
    key: "design",
    short: "Design",
    title: ["Design", "the system"],
    body: "Boxes and arrows come before code: where a request goes, who owns the data, and what happens when one part fails.",
    proof: "MahaKavach reads image snapshots instead of live video. That made the whole path buildable, and each layer can be upgraded on its own.",
    link: { to: "/behind-the-build/crowd-signals-from-snapshots", label: "The trade-offs behind it" },
    action: "Send a request",
    side: -1,
  },
  {
    key: "develop",
    short: "Develop",
    title: ["Develop", "it in layers"],
    body: "The drawing becomes software one layer at a time: Python agents that plan, call tools and check their own work, plus the APIs, data and interface around them.",
    proof: "This is the day job at Autoplant System, where I own a field operations platform from requirements to production.",
    link: { to: "/about", label: "Where I've worked" },
    action: "Build it again",
    side: 1,
  },
  {
    key: "test",
    short: "Test",
    title: ["Test", "before release"],
    body: "Everything gets checked before anyone depends on it. Break something here and watch the next pass find it.",
    proof: "This site's own tests run a full production build, then confirm that no draft or unapproved script made it out.",
    link: { to: "/behind-the-build/publishing-without-a-server", label: "How the site is built" },
    action: "Break something",
    side: -1,
  },
  {
    key: "deploy",
    short: "Deploy",
    title: ["Deploy", "and keep watch"],
    body: "A release should be routine: ship it, watch what happens in production, and take what you learn into the next request.",
    proof: "Publishing an article here takes one Markdown file. The page, the sitemap and the feed all come out of the same build.",
    link: { to: "/behind-the-build", label: "Read the build stories" },
    action: "Ship a release",
    side: 1,
  },
];
