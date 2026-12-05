// JE Design demo mode: a pretend database that lives in the visitor's browser.
// Loaded instead of a real database on demo-*.je-design.co.uk. Everything resets on refresh, except bookings made in this browser, which are kept for 24 hours (then cleared) so My bookings and the diary show them.
window.BKDemo = (function () {
  var DEMO_FILES = {};
  var TODAY = new Date(); TODAY.setHours(12, 0, 0, 0);
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function addD(n) { var d = new Date(TODAY); d.setDate(d.getDate() + n); return iso(d); }
  function uid() { return "d" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
  function logo(name, ink, font) {
    // Sized to the name (measured, never stretched), so "Diary" sits right after it like a real logo
    var fs = 44, w;
    try { var cx = document.createElement("canvas").getContext("2d"); cx.font = fs + "px " + font; w = Math.ceil(cx.measureText(name).width) + 6; } catch (e) { w = Math.ceil(name.length * fs * 0.56) + 6; }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="110" viewBox="0 0 ' + w + ' 110"><text x="2" y="70" font-family="' + font + '" font-size="' + fs + '" fill="' + ink + '">' + name.replace(/&/g, "&amp;") + "</text></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  var HOURS_STD = { "0": null, "1": [540, 1080], "2": [540, 1080], "3": [540, 1200], "4": [540, 1200], "5": [540, 1080], "6": [540, 960] };
  // One demo per plan, so people can see exactly what they'd get
  var PLAN = { nails: "starter", barber: "plus", salon: "plus" };
  var PLANS = {
    starter: { name: "Solo", price: 29, max: 1, f: { page_gallery: true, page_about: true, page_services: true, home_reviews: true, tab_clients: true, tab_reviews: true, tab_services: true, payments: true, staff_accounts: false, phone_calendar: true, app: true, texts: true, forms: true, rebooking: true, waitlist: true, vouchers: true, packages: true, reports: true, offers: true, colours: true, loyalty: true, staff_pay: false, refer: true, photos: true, shop: true, insights: true, noshow: true, take_payments: true } },
    plus: { name: "Team", price: 45, max: 99, f: { page_gallery: true, page_about: true, page_services: true, home_reviews: true, tab_clients: true, tab_reviews: true, tab_services: true, payments: true, staff_accounts: true, phone_calendar: true, app: true, texts: true, forms: true, rebooking: true, waitlist: true, vouchers: true, packages: true, reports: true, offers: true, colours: true, loyalty: true, staff_pay: true, refer: true, photos: true, shop: true, insights: true, noshow: true, take_payments: true } },
    pro: { name: "Team+", price: 45, max: 99, f: { page_gallery: true, page_about: true, page_services: true, home_reviews: true, tab_clients: true, tab_reviews: true, tab_services: true, payments: true, staff_accounts: true, phone_calendar: true, app: true, texts: true, forms: true, rebooking: true, waitlist: true, vouchers: true, packages: true, reports: true, offers: true, colours: true, loyalty: true, staff_pay: true, refer: true, photos: true, shop: true, insights: true, noshow: true, take_payments: true } }
  };
  // Made-up addresses, and Ofcom's drama phone numbers (029 2018 0xxx never connect to anyone)
  var DEMO_AD = { salon: { street: "4 Willow Walk", town: "Cardiff", county: "Cardiff", phone: "029 2018 0101" }, barber: { street: "21 Northgate Street", town: "Newport", county: "Newport", phone: "029 2018 0202" }, nails: { street: "9 Studio Lane", town: "Penarth", county: "Vale of Glamorgan", phone: "029 2018 0303" } };
  var DEMO_URL = { starter: "https://demo-nails.je-design.co.uk", plus: "https://demo-barber.je-design.co.uk", pro: "https://demo-salon.je-design.co.uk" };
  function demoKey() { var m = location.hostname.match(/demo-(salon|barber|nails)/); return m ? m[1] : ((window.BOOKING_CONFIG || {}).DEMO || "salon"); }
  function ckey(ph, nm) { return "p:" + String(ph).replace(/\D/g, "").replace(/^44/, "0") + "|" + String(nm).trim().split(/\s+/)[0].toLowerCase(); }
  var BRANDS = {
    salon: {
      name: "Willow & Ash", tagline: "Hair & beauty in the heart of town", theme: { preset: "rosegold" },
      photos: { home: "1560066984-138dadb4c035", about: "1562322140-8baeececf3df", gallery: ["1522337360788-8b13dee7a37e", "1595476108010-b4d1f102b1b1", "1527799820374-dcf8d9d4a388", "1492106087820-71f1a00d2b11", "1519699047748-de8e457a634e", "1633681926022-84c23e8cb2d6", "1580618672591-eb180b1a973f", "1634449571010-02389ed0f9b0", "1600948836101-f9ffda59d250"] }, font: "classic", ink: "#3b2a22", font2: "Playfair Display, Georgia, serif",
      about: "Willow & Ash is a relaxed, friendly salon for cuts, colour and beauty treatments. Our team of four has over thirty years of experience between them, and we'll always take time to talk through what you want before we start.",
      me: "I'm Hannah. I opened Willow & Ash after fifteen years working in city-centre salons, because I wanted somewhere calmer where every client gets proper time.\n\nI specialise in lived-in colour and cuts that grow out well.",
      intro: "Every appointment starts with a proper chat about what you want. Prices below are a guide – longer or thicker hair may cost a little more.",
      cats: [{ id: "cuts", name: "Cuts & styling", blurb: "Cuts that grow out well, and blow-dries that last", items: ["Cut & blow-dry", "Restyle", "Blow-dry", "Fringe trim"], extras: ["Free consultation: before every new look", "Hair types: all, including curly and textured"], photo: "1560066984-138dadb4c035" }, { id: "colour", name: "Colour", blurb: "Lived-in colour, balayage and glossy toners", items: ["Full head colour", "Half head highlights", "Balayage", "Toner & gloss", "Root touch-up"], extras: ["Skin test: 48 hours before any new colour", "Brands: Wella and Olaplex"], photo: "1522337360788-8b13dee7a37e" }, { id: "beauty", name: "Beauty", blurb: "Brows and nails, done properly", items: ["Brow wax & tint", "Gel manicure", "Lash tint"], extras: ["Patch test: needed for tints"], photo: "1487412947147-5cebf100ffc2" }],
      staff: [["Hannah", "Lived-in colour and cuts that grow out well", null, "1494790108377-be9c29b29330"], ["Lucy", "Balayage and glossy toners", ["colour", "cuts"], "1438761681033-6461ffad8d80"], ["Jess", "Brows, nails and skin", ["beauty"], "1580489944761-15a19d654956"], ["Grace", "Cuts and blow-dries", ["cuts"], "1531746020798-e6953c6e8e04"]],
      svcs: [["Cut & blow-dry", 60, 45, "cuts"], ["Restyle", 75, 55, "cuts"], ["Blow-dry", 45, 28, "cuts"], ["Full head colour", 120, 75, "colour", true], ["Half head highlights", 120, 85, "colour", true], ["Balayage", 180, 130, "colour", true], ["Toner & gloss", 45, 35, "colour"], ["Brow wax & tint", 30, 22, "beauty"], ["Gel manicure", 45, 28, "beauty"]],
      clients: ["Sarah Jones", "Amy Evans", "Cerys Lloyd", "Megan Hughes", "Lucy Price", "Rhian Davies", "Ella Thomas", "Bethan Morgan", "Chloe Williams", "Katie Roberts", "Jess Phillips", "Nia Griffiths"]
    },
    barber: {
      name: "Northgate Barbers", tagline: "Walk in sharp. Walk out sharper.", theme: { preset: "slate" },
      photos: { home: "1585747860715-2ba37e788b70", about: "1503951914875-452162b0f3f1", gallery: ["1599351431202-1e0f0137899a", "1621605815971-fbc98d665033", "1622286342621-4bd786c2447c", "1512690459411-b9245aed614b", "1517832606299-7ae9b720a186", "1593702275687-f8b402bf1fb5", "1622287162716-f311baa1a2b8", "1532710093739-9470acff878f", "1567894340315-735d7c361db0"] }, font: "modern", ink: "#1c1f22", font2: "DM Serif Display, Georgia, serif",
      about: "A proper barbershop: skin fades, scissor cuts, hot-towel shaves and beard work. Book online and skip the wait, or pop in and take your chances.",
      me: "I'm Dan. I've been cutting hair for twelve years and opened Northgate so lads in town had a proper barbershop that runs on time.",
      intro: "Walk-ins welcome when there's a gap, but booking online guarantees your slot.",
      cats: [{ id: "hair", name: "Haircuts", blurb: "Skin fades, scissor cuts and everything between", items: ["Skin fade", "Scissor cut", "Buzz cut", "Crop & texture"], extras: ["Every cut: hot towel and a proper finish"], photo: "1599351431202-1e0f0137899a" }, { id: "beard", name: "Beard & shave", blurb: "Line-ups, beard sculpting and hot towel shaves", items: ["Beard trim & line-up", "Fade & beard trim", "Hot towel shave"], extras: ["Products: beard oil and balm to take home"], photo: "1621605815971-fbc98d665033" }, { id: "kids", name: "Kids", blurb: "Patient, quick and no fuss", items: ["Kids cut (under 12)", "First haircut (with certificate)"], photo: "1503951914875-452162b0f3f1" }],
      staff: [["Dan", "Fades and scissor work", null, "1599566150163-29194dcaad36"], ["Kyle", "Beards and hot towel shaves", null, "1507003211169-0a1dd7228f2d"], ["Tom", "Kids cuts and quick trims", ["hair", "kids"], "1539571696357-5a69c17a67c6"]],
      svcs: [["Skin fade", 40, 20, "hair"], ["Scissor cut", 40, 20, "hair"], ["Buzz cut", 20, 12, "hair"], ["Fade & beard trim", 50, 26, "beard"], ["Beard trim & line-up", 20, 10, "beard"], ["Hot towel shave", 40, 22, "beard"], ["Kids cut (under 12)", 30, 14, "kids"]],
      clients: ["Rhys Evans", "Owen Jenkins", "Callum Bennett", "Jac Morris", "Liam Harris", "Ryan Cooper", "Aled Powell", "Sam Turner", "Ben Edwards", "Josh Kelly", "Dylan Rees", "Matt Clarke"]
    },
    nails: {
      name: "Studio Nine", tagline: "Nails, lashes & brows", theme: { preset: "rose" },
      photos: { home: "1610992015732-2449b76344bc", about: "1604654894610-df63bc536371", gallery: ["1519014816548-bf5fe059798b", "1632345031435-8727f6897d53", "1607779097040-26e80aa78e66", "1522338242992-e1a54906a8da", "1583001931096-959e9a1a6223", "1588359348347-9bc6cbbb689e", "1600334129128-685c5582fd35", "1612817288484-6f916006741a", "1515688594390-b649af70d282"] }, font: "soft", ink: "#3a1825", font2: "Fraunces, Georgia, serif",
      about: "Studio Nine is a calm, appointment-only studio for nails, lashes and brows. Every set is done by hand, with products we'd use ourselves.",
      me: "I'm Mia. I trained as a nail technician in 2018 and set up Studio Nine as a quiet, appointment-only space.",
      intro: "All sets include cuticle care and a hand massage. Removals from other salons are an extra 15 minutes.",
      cats: [{ id: "nails", name: "Nails", blurb: "Gel, BIAB and acrylics that actually last", items: ["Gel manicure", "BIAB overlay", "BIAB infill", "Acrylic full set", "Nail art"], extras: ["Lasts: 3–4 weeks", "Removals: from other salons, +15 minutes"], photo: "1610992015732-2449b76344bc" }, { id: "lashes", name: "Lashes", blurb: "Classic, Russian volume and lash lifts", items: ["Classic lash set", "Russian volume set", "Lash lift & tint"], extras: ["Lengths: 8mm – 14mm", "Infills: every 2–3 weeks"], photo: "1516975080664-ed2fc6a32937" }, { id: "brows", name: "Brows", blurb: "Lamination, shaping and tinting", items: ["Brow lamination", "Brow wax & tint"], extras: ["Patch test: 48 hours before tints"], photo: "1570172619644-dfd03ed5d881" }],
      staff: [["Mia", "Nails, lashes and brows", null, "1607746882042-944635dfe10e"], ["Chloe", "BIAB and nail art", ["nails"], "1580489944761-15a19d654956"], ["Amy", "Lash sets and brow lamination", ["lashes", "brows"], "1531746020798-e6953c6e8e04"]],
      svcs: [["Gel manicure", 45, 25, "nails"], ["BIAB overlay", 60, 35, "nails"], ["BIAB infill", 60, 32, "nails"], ["Acrylic full set", 90, 40, "nails", true], ["Nail art (up to 4 nails)", 15, 8, "nails"], ["Classic lash set", 90, 45, "lashes"], ["Russian volume set", 120, 60, "lashes"], ["Lash lift & tint", 50, 38, "lashes"], ["Brow lamination", 45, 35, "brows"], ["Brow wax & tint", 30, 18, "brows"]],
      clients: ["Sophie Morgan", "Holly Edwards", "Ellie Watkins", "Abbie James", "Lowri Pugh", "Hannah Ward", "Molly Baker", "Tia Lewis", "Erin Walsh", "Georgia Hall", "Zara Khan", "Freya Owen"]
    }
  };

  // ---- 14-day free trial: their own business name and treatments, saved in this browser only ----
  var TRIAL = null, TRIAL_DAYS = 7;
  (function () {
    try {
      var m = location.hash.match(/trial=([A-Za-z0-9_\-]+)/);
      if (m) { var t = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/"))))); t.start = t.start || Date.now(); localStorage.setItem("je-trial", JSON.stringify(t)); history.replaceState(null, "", location.pathname + location.search); }
      TRIAL = JSON.parse(localStorage.getItem("je-trial") || "null");
    } catch (e) { TRIAL = null; }
    if (!TRIAL || !TRIAL.name) { TRIAL = null; return; }
    TRIAL.left = Math.ceil(TRIAL_DAYS - (Date.now() - TRIAL.start) / 864e5);
    var B = BRANDS[demoKey()] || BRANDS.salon;
    B.name = TRIAL.name; B.tagline = TRIAL.tagline || B.tagline;
    if (TRIAL.theme) B.theme = { preset: TRIAL.theme };
    if (TRIAL.owner) { B.staff = [[TRIAL.owner, "", null]].concat(B.staff.slice(1).map(function (p) { return [p[0], p[1], null]; })); B.me = "I'm " + TRIAL.owner + ". Welcome to " + TRIAL.name + "."; }
    if (TRIAL.svcs && TRIAL.svcs.length) { B.cats = [{ id: "main", name: "Treatments" }]; B.svcs = TRIAL.svcs.map(function (x) { return [x[0], +x[1] || 30, +x[2] || 0, "main"]; }); B.staff = B.staff.map(function (p) { return [p[0], p[1], null]; }); }
    B.about = TRIAL.about || (TRIAL.name + " – book online any time.");
  })();
  // "If you work on your own": a team demo shown as Solo (one person, no staff logins or team pay)
  // Every style can be seen as Solo (one person) or Team. ?plan=solo|team picks it (links between demos carry it across).
  var MODE = demoKey() === "nails" ? "solo" : "team";
  try { var qp = (location.search.match(/[?&]plan=(solo|team)/) || [])[1]; if (qp) { sessionStorage.setItem("demo-plan", qp); sessionStorage.removeItem("demo-session"); history.replaceState(null, "", location.pathname + location.hash); }
    MODE = sessionStorage.getItem("demo-plan") || MODE; } catch (e) {}
  var SOLO = !TRIAL && MODE === "solo";
  if (!TRIAL) PLAN[demoKey()] = SOLO ? "starter" : "plus";
  if (SOLO && demoKey() === "nails") BRANDS.nails.staff = BRANDS.nails.staff.slice(0, 1); // Mia on her own: her full diary, as before
  // Category pages (Services → one page per section): intro and lists for each demo section
  var PAGES = {
    cuts: { intro: "Every cut starts with a proper chat about how you wear your hair day to day. We cut for the way it grows, so it still looks good weeks later.", groups: [{ title: "Cuts we offer", items: [{ n: "Cut & blow-dry", d: "Wash, cut and a blow-dry to finish" }, { n: "Restyle", d: "A brand new look, with a full consultation" }, { n: "Blow-dry", d: "Wash and a bouncy, long-lasting blow-dry" }, { n: "Fringe trim", d: "In and out in 10 minutes" }] }, { title: "Good for", items: [{ n: "Fine hair" }, { n: "Thick hair" }, { n: "Curly & textured" }, { n: "Grown-out styles" }] }] },
    colour: { intro: "Soft, lived-in colour that grows out beautifully. We use Wella and Olaplex to keep your hair in great condition.", groups: [{ title: "Colour services", items: [{ n: "Balayage" }, { n: "Half head highlights" }, { n: "Full head colour" }, { n: "Toner & gloss" }, { n: "Root touch-up" }] }, { title: "Before your appointment", items: [{ n: "Skin test", d: "48 hours before any new colour" }, { n: "Consultation", d: "Free, in person or by video" }] }] },
    beauty: { intro: "Brows and nails done properly, in a calm room away from the salon floor.", groups: [{ title: "Treatments", items: [{ n: "Brow wax & tint" }, { n: "Lash tint" }, { n: "Gel manicure" }] }] },
    hair: { intro: "Skin fades, scissor cuts and everything in between. Every cut finishes with a hot towel and a proper style.", groups: [{ title: "Cuts", items: [{ n: "Skin fade" }, { n: "Scissor cut" }, { n: "Buzz cut" }, { n: "Crop & texture" }] }, { title: "Finishes", items: [{ n: "Matte clay" }, { n: "Pomade" }, { n: "Sea salt" }] }] },
    beard: { intro: "Shaped, lined up and conditioned. Or the full traditional cut-throat shave with two hot towels.", groups: [{ title: "Beard & shave", items: [{ n: "Beard trim & line-up", d: "Shaped and finished with oil" }, { n: "Fade & beard trim", d: "Our most popular combo" }, { n: "Hot towel shave", d: "Traditional cut-throat, two hot towels" }] }] },
    kids: { intro: "Patient, quick and no fuss. We'll put a cartoon on if it helps.", groups: [{ title: "For kids", items: [{ n: "Kids cut (under 12)" }, { n: "First haircut", d: "Comes with a certificate and a lock of hair" }] }] },
    nails: { intro: "Every set is done by hand with cuticle care and a hand massage. BIAB is perfect if you're growing your own nails.", groups: [{ title: "Nail services", items: [{ n: "Gel manicure" }, { n: "BIAB overlay" }, { n: "BIAB infill" }, { n: "Acrylic full set" }, { n: "Nail art" }] }, { title: "Shapes", items: [{ n: "Almond" }, { n: "Square" }, { n: "Coffin" }, { n: "Oval" }, { n: "Stiletto" }] }, { title: "Lengths", items: [{ n: "Short" }, { n: "Medium" }, { n: "Long" }, { n: "Extra long" }] }] },
    lashes: { intro: "Classic for a natural look, Russian volume for full and fluffy, or a lash lift for your own lashes.", groups: [{ title: "Lash services", items: [{ n: "Classic set", d: "One extension per natural lash" }, { n: "Russian volume", d: "Fluffy, full fans" }, { n: "Lash lift & tint", d: "Lifts and darkens your own lashes" }] }, { title: "Lengths available", items: [{ n: "8mm" }, { n: "10mm" }, { n: "12mm" }, { n: "14mm" }] }, { title: "Curls", items: [{ n: "C curl" }, { n: "CC curl" }, { n: "D curl" }] }] },
    brows: { intro: "Brushed-up, fluffy brows that last 6–8 weeks, or a classic wax and tint.", groups: [{ title: "Brow services", items: [{ n: "Brow lamination" }, { n: "Brow wax & tint" }] }, { title: "Before your appointment", items: [{ n: "Patch test", d: "48 hours before any tint" }] }] }
  };
  Object.keys(BRANDS).forEach(function (k) { BRANDS[k].cats.forEach(function (c) { var pg = PAGES[c.id]; if (pg) { c.intro = pg.intro; c.groups = pg.groups; delete c.items; delete c.extras; } }); });
  function UNS(id, w) { return "https://images.unsplash.com/photo-" + id + "?w=" + (w || 600) + "&q=70&auto=format&fit=crop"; }
  // Pretend Instagram feed for the gallery page (free Unsplash photos)
  (function () {
    var real = window.fetch; if (!real) return;
    window.fetch = function (u) {
      var m = typeof u === "string" && u.match(/^https:\/\/demo-feed\.je-design\.co\.uk\/(\w+)\.json/);
      if (!m) return real.apply(this, arguments);
      var B = BRANDS[m[1]] || BRANDS.salon, posts = B.photos.gallery.map(function (id) { return { permalink: "https://unsplash.com/photos/" + id, thumbnailUrl: UNS(id, 600), caption: B.name }; });
      return Promise.resolve(new Response(JSON.stringify({ username: B.name.toLowerCase().replace(/[^a-z]/g, ""), posts: posts }), { headers: { "Content-Type": "application/json" } }));
    };
  })();
  function seed(key) {
    var B = BRANDS[key] || BRANDS.salon, db = {};
    db.settings = [{ id: 1, site_style: ({ salon: "luxe", barber: "bold", nails: "minimal" })[key] || "classic", business_name: B.name, tagline: B.tagline, phone: (DEMO_AD[key] || DEMO_AD.salon).phone, address: (DEMO_AD[key] || DEMO_AD.salon).street + ", " + (DEMO_AD[key] || DEMO_AD.salon).town, addr_street: (DEMO_AD[key] || DEMO_AD.salon).street, addr_area: "", addr_town: (DEMO_AD[key] || DEMO_AD.salon).town, addr_county: (DEMO_AD[key] || DEMO_AD.salon).county, addr_postcode: "", show_prices: true, about_photo: UNS(B.photos.about, 900), email: "hello@example.com", about: B.about, timezone: "Europe/London", slot_step: 15, booking_window_days: 28, min_notice_mins: 60, cancel_cutoff_hours: 24, reminder_hours: 24, review_texts: true, hours: HOURS_STD, instagram: "", facebook: "", instagram_feed: "https://demo-feed.je-design.co.uk/" + key + ".json", categories: B.cats, qualifications: ({ salon: ["NVQ Level 3 Hairdressing", "Wella Master Colour Expert", "Olaplex certified", "Level 3 Beauty Therapy"], barber: ["NVQ Level 3 Barbering", "Advanced skin fade course", "Cut-throat shave certified"], nails: ["Level 3 Nail Technology", "BIAB (The GelBottle) certified", "Russian volume lashes", "Brow lamination certified"] })[key] || [], deposit_pct: 0,
      about_me: B.me, home_photo: UNS(B.photos.home, 900), services_intro: B.intro, home_sections: {}, seo_title: "", seo_description: "", seo_area: "", seo_keywords: "", services_style: "categories", refer_on: PLAN[key] !== "starter", refer_amount: 5, setup: { hidden: true }, reply_email: "hello@" + B.name.toLowerCase().replace(/[^a-z0-9]+/g, "") + ".co.uk", shop_on: PLAN[key] !== "starter", shop_note: "Pay online now and collect it at your next appointment.", tips_on: true, tip_options: "10,15,20", loyalty_on: PLAN[key] !== "starter", loyalty_every: 6, loyalty_reward: 10, loyalty_since: addD(-3), loyalty_min: 0, noshow_mode: "all", noshow_pct: 50, protect_kind: "deposit", deposit_type: "pct", deposit_value: 25, deposit_refund: true, noshow_services: [], gap_discount: 10, birthday_on: PLAN[key] !== "starter", birthday_text: "Happy birthday from all of us! Treat yourself: book this month and get {discount} off.", miss_on: PLAN[key] !== "starter", miss_weeks: 8, miss_text: "We miss you! It's been a while since your last visit. Book this month and get {discount} off.", auto_discount: 10, auto_texts: false }];
    db.staff_time_off = []; db.staff_requests = []; db.client_links = [];
    var DESC = { "Cut & blow-dry": "Wash, cut and a blow-dry to finish", "Restyle": "A new look – includes a full consultation", "Blow-dry": "Wash and a bouncy blow-dry", "Full head colour": "One colour, root to tip, with gloss", "Half head highlights": "Foils through the top and sides", "Balayage": "Hand-painted, soft and low-maintenance", "Toner & gloss": "Refresh tone and shine between colours", "Brow wax & tint": "Shape and tint for fuller-looking brows", "Gel manicure": "Shape, cuticle care and gel polish", "Skin fade": "Clean fade to the skin, styled on top", "Scissor cut": "Scissors all over, textured and styled", "Buzz cut": "One length all over with a neat line-up", "Fade & beard trim": "Our most popular combo", "Beard trim & line-up": "Shaped, lined up and finished with oil", "Hot towel shave": "Traditional cut-throat shave, two hot towels", "Kids cut (under 12)": "Any style, patience included", "BIAB overlay": "Strengthening gel on your natural nails", "BIAB infill": "Infill within 4 weeks", "Acrylic full set": "Any length and shape, with gel colour", "Nail art (per nail)": "Chrome, French, designs – per nail", "Classic lash set": "One extension per natural lash", "Russian volume set": "Fluffy, full volume fans", "Lash lift & tint": "Lifts and darkens your own lashes", "Brow lamination": "Brushed-up, fluffy brows for 6–8 weeks" };
    db.services = B.svcs.map(function (s, i) { var ask = /colour|balayage|highlight|restyle|nail art|gel/i.test(s[0]) ? "optional" : "off"; return { id: "s" + i, name: s[0], mins: s[1], price: s[2], category: s[3], price_from: !!s[4], description: DESC[s[0]] || "", sort: i, active: true, deposit: null, photo_ask: ask, photo_note: ask !== "off" ? "A photo of your hair (or nails) now, plus any look you love" : "" }; });
    var JOBS = { salon: ["Senior stylist", "Salon manager", "Beauty therapist", "Stylist"], barber: ["Head barber", "Barber", "Barber"], nails: ["Nail & lash tech", "Nail tech", "Lash & brow tech"] };
    db.staff = B.staff.map(function (p, i) {
      var ids = p[2] ? db.services.filter(function (s) { return p[2].indexOf(s.category) >= 0; }).map(function (s) { return s.id; }) : null;
      return { id: "p" + i, user_id: i === 0 ? "demo-user" : null, name: p[0], email: "", phone: "", role: i === 0 ? "owner" : (i === 1 && B.staff.length > 2 ? "manager" : (i === 2 && B.staff.length > 3 ? "lead" : "staff")), see_all: i < 2 || (i === 2 && B.staff.length > 3), job_title: TRIAL ? "" : (JOBS[key] || [])[i] || "", perms: {}, takes_bookings: true, service_ids: ids, bio: p[1], photo_url: p[3] ? UNS(p[3], 400) : "", active: true, sort: i, work_hours: null, breaks: [], outside_hours: false, pay_type: "none", commission_pct: 0, hourly_rate: 0, rent_amount: 0, rent_period: "week" };
    });
    var PAYS = { salon: [null, ["both", 10, 12.21], ["commission", 40, 0], ["rent", 0, 0, 120]], barber: [null, ["hourly", 0, 12.21], ["rent", 0, 0, 100]], nails: [null, ["commission", 40, 0], ["rent", 0, 0, 90]] }[key] || [];
    // Pay lives in its own table, readable only by people allowed to see team pay
    db.staff_pay = db.staff.map(function (p, i) { var x = PAYS[i]; return x ? { staff_id: p.id, pay_type: x[0], commission_pct: x[1], hourly_rate: x[2], rent_amount: x[3] || 0, rent_period: "week" } : null; }).filter(Boolean);
    var PL = PLANS[PLAN[key] || "pro"];
    db.site_config = [{ id: 1, plan: PLAN[key] || "pro", plans: (function () { var o = {}; o[PLAN[key] || "pro"] = { name: PL.name, features: PL.f }; return o; })(), features: PL.f, max_staff: PL.max, sms_cap: 0, theme: B.theme, font: B.font, logo_url: logo(B.name, B.ink, B.font2), logo_dark_url: logo(B.name, "#f4ece6", B.font2), lock_name: false, search_visible: false, credit_text: "Demo by JE Design", credit_url: "https://je-design.co.uk" }];
    // pretend bookings: last week to next week
    var bk = [], n = 0, rnd = 7;
    function r() { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; }
    var EXTRA = []; ["Ffion", "Hannah", "Zoe", "Lowri", "Seren", "Emma", "Gemma", "Sophie", "Carys", "Laura", "Alys", "Holly", "Tom", "Rhys", "Owen", "Jack", "Dylan", "Lewis", "Kayleigh", "Natalie", "Freya", "Isla", "Poppy", "Amber"].forEach(function (f, i) { ["Rees", "Bowen", "Parry", "James", "Powell", "Watkins", "Lewis", "Owen", "Jenkins", "Pugh"].forEach(function (l, j) { if ((i + j) % 2 === 0) EXTRA.push(f + " " + l); }); });
    for (var d = -84; d <= 10; d++) {
      var date = addD(d), dow = new Date(date + "T12:00:00").getDay(), h = HOURS_STD[dow]; if (!h) continue;
      db.staff.forEach(function (p) {
        var t = h[0] + Math.floor(r() * 3) * 30;
        while (t < h[1] - 60) {
          var options = db.services.filter(function (s) { return !p.service_ids || p.service_ids.indexOf(s.id) >= 0; }).filter(function (s) { return s.mins >= 20; });
          var s = options[Math.floor(r() * options.length)];
          if (t + s.mins > h[1]) break;
          if (r() < (d < -7 ? 0.5 + 0.2 * ((d + 84) / 77) : d < 0 ? 0.72 : d < 3 ? 0.62 : 0.35)) {
            var pool = d < -7 ? B.clients.concat(EXTRA.slice(0, Math.min(EXTRA.length - 8, 14 + Math.floor((d + 84) * 1.35)))) : d < 0 ? B.clients.concat(EXTRA.slice(-8)) : B.clients, who = pool[Math.floor(r() * pool.length)];
            bk.push({ id: "b" + (++n), service_id: s.id, service_name: s.name, mins: s.mins, price: s.price, date: date, start_min: t, end_min: t + s.mins, name: who, phone: "07700 900" + String(100 + (who.split("").reduce(function (a, ch) { return (a * 31 + ch.charCodeAt(0)) % 899; }, 7))).slice(-3), email: null, notes: null, status: d < 0 ? (r() < 0.08 ? "no_show" : "done") : (r() < 0.05 ? "cancelled" : "booked"), source: r() < 0.7 ? "online" : "admin", created_at: new Date(+TODAY - 5 * 864e5).toISOString(), cancelled_at: null, confirmation_sent_at: new Date().toISOString(), reminder_sent_at: null, review_token: "rv" + n, review_sent_at: null, staff_id: p.id, overlap_ok: false, cancel_token: "00000000-0000-4000-8000-" + String(n).padStart(12, "0") });
          }
          t += s.mins + (r() < 0.5 ? 0 : 15);
        }
      });
    }
    // Nobody should have an empty diary today or tomorrow: top up anyone with under 3 bookings
    [0, 1].forEach(function (d) {
      var date = addD(d), h = HOURS_STD[new Date(date + "T12:00:00").getDay()]; if (!h) return;
      db.staff.forEach(function (p) {
        var mine = function () { return bk.filter(function (b) { return b.staff_id === p.id && b.date === date && b.status !== "cancelled"; }); };
        if (mine().length >= 3) return;
        var opts = db.services.filter(function (s) { return (!p.service_ids || p.service_ids.indexOf(s.id) >= 0) && s.mins >= 20 && s.mins <= 120; }); if (!opts.length) return;
        for (var t = h[0] + 30; t < h[1] - 30 && mine().length < 4; t += 15) {
          var s = opts[Math.floor(r() * opts.length)]; if (t + s.mins > h[1]) continue;
          var clash = mine().some(function (b) { return t < b.end_min && t + s.mins > b.start_min; }); if (clash) continue;
          var who = B.clients[Math.floor(r() * B.clients.length)];
          bk.push({ id: "b" + (++n), service_id: s.id, service_name: s.name, mins: s.mins, price: s.price, date: date, start_min: t, end_min: t + s.mins, name: who, phone: "07700 900" + String(100 + (who.split("").reduce(function (a, ch) { return (a * 31 + ch.charCodeAt(0)) % 899; }, 7))).slice(-3), email: null, notes: null, status: "booked", source: r() < 0.7 ? "online" : "admin", created_at: new Date(+TODAY - 2 * 864e5).toISOString(), cancelled_at: null, confirmation_sent_at: new Date().toISOString(), reminder_sent_at: null, review_token: "rv" + n, review_sent_at: null, staff_id: p.id, overlap_ok: false, cancel_token: "00000000-0000-4000-8000-" + String(n).padStart(12, "0") });
          t += s.mins + 15;
        }
      });
    });
    // Regulars, so the stamp card has something to show
    [[B.clients[0], 5]].forEach(function (c, ci) {
      var tmpl = bk.filter(function (b) { return b.name === c[0]; })[0]; if (!tmpl) return;
      for (var k = 0; k < c[1]; k++) { var dd = addD(-3 + (k % 3)); bk.push(Object.assign({}, tmpl, { id: "r" + ci + "_" + k, date: dd, status: "done", cancel_token: "00000000-0000-4000-9000-" + String(ci * 100 + k).padStart(12, "0"), review_token: "rr" + ci + k, confirmed_at: null, reminder_sent_at: null })); }
    });
    bk.forEach(function (b) { b.client_key = ckey(b.phone, b.name); });
    // a few of the upcoming ones have replied Y to their reminder text
    var tmr = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    bk.forEach(function (b, i) { if (b.status === "booked" && b.date <= tmr && b.date >= new Date().toISOString().slice(0, 10)) { b.reminder_sent_at = new Date().toISOString(); if (i % 2 === 0) { b.confirmed_at = new Date().toISOString(); b.confirmed_via = "text"; } } });
    // No-show protection examples: saved cards, and one no-show ready to charge
    if (PLAN[key] === "pro") { var up = bk.filter(function (b) { return b.status === "booked"; }); up.slice(0, 6).forEach(function (b, i) { if (i % 2) b.card_status = "saved"; }); var ns = bk.filter(function (b) { return b.status === "no_show"; })[0]; if (ns) ns.card_status = "saved"; var dn = bk.filter(function (b) { return b.status === "booked" && b.date === iso(TODAY); }); if (dn[1]) { dn[1].status = "no_show"; dn[1].card_status = "saved"; } }
    db.bookings = bk;
    // Extras: profiles, a couple of forms, packages, vouchers
    var seen = {};
    db.client_profiles = bk.filter(function (b) { if (seen[b.client_key]) return false; seen[b.client_key] = 1; return true; }).map(function (b, i) {
      return { key: b.client_key, name: b.name, phone: b.phone, email: "", allergies: i === 1 ? "Sensitive to latex" : "", notes: i === 0 ? "Likes a quiet appointment. Prefers mornings." : "", patch_test_on: i < 4 ? addD(-30) : null, birthday: null, marketing: i % 3 !== 0, rebook_off: false, unsub_token: uid(), imported: false };
    });
    var firstSvc = db.services[0] ? [db.services[0].id] : [];
    db.form_templates = [
      { id: "ft1", name: "General consultation", intro: "A few quick questions before your first visit.", service_ids: firstSvc, every_visit: false, valid_days: 365, active: true, sort: 1,
        questions: [{ id: "q1", label: "Do you have any allergies?", type: "yesno", required: true, warn: true }, { id: "q2", label: "If yes, please tell us more", type: "long", required: false }, { id: "q3", label: "Are you pregnant or breastfeeding?", type: "yesno", required: true, warn: true }] },
      { id: "ft2", name: "Patch test record", intro: "Please fill this in before your patch test.", service_ids: [], every_visit: false, valid_days: 180, active: true, sort: 2,
        questions: [{ id: "q1", label: "Have you ever reacted to a beauty product?", type: "yesno", required: true, warn: true }] }];
    db.form_responses = bk.filter(function (b) { return b.service_id === firstSvc[0]; }).slice(0, 3).map(function (b, i) {
      return { id: "fr" + i, template_id: "ft1", template_name: "General consultation", booking_id: b.id, client_key: b.client_key, signed_name: b.name, flagged: i === 1, created_at: new Date().toISOString(),
        answers: [{ label: "Do you have any allergies?", answer: i === 1 ? "yes" : "no", warn: i === 1 }, { label: "If yes, please tell us more", answer: i === 1 ? "Latex" : "", warn: false }, { label: "Are you pregnant or breastfeeding?", answer: "no", warn: false }] };
    });
    db.packages = [{ id: "pk1", name: "Course of 6 – " + (db.services[0] || {}).name, service_id: firstSvc[0] || null, sessions: 6, price: Math.round(((db.services[0] || {}).price || 30) * 5), valid_days: 365, description: "6 for the price of 5", active: true, online: true, sort: 1 }];
    [db.services[1], db.services[db.services.length - 1]].forEach(function (sv, i) { if (sv) db.packages.push({ id: "pk" + (i + 2), name: (i ? "Course of 4 – " : "Course of 3 – ") + sv.name, service_id: sv.id, sessions: i ? 4 : 3, price: Math.round(sv.price * (i ? 3.4 : 2.6)), valid_days: 365, description: i ? "Save 15%" : "Save 13%", active: true, online: true, sort: i + 2 }); });
    db.client_packages = db.client_profiles.slice(2, 3).map(function (p) { return { id: "cp1", package_id: "pk1", name: db.packages[0].name, service_id: firstSvc[0] || null, client_key: p.key, client_name: p.name, phone: p.phone, email: "", sessions_total: 6, sessions_left: 4, price: db.packages[0].price, expires_on: addD(300), status: "active", source: "salon", token: uid(), created_at: new Date().toISOString() }; });
    db.package_uses = [];
    var ago = function (d, h) { var x = new Date(); x.setDate(x.getDate() - d); x.setHours(h || 11, 20, 0, 0); return x.toISOString(); }, who0 = (db.staff[1] || db.staff[0]).name, who1 = db.staff[0].name;
    db.vouchers = [{ id: "v1", code: "GIFT2026", amount: 50, balance: 50, buyer_name: "Sarah Jones", buyer_email: "", buyer_phone: "", to_name: "Mum", message: "Happy birthday!", status: "active", source: "salon", expires_on: addD(300), token: "d0d0d0d0-0000-4000-8000-000000000001", created_at: ago(0, 10), paid_at: ago(0, 10), created_by_name: who0 },
      { id: "v2", code: "K7PQ2M9A", amount: 75, balance: 35, buyer_name: "Ella Thomas", to_name: "Megan", status: "active", source: "online", expires_on: addD(250), token: "d0d0d0d0-0000-4000-8000-000000000002", created_at: ago(40, 19), paid_at: ago(40, 19), created_by_name: "" },
      { id: "v3", code: "XMAS25A1", amount: 30, balance: 0, buyer_name: "Bethan Morgan", to_name: "Nia", status: "used", source: "salon", expires_on: addD(120), token: "d0d0d0d0-0000-4000-8000-000000000003", created_at: ago(70, 15), paid_at: ago(70, 15), created_by_name: who1 }];
    db.voucher_uses = [{ id: "vu1", voucher_id: "v2", amount: 40, note: "Gel manicure + nail art", created_at: ago(12, 14), created_by_name: who0 }, { id: "vu2", voucher_id: "v3", amount: 30, note: "Cut & blow-dry", created_at: ago(55, 11), created_by_name: who1 }]; db.waitlist = (function () { var P = db.client_profiles, sv = db.services, st = db.staff; if (!P.length || !sv.length) return []; var row = function (i, d, si, who, sent) { var p = P[(i + 3) % P.length]; return { id: "wl" + i, date: addD(d), service_id: sv[si % sv.length].id, staff_id: who ? (st[who % st.length] || {}).id || null : null, name: p.name, phone: p.phone || "07700 900" + (100 + i), email: "", created_at: ago(i % 3, 9 + i), notified_at: sent ? ago(0, 8) : null }; }; return [row(0, 1, 0, 0, false), row(1, 1, 2, 1, false), row(2, 3, 1, 0, true), row(3, 6, 3, 0, false)]; })(); db.offers = []; db.client_photos = [];
    db.payments = bk.filter(function (b) { return b.status === "booked" && b.price >= 40; }).slice(0, 4).map(function (b, i) { return { id: "pay" + i, booking_id: b.id, booking_date: b.date, amount: Math.round(b.price * 0.3), tip: 0, method: "link", staff_id: b.staff_id, status: i ? "paid" : "pending", kind: "deposit", note: "Deposit", created_at: b.created_at, paid_at: i ? b.created_at : null, code: "c" + i }; });
    // Past visits paid in the salon, some with tips
    bk.filter(function (b) { return b.status === "done"; }).forEach(function (b, i) { db.payments.push({ id: "pp" + i, booking_id: b.id, booking_date: b.date, amount: b.price, tip: i % 3 === 0 ? Math.round(b.price * 0.1) : 0, method: ["qr", "reader", "cash"][i % 3], staff_id: b.staff_id, status: "paid", kind: "service", note: "", created_at: b.created_at, paid_at: b.created_at, code: "pp" + i }); });
    db.loyalty_rewards = []; db.client_favs = [];
    // Round 14: products, a paid order to collect, refer-a-friend and a booking photo
    var PROD = { salon: [["Repair hair mask", "Deep conditioning for colour-treated hair", 18, "1608248543803-ba4f8c70ae0b", 12], ["Heat protect spray", "Use before every blow-dry", 14, "1526947425960-945c6e72858f", 8], ["Gloss serum", "Smooths frizz, adds shine", 16, "1620916566398-39f1143ab7be", null], ["Gift set", "Mask, serum and a silk scrunchie", 39, "1556228578-8c89e6adf883", 4]],
      barber: [["Matte clay", "Strong hold, no shine", 14, "1621607512214-68297480165e", 10], ["Beard oil", "Cedar and sandalwood", 12, "1621605815971-fbc98d665033", 15], ["Sea salt spray", "Texture and volume", 11, "1608248597279-f99d160bfcbc", null]],
      nails: [["Cuticle oil", "Keeps nails strong between appointments", 9, "1604654894610-df63bc536371", 20], ["Hand cream", "Rich, non-greasy", 12, "1611080541599-8c6dbde6ed28", 10]] }[key] || [];
    db.products = PROD.map(function (x, i) { return { id: "pr" + i, name: x[0], description: x[1], price: x[2], photo_url: x[3], stock: x[4], active: true, sort: i, created_at: new Date().toISOString() }; });
    var todays = bk.filter(function (b) { return b.status === "booked" && b.date === iso(TODAY); });
    db.product_orders = PLAN[key] === "starter" || !todays[0] || !db.products[0] ? [] : [{ id: "po1", token: uid(), items: [{ id: db.products[0].id, name: db.products[0].name, price: db.products[0].price, qty: 1 }], total: db.products[0].price, client_name: todays[0].name, phone: todays[0].phone, email: "", client_key: ckey(todays[0].phone, todays[0].name), status: "paid", source: "online", paid_at: new Date(Date.now() - 864e5).toISOString(), created_at: new Date(Date.now() - 864e5).toISOString() }];
    db.referrals = [];
    if (PLAN[key] !== "starter" && todays.length > 1) {
      // A new client booked today from Sarah's link, and Sarah's earlier friend has already been in
      var nb = Object.assign({}, todays[todays.length - 1], { id: "bref", name: "Olivia Bennett", phone: "07700 900555", notes: "Sent by " + B.clients[0].split(" ")[0] }); nb.client_key = ckey(nb.phone, nb.name); bk.push(nb); bk.splice(bk.indexOf(todays[todays.length - 1]), 1); db.client_profiles.push({ key: nb.client_key, name: nb.name, phone: nb.phone, email: "", allergies: "", notes: "", patch_test_on: null, birthday: null, marketing: true, rebook_off: false, unsub_token: uid(), imported: false });
      var sk = ckey(bk.filter(function (b) { return b.name === B.clients[0]; })[0].phone, B.clients[0]);
      db.referrals.push({ id: "rf1", referrer_key: sk, referrer_name: B.clients[0], friend_key: nb.client_key, friend_name: nb.name, friend_booking: nb.id, amount: 5, status: "pending", created_at: new Date().toISOString() });
      db.referrals.push({ id: "rf2", referrer_key: sk, referrer_name: B.clients[0], friend_key: "p:07700900556|mia", friend_name: "Mia Clarke", amount: 5, status: "earned", earned_at: new Date().toISOString(), created_at: new Date(Date.now() - 6 * 864e5).toISOString() });
      var phb = todays.filter(function (b) { var sv = db.services.filter(function (x) { return x.id === b.service_id; })[0]; return sv && sv.photo_ask !== "off"; })[0] || todays[0];
      db.client_photos.push({ id: "cph1", client_key: phb.client_key || ckey(phb.phone, phb.name), path: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&q=70&auto=format&fit=crop", caption: "From their booking", booking_id: phb.id, source: "booking", created_at: new Date().toISOString() });
    }
    db.rent_payments = db.staff_pay.filter(function (x) { return x.pay_type === "rent"; }).map(function (x) { return Object.assign({}, db.staff.filter(function (s) { return s.id === x.staff_id; })[0], x); }).map(function (p) { var d = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1, 12); d.setDate(1 + ((8 - d.getDay()) % 7)); return { id: uid(), staff_id: p.id, period: iso(d), amount: p.rent_amount, note: "", paid_at: new Date().toISOString() }; });
    // Reviews written for each kind of business, each from a different client
    var COMMENTS = {
      salon: [["Hannah is a genius with colour – exactly the shade I showed her.", "balayage|colour|highlight"], ["Best blow-dry I've had in years. Lasted all week!", "blow"], ["Brows look amazing, so natural.", "brow"], ["My highlights have had so many compliments.", "highlight|balayage"], ["Lovely relaxed salon, and they actually listen."], ["Booked online at 11pm, so easy."], ["Friendly team and always on time."], ["The reminder text saved me – I'd totally forgotten!"], ["Spotless salon, great coffee, great cut."], ["Worth every penny. Already booked my next one."], ["Really took the time to talk it through first."], ["Easy to book, easy to park, great every visit."]],
      barber: [["Sharpest fade in town.", "fade"], ["Proper hot towel shave. Felt like a new man.", "shave|towel"], ["Great with my lad, he actually sat still!", "kid"], ["Beard's never looked better.", "beard"], ["In and out in 30 minutes, exactly what I asked for."], ["Booking online beats waiting an hour on a Saturday."], ["Dan always gets it right, never have to explain twice."], ["Good banter and a clean cut."], ["Reminder text the night before is handy."], ["Runs on time every time."], ["Fair prices, top cut."], ["Best barbers I've been to."]],
      nails: [["My BIAB lasted four weeks without a chip.", "biab|gel"], ["Lashes look so natural, I keep getting asked about them.", "lash|volume"], ["Brow lamination was a game changer.", "brow"], ["Gorgeous nails, exactly the design I sent her.", "acrylic|gel|nail|manicure"], ["Mia is so gentle and the studio is really calm."], ["Love being able to book online at night."], ["Always on time and never rushed."], ["So clean and relaxing."], ["The reminder text is so handy."], ["Best tech I've found."], ["Worth the drive every time."], ["Booked my next one before I left."]]
    };
    var pool = (COMMENTS[key] || COMMENTS.salon).slice(), seen = {};
    function pickFor(svc) { var n = String(svc || "").toLowerCase(), i = pool.findIndex(function (c) { return c[1] && new RegExp(c[1]).test(n); }); if (i < 0) i = pool.findIndex(function (c) { return !c[1]; }); if (i < 0) i = 0; return (pool.splice(i, 1)[0] || ["Lovely, thank you!"])[0]; }
    db.reviews = bk.filter(function (b) { if (b.status !== "done") return false; var fn = b.name.split(" ")[0]; if (seen[fn]) return false; seen[fn] = 1; return true; }).slice(0, 12).map(function (b, i) { return { id: "r" + i, booking_id: b.id, staff_id: b.staff_id, rating: i % 5 === 4 ? 4 : 5, comment: pickFor(b.service_name), client_name: b.name.split(" ")[0], service_name: b.service_name, hidden: false, created_at: new Date(+TODAY - i * 864e5).toISOString() }; });
    if (SOLO) { // one person: keep the owner and only their bookings, everything else stays the same
      db.staff = db.staff.slice(0, 1); db.staff_pay = []; db.rent_payments = [];
      Object.keys(db).forEach(function (t) { if (Array.isArray(db[t]) && t !== "staff" && db[t].length && db[t][0] && "staff_id" in db[t][0]) db[t] = db[t].filter(function (x) { return !x.staff_id || x.staff_id === "p0"; }); });
    }
    return db;
  }

  // Which pretend person is signed in: owner, manager or a staff member
  var PERM_DEF = { manager: ["diary_all", "team", "services", "money"], lead: ["diary_all"], staff: [] };
  function permOf(p, k) { if (!p) return false; if (p.role === "owner" || p.role === "developer") return true; var o = p.perms || {}; if (k in o) return !!o[k]; if (k === "diary_all" && p.role === "staff") return !!p.see_all; return (PERM_DEF[p.role] || []).indexOf(k) >= 0; }
  function who(db, as) { var s = db.staff; if (as === "lead") return s.filter(function (p) { return p.role === "lead"; })[0] || s[0]; if (as === "manager") return s.filter(function (p) { return p.role === "manager"; })[0] || s[0]; if (as === "staff") return s.filter(function (p) { return p.role === "staff"; })[0] || s[0]; return s[0]; }
  function client(key) {
    try { window.BOOKING_CONFIG = window.BOOKING_CONFIG || {}; window.BOOKING_CONFIG.NAME = (BRANDS[key] || BRANDS.salon).name; } catch (e) {}
    var db = seed(key), session = null, asWho = "owner";
    var SK = "demo-made-" + key, store = { at: Date.now(), bookings: [], cancel: [], paid: [] };
    try { var sv = JSON.parse(localStorage.getItem(SK) || "null"); if (sv && Date.now() - sv.at < 864e5) store = sv; } catch (e) {}
    function save() { try { localStorage.setItem(SK, JSON.stringify(store)); } catch (e) {} }
    store.bookings.forEach(function (b) { if (!db.bookings.some(function (x) { return x.id === b.id; })) db.bookings.push(Object.assign({}, b)); });
    db.bookings.forEach(function (b) {
      if (store.cancel.indexOf(b.cancel_token) >= 0 || store.cancel.indexOf(b.id) >= 0) { b.status = "cancelled"; b.cancelled_at = b.cancelled_at || new Date().toISOString(); }
      if (store.paid.indexOf(b.cancel_token) >= 0 && b.deposit_amount) { b.deposit_status = "paid"; if (!db.payments.some(function (x) { return x.booking_id === b.id; })) db.payments.push({ id: "dp-" + b.id, booking_id: b.id, booking_date: b.date, amount: b.deposit_amount, tip: 0, reward: 0, method: "card", kind: "deposit", status: "paid", paid_at: b.created_at, note: (b.deposit_amount >= b.price ? "Payment: " : "Deposit: ") + b.service_name, client_name: b.name, client_phone: b.phone, stripe_pi: "pi_demo", created_at: b.created_at }); }
    });
    var mineKeys = store.bookings.map(function (b) { return b.client_key; });
    store.vouchers = store.vouchers || [];
    store.vouchers.forEach(function (v) { if (!db.vouchers.some(function (x) { return x.id === v.id; })) db.vouchers.unshift(Object.assign({}, v, { status: store.paid.indexOf(v.token) >= 0 ? "active" : "pending" })); });
    function payUrl(o) { return "demo-pay.html?" + Object.keys(o).map(function (k) { return k + "=" + encodeURIComponent(o[k]); }).join("&"); }
    try { session = JSON.parse(sessionStorage.getItem("demo-session") || "null"); asWho = sessionStorage.getItem("demo-as") || "owner"; } catch (e) {}
    // No email and password in the demo: the sign-in screen offers each person on the team (see persona())
    function ok(d) { return Promise.resolve({ data: d === undefined ? null : JSON.parse(JSON.stringify(d)), error: null }); }
    function err(m, status) { return Promise.resolve({ data: null, error: { message: m, context: { status: status || 400, json: function () { return Promise.resolve({ error: m }); } } } }); }
    function staffName(id) { var p = db.staff.filter(function (s) { return s.id === id; })[0]; return p ? p.name : ""; }

    function Q(t) { this.t = t; this.f = []; this.o = []; this.m = "GET"; this.one = false; this.ret = false; this.lim = 0; }
    Q.prototype.select = function () { if (this.m !== "GET") this.ret = true; return this; };
    Q.prototype.eq = function (c, v) { this.f.push(function (r) { return String(r[c]) === String(v); }); return this; };
    Q.prototype.ilike = function (c, p) { var re = new RegExp("^" + String(p).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*") + "$", "i"); this.f.push(function (r) { return re.test(r[c] || ""); }); return this; };
    Q.prototype["in"] = function (c, l) { var s = l.map(String); this.f.push(function (r) { return s.indexOf(String(r[c])) >= 0; }); return this; };
    Q.prototype.order = function (c) { this.o.push(c); return this; };
    Q.prototype.gte = function (c, v) { this.f.push(function (r) { return String(r[c]) >= String(v); }); return this; };
    Q.prototype.lte = function (c, v) { this.f.push(function (r) { return String(r[c]) <= String(v); }); return this; };
    Q.prototype.lt = function (c, v) { this.f.push(function (r) { return String(r[c]) < String(v); }); return this; };
    Q.prototype.gt = function (c, v) { this.f.push(function (r) { return String(r[c]) > String(v); }); return this; };
    Q.prototype.neq = function (c, v) { this.f.push(function (r) { return String(r[c]) !== String(v); }); return this; };
    Q.prototype.upsert = function (row) { this.m = "UPSERT"; this.body = row; return this; };
    Q.prototype.limit = function (n) { this.lim = n; return this; };
    Q.prototype.single = function () { this.one = true; return this; };
    Q.prototype.insert = function (row) { this.m = "POST"; this.body = row; return this; };
    Q.prototype.update = function (row) { this.m = "PATCH"; this.body = row; return this; };
    Q.prototype["delete"] = function () { this.m = "DELETE"; return this; };
    Q.prototype.run = function () {
      var T = db[this.t] = db[this.t] || [], f = this.f, match = function (r) { return f.every(function (fn) { return fn(r); }); };
      if (this.t === "site_config" && this.m !== "GET") return err("Locked in the demo", 403);
      if ((this.t === "staff_pay" || this.t === "rent_payments") && !permOf(who(db, asWho), "pay")) return this.m === "GET" ? ok([]) : err("Only people with Team pay can do that", 403);
      if (this.m === "POST") { var tname = this.t, rows = [].concat(this.body).map(function (r) { var x = Object.assign({ id: uid(), created_at: new Date().toISOString() }, r); if (/^(vouchers|voucher_uses|client_packages)$/.test(tname)) x.created_by_name = (function () { var as = ""; try { as = sessionStorage.getItem("demo-as") || "owner"; } catch (e) {} var p = db.staff.filter(function (s) { return as === "owner" ? s.role === "owner" : s.role === as; })[0] || db.staff[0]; return p ? p.name : "Owner"; })(); return x; }); rows.forEach(function (r) { T.push(r); }); return ok(this.ret ? (this.one ? rows[0] : rows) : null); }
      if (this.m === "UPSERT") { [].concat(this.body).forEach(function (row) { var k = row.key || row.id, hit = T.filter(function (x) { return (x.key || x.id) === k; })[0]; if (hit) Object.assign(hit, row); else T.push(Object.assign({ id: uid(), created_at: new Date().toISOString(), unsub_token: uid() }, row)); }); return ok(null); }
      if (this.m === "PATCH") { var hit = T.filter(match); var b = this.body; hit.forEach(function (r) { Object.assign(r, b); }); if (this.t === "bookings" && b.status === "done") hit.forEach(function (r) { (db.referrals || []).forEach(function (x) { if (x.friend_key === r.client_key && x.status === "pending") { x.status = "earned"; x.earned_at = new Date().toISOString(); } }); }); return ok(this.ret ? (this.one ? hit[0] : hit) : null); }
      if (this.m === "DELETE") { db[this.t] = T.filter(function (r) { return !match(r); }); return ok(null); }
      var out = T.filter(match);
      this.o.slice().reverse().forEach(function (o) { var p = o.split("."), c = p[0], desc = p[1] === "desc"; out.sort(function (a, b) { var x = a[c], y = b[c]; return (x > y ? 1 : x < y ? -1 : 0) * (desc ? -1 : 1); }); });
      if (this.lim) out = out.slice(0, this.lim);
      if (this.one) return out.length ? ok(out[0]) : err("Not found", 406);
      return ok(out);
    };
    Q.prototype.then = function (a, b) { return this.run().then(a, b); };

    var RPC = {
      my_access: function () { if (!session) return []; var p = who(db, asWho); return [{ role: p.role, staff_id: p.id, name: p.name, see_all: permOf(p, "diary_all"), photo_url: "" }]; },
      my_perms: function () { if (!session) return null; var p = who(db, asWho), o = {}; ["diary_all", "team", "services", "money", "pay"].forEach(function (k) { o[k] = permOf(p, k); }); return o; },
      is_admin: function () { return !!session && /owner|manager|developer/.test(who(db, asWho).role); },
      staff_names: function () { return db.staff; },
      staff_public: function () { return db.staff.filter(function (s) { return s.active && s.takes_bookings; }).map(function (s) { var rv = db.reviews.filter(function (r) { return r.staff_id === s.id; }); return { id: s.id, name: s.name, photo_url: s.photo_url, job_title: s.job_title || "", bio: s.bio, service_ids: s.service_ids, sort: s.sort, work_hours: s.work_hours, breaks: s.breaks, outside_hours: s.outside_hours, reviews: rv.length, rating: rv.length ? rv.reduce(function (a, r) { return a + r.rating; }, 0) / rv.length : null }; }); },
      busy_slots: function () { return db.bookings.filter(function (b) { return b.status === "booked"; }).map(function (b) { return { date: b.date, start_min: b.start_min, end_min: b.end_min, staff_id: b.staff_id }; }); },
      reviews_summary: function () { var v = db.reviews.filter(function (r) { return !r.hidden; }); return [{ reviews: v.length, rating: v.length ? v.reduce(function (a, r) { return a + r.rating; }, 0) / v.length : 0 }]; },
      reviews_public: function (a) { return db.reviews.filter(function (r) { return !r.hidden && r.comment; }).slice(0, (a && a.n) || 6).map(function (r) { return Object.assign({ staff_name: staffName(r.staff_id) }, r); }); },
      sms_this_month: function () { return 42; },
      my_calendar: function () { return [{ token: "demo", alert: 30, range: "upcoming", scope: "mine" }]; },
      set_my_calendar: function () { return true; }, reset_my_calendar: function () { return true; },
      booking_by_token: function (a) { var b = db.bookings.filter(function (x) { return x.cancel_token === a.t; })[0]; return b ? [{ service_name: b.service_name, date: b.date, start_min: b.start_min, end_min: b.end_min, status: b.status, starts_at: b.date + "T12:00:00Z", first_name: b.name.split(" ")[0] }] : []; },
      review_info: function () { return null; }, submit_review: function () { return true; },
      payment_link: function (a) { var p = db.payments.filter(function (x) { return x.code === a.c; })[0], c = db.settings[0]; if (!p && a.c && a.c.length >= 8) { p = { code: a.c, status: "pending", amount: 28, client_name: (BRANDS[key] || BRANDS.salon).clients[0], note: db.services[0].name, tip_ok: true, tip: 0 }; db.payments.push(p); } // demo: any scanned code works
        return p ? [{ url: null, status: p.status, amount: p.amount, first_name: String(p.client_name || "").split(" ")[0], note: p.note, tip_ok: !!p.tip_ok && c.tips_on, tip_options: c.tip_options, tip: p.tip }] : []; },
      loyalty_for: function (a) { return loyalty(a.p_key); },
      my_bookings: function (a) {
        if (a.t !== "demo") return null;
        var nm = (BRANDS[key] || BRANDS.salon).clients[0], c = db.settings[0], now = iso(new Date());
        var own = db.bookings.filter(function (b) { return mineKeys.indexOf(b.client_key) >= 0; }), me1 = own[own.length - 1];
        var mine = db.bookings.filter(function (b) { return b.name === nm || mineKeys.indexOf(b.client_key) >= 0; }), k = mine[0] ? mine[0].client_key : "";
        var isOwn = function (b) { return mineKeys.indexOf(b.client_key) >= 0 ? 0 : 1; };
        var row = function (b) { return { service: b.service_name, service_id: b.service_id, date: b.date, start_min: b.start_min, end_min: b.end_min, price: b.price, staff: staffName(b.staff_id), staff_id: b.staff_id, token: b.cancel_token, confirmed: !!b.confirmed_at, status: b.status }; };
        return { email: me1 && me1.email ? me1.email : nm.split(" ")[0].toLowerCase() + "@example.com", name: me1 ? me1.name : nm, cutoff_hours: c.cancel_cutoff_hours,
          upcoming: mine.filter(function (b) { return b.status === "booked" && b.date >= now && b.deposit_status !== "pending"; }).sort(function (x, y) { return isOwn(x) - isOwn(y) || (x.date !== y.date ? (x.date > y.date ? 1 : -1) : x.start_min - y.start_min); }).slice(0, 4).map(row),
          past: mine.filter(function (b) { return b.status === "done" || b.status === "no_show"; }).sort(function (x, y) { return x.date < y.date ? 1 : -1; }).filter(function (b, i, all) { return all.findIndex(function (z) { return z.service_id === b.service_id; }) === i; }).slice(0, 3).map(row),
          favs: db.client_favs.slice(), loyalty: loyalty(k) };
      },
      my_fav: function (a) { db.client_favs = db.client_favs.filter(function (x) { return x !== a.p_service; }); if (a.p_on) db.client_favs.push(a.p_service); return true; },
      my_signout: function () { return true; },
      my_confirm: function (a) { db.bookings.forEach(function (b) { if (b.cancel_token === a.b) b.confirmed_at = new Date().toISOString(); }); return true; },
      my_birthday: function () { return true; },
      ref_code_for: function (a) { var p = db.client_profiles.filter(function (x) { return x.key === a.k; })[0]; if (!p) return null; if (!p.ref_code) p.ref_code = p.name.split(" ")[0].toUpperCase().replace(/[^A-Z]/g, "") + (100 + Math.floor(Math.random() * 900)); return p.ref_code; },
      ref_info: function (a) { var c = db.settings[0]; if (!c.refer_on) return null; var p = db.client_profiles.filter(function (x) { return x.ref_code && x.ref_code.toUpperCase() === String(a.p_code).toUpperCase(); })[0]; return { first_name: p ? p.name.split(" ")[0] : (BRANDS[key] || BRANDS.salon).clients[0].split(" ")[0], amount: c.refer_amount }; },
      login_email: function () { return "owner@demo.co.uk"; },
      my_ref: function (a) { var c = db.settings[0]; if (!c.refer_on || db.site_config[0].features.refer === false) return { on: false }; var nm = (BRANDS[key] || BRANDS.salon).clients[0], sk = (db.bookings.filter(function (b) { return b.name === nm; })[0] || {}).client_key; return { on: true, amount: c.refer_amount, code: nm.split(" ")[0].toUpperCase() + "482", friends: db.referrals.filter(function (r) { return r.referrer_key === sk; }).map(function (r) { return { name: r.friend_name.split(" ")[0], status: r.status, used: !!r.referrer_used_on }; }) }; },
      site_feature: function (a) { var f = db.site_config[0].features; return !a || f[a.k] !== false; },
      extras_public: function () { var f = db.site_config[0].features; return { vouchers: f.vouchers !== false, packages: f.vouchers !== false, online: f.payments !== false, waitlist: f.waitlist !== false, voucher_amounts: db.settings[0].voucher_amounts || "25,50,75,100", voucher_months: db.settings[0].voucher_months || 12, packages_list: db.packages.filter(function (p) { return p.active; }).map(function (p) { return { id: p.id, name: p.name, sessions: p.sessions, price: p.price, description: p.description, online: p.online, service: (db.services.filter(function (s) { return s.id === p.service_id; })[0] || {}).name }; }), patch_services: [], patch_test_service: null }; },
      forms_for_booking: function (a) { var b = db.bookings.filter(function (x) { return x.cancel_token === a.t; })[0]; if (!b) { b = db.bookings.filter(function (x) { return x.service_id === "s0" && x.status === "booked"; })[0]; if (!b) return null; b = Object.assign({}, b, { client_key: "demo-new" }); a.t = b.cancel_token; } return { booking: { name: b.name.split(" ")[0], service: b.service_name, date: b.date, start_min: b.start_min, status: b.status }, business: db.settings[0].business_name, forms: db.form_templates.filter(function (f) { return f.active && f.service_ids.indexOf(b.service_id) >= 0 && !db.form_responses.some(function (r) { return r.template_id === f.id && r.client_key === b.client_key; }); }) }; },
      submit_form: function (a) { var b = db.bookings.filter(function (x) { return x.cancel_token === a.t; })[0], f = db.form_templates.filter(function (x) { return x.id === a.p_template; })[0]; if (!b || !f) return false; db.form_responses.push({ id: uid(), template_id: f.id, template_name: f.name, booking_id: b.id, client_key: b.client_key, signed_name: a.p_signed, flagged: false, created_at: new Date().toISOString(), answers: f.questions.map(function (q) { return { label: q.label, answer: a.p_answers[q.id] || "", warn: false }; }) }); return true; },
      join_waitlist: function (a) { db.waitlist.push({ id: uid(), date: a.p_date, service_id: a.p_service, staff_id: a.p_staff, name: a.p_name, phone: a.p_phone, email: "", created_at: new Date().toISOString() }); return true; },
      use_voucher: function (a) { var v = db.vouchers.filter(function (x) { return x.code === String(a.p_code).toUpperCase(); })[0]; if (!v) throw new Error("No voucher with that code"); if (a.p_amount > v.balance) throw new Error("Enter an amount up to £" + v.balance); v.balance -= a.p_amount; if (!v.balance) v.status = "used"; db.voucher_uses.unshift({ id: "vu" + Date.now(), voucher_id: v.id, amount: a.p_amount, note: a.p_note || "", created_at: new Date().toISOString(), created_by_name: (db.staff[0] || {}).name || "Owner" }); return v.balance; },
      use_package: function (a) { var c = db.client_packages.filter(function (x) { return x.id === a.p_id; })[0]; if (!c || c.sessions_left < 1) throw new Error("No sessions left on that package"); c.sessions_left--; if (!c.sessions_left) c.status = "used"; return c.sessions_left; },
      voucher_info: function (a) { var v = db.vouchers.filter(function (x) { return x.token === a.t; })[0]; return v ? Object.assign({ business: db.settings[0].business_name }, v) : null; },
      set_theme: function (a) { db.site_config[0].theme = { preset: a.p_preset }; return true; },
      set_brand: function (a) { var c = db.site_config[0]; c.logo_url = a.p_logo || ""; c.logo_dark_url = a.p_logo_dark || ""; c.icon_url = a.p_icon || ""; return true; },
      texts_left: function () { return { used: 12, cap: ({ starter: 50, plus: 200, pro: 250 })[db.site_config[0].plan] || 250, on: db.site_config[0].features.texts !== false }; },
      unsubscribe: function () { return true; },
      set_staff_hours: function (a) { var p = db.staff.filter(function (x) { return x.id === a.p_staff; })[0]; if (p) { p.work_hours = a.p_hours; p.breaks = a.p_breaks || []; p.outside_hours = !!a.p_outside; } return !!p; },
      booking_calendar: function (a) { var b = db.bookings.filter(function (x) { return x.cancel_token === a.t; })[0], c = db.settings[0]; return b ? [{ service_name: b.service_name, date: b.date, start_min: b.start_min, end_min: b.end_min, status: b.status, staff_name: staffName(b.staff_id), business_name: c.business_name, address: c.address, phone: c.phone }] : []; }
    };
    function loyalty(k) {
      var c = db.settings[0]; if (!c.loyalty_on || !k) return null;
      var n = db.bookings.filter(function (b) { return b.client_key === k && b.status === "done" && b.date >= c.loyalty_since && b.price >= (c.loyalty_min || 0); }).length;
      var used = db.loyalty_rewards.filter(function (r) { return r.client_key === k; }).length, every = c.loyalty_every, ready = Math.max(Math.floor(n / every) - used, 0);
      return { every: every, reward: c.loyalty_reward, visits: n, ready: ready, stamps: ready ? every : n % every };
    }
    // Pretend card payments: the client "pays" a few seconds after the QR code or card machine starts
    function payFn(b) {
      var find = function (id) { return db.payments.filter(function (x) { return x.id === id; })[0]; };
      if (b.action === "refund") { var rp = db.payments.filter(function (x) { return x.id === b.payment_id; })[0]; if (!rp || rp.status !== "paid") return [400, { error: "Only paid payments can be refunded." }]; rp.status = "refunded"; rp.refunded_at = new Date().toISOString(); db.bookings.forEach(function (x) { if (x.deposit_payment === rp.id) x.deposit_status = "refunded"; }); return [200, { ok: true, amount: +rp.amount }]; }
      if (b.action === "noshow_charge") { var nb = db.bookings.filter(function (x) { return x.id === b.booking_id; })[0]; if (!nb || nb.card_status !== "saved") return [400, { error: "There's no saved card for this booking." }]; nb.card_status = "charged"; var fee = Math.round(nb.price * db.settings[0].noshow_pct) / 100; db.payments.push({ id: uid(), booking_id: nb.id, booking_date: nb.date, amount: fee, tip: 0, method: "card", kind: "noshow", status: "paid", note: "No-show fee", paid_at: new Date().toISOString(), staff_id: nb.staff_id }); return [200, { ok: true, amount: fee }]; }
      if (b.action === "readers") return [200, { ok: true, readers: [{ id: "tmr_demo", label: "Front desk", status: "online", device: "Stripe Reader S700" }] }];
      if (b.action === "reader_add") return [400, { error: "In the demo the card machine is pretend. On your site, type the pairing code from your Stripe reader here." }];
      if (b.action === "checkout") { var q = db.payments.filter(function (x) { return x.code === b.code; })[0]; if (!q || q.status !== "pending") return [400, { error: "This link isn't active." }]; q.status = "paid"; q.tip = +b.tip || 0; q.paid_at = new Date().toISOString(); return [200, { ok: true, url: "paid.html" }]; }
      if (b.action === "status" || b.action === "reader_check") {
        var p = find(b.id); if (!p) return [404, { error: "Not found" }];
        if (p.status === "pending" && p.method !== "link" && Date.now() - p._t > (b.action === "reader_check" ? 5000 : 9000)) { p.status = "paid"; p.paid_at = new Date().toISOString(); p.tip = db.settings[0].tips_on ? Math.round(p.amount * 10) / 100 : 0; }
        return [200, { ok: true, status: p.status, amount: p.amount, tip: p.tip }];
      }
      if (b.action === "cancel" || b.action === "reader_cancel") { var c = find(b.id); if (c && c.status === "pending") { c.status = "cancelled"; if (c.reward) db.loyalty_rewards = db.loyalty_rewards.filter(function (r) { return r.booking_id !== c.booking_id; }); } return [200, { ok: true }]; }
      var bk = db.bookings.filter(function (x) { return x.id === b.booking_id; })[0]; if (!bk) return [404, { error: "Booking not found." }];
      if (!(+b.amount >= 0.3)) return [400, { error: "Enter an amount between £0.30 and £5,000." }];
      if (+b.reward > 0) db.loyalty_rewards.push({ id: uid(), client_key: bk.client_key, booking_id: bk.id, amount: +b.reward });
      var code = Math.random().toString(36).slice(2, 10).toUpperCase(), np = { id: uid(), booking_id: bk.id, booking_date: bk.date, amount: +b.amount, tip: 0, reward: +b.reward || 0, method: b.action === "reader_pay" ? "reader" : b.send_sms ? "link" : "qr", tip_ok: true, staff_id: bk.staff_id, status: "pending", code: code, client_name: bk.name, note: bk.service_name, created_at: new Date().toISOString(), _t: Date.now() };
      db.payments.push(np);
      return [200, { ok: true, id: np.id, code: code, url: location.origin + "/pay.html?c=" + code, texted: false }];
    }
    function hm(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
    var FN = {
      book: function (b) {
        var s = db.services.filter(function (x) { return x.id === b.service_id; })[0]; if (!s) return [400, { error: "Pick a service" }];
        var mv = b.move ? db.bookings.filter(function (x) { return x.cancel_token === b.move && x.status === "booked"; })[0] : null;
        if (mv) mv.status = "cancelled";
        var st = +b.start_min, en = st + (+s.mins), sid = b.staff_id && b.staff_id !== "any" ? b.staff_id : null;
        var can = db.staff.filter(function (p) { return p.takes_bookings && (!p.service_ids || p.service_ids.indexOf(s.id) >= 0); });
        var free = function (p) { return !db.bookings.some(function (x) { return x.status === "booked" && x.date === b.date && x.staff_id === p.id && x.start_min < en && x.end_min > st; }); };
        var who = sid ? can.filter(function (p) { return p.id === sid && free(p); })[0] : can.filter(free)[0];
        if (!who) { if (mv) mv.status = "booked"; return [409, { error: "Sorry, that time's just been taken. Pick another." }]; }
        var tok = 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
        db.bookings.push({ id: uid(), service_id: s.id, service_name: s.name, mins: s.mins, price: s.price, date: b.date, start_min: st, end_min: en, name: b.name, phone: b.phone, email: b.email || null, notes: b.notes || null, status: "booked", source: "online", created_at: new Date().toISOString(), staff_id: who.id, overlap_ok: false, cancel_token: tok });
        var last = db.bookings[db.bookings.length - 1]; last.client_key = ckey(b.phone, b.name); (b.photos || []).forEach(function (u, i) { db.client_photos.push({ id: uid(), client_key: last.client_key, path: u, caption: "From their booking", booking_id: last.id, source: "booking", created_at: new Date().toISOString() }); }); if (b.ref && db.settings[0].refer_on && !db.referrals.some(function (r) { return r.friend_key === last.client_key; })) { var rn = (BRANDS[key] || BRANDS.salon).clients[0], rk = (db.bookings.filter(function (x) { return x.name === rn; })[0] || {}).client_key; db.referrals.push({ id: uid(), referrer_key: rk, referrer_name: rn, friend_key: last.client_key, friend_name: b.name, friend_booking: last.id, amount: db.settings[0].refer_amount, status: "pending", created_at: new Date().toISOString() }); } var fr = RPC.forms_for_booking({ t: tok }); if (b.offers) db.client_profiles.forEach(function (p) { if (p.key === last.client_key) p.marketing = true; });
        { var cf = db.settings[0], pk = cf.protect_kind || "card", nm = cf.noshow_mode || "off";
          if (pk !== "card" && nm !== "off" && (nm !== "services" || (cf.noshow_services || []).indexOf(s.id) >= 0)) {
            var own = String(s.deposit || "").toLowerCase(), price = +s.price || 0, amt = 0;
            if (own !== "none") { if (pk === "full") amt = price; else { var ty = cf.deposit_type, v = +cf.deposit_value || 25; if (own) { if (own.slice(-1) === "%") { ty = "pct"; v = parseFloat(own); } else { ty = "fixed"; v = parseFloat(own); } } amt = Math.min(price || 1e9, ty === "pct" ? price * v / 100 : v); amt = Math.round(amt * 100) / 100; } }
            if (amt >= 0.3 && !mv) { last.deposit_status = "pending"; last.deposit_amount = amt; store.bookings.push(JSON.parse(JSON.stringify(last))); save();
              return [200, { ok: true, pay_url: "demo-pay.html?" + [["t", tok], ["a", amt], ["p", price], ["s", s.name], ["w", who.name], ["d", last.date], ["m", st], ["b", (BRANDS[key] || BRANDS.salon).name], ["k", key]].map(function (x) { return x[0] + "=" + encodeURIComponent(x[1]); }).join("&"), my_token: "demo" }]; }
            if (amt >= 0.3) { var dp = { id: uid(), booking_id: last.id, booking_date: last.date, amount: amt, tip: 0, reward: 0, method: "card", kind: "deposit", status: "paid", paid_at: new Date().toISOString(), note: (amt >= price ? "Payment: " : "Deposit: ") + s.name, client_name: last.name, client_phone: last.phone, stripe_pi: "pi_demo", created_at: new Date().toISOString() }; db.payments.push(dp); last.deposit_status = "paid"; last.deposit_amount = amt; last.deposit_payment = dp.id; }
          } }
        if (mv) store.cancel.push(mv.cancel_token || mv.id);
        if (!store.bookings.some(function (x) { return x.id === last.id; })) store.bookings.push(JSON.parse(JSON.stringify(last))); mineKeys.push(last.client_key); save();
        return [200, { ok: true, texted: false, emailed: !!b.email, booking: { service: s.name, staff: who.name, time: hm(st), token: tok, forms: fr ? fr.forms.length : 0, moved: !!mv }, my_token: "demo" }];
      },
      cancel: function (b) { var x = db.bookings.filter(function (y) { return y.id === b.id || (b.token && y.cancel_token === b.token); })[0]; if (x) { x.status = "cancelled"; x.cancelled_at = new Date().toISOString(); store.cancel.push(x.cancel_token || x.id); save(); } return [200, { ok: true, texted: false }]; },
      "payment-request": payFn,
      push: function (b) { return [200, { ok: true, key: b.action === "key" ? "demo" : undefined }]; },
      "my-bookings": function () { return [200, { ok: true, demo_token: "demo" }]; },
      "staff-admin": function () { return [400, { error: "Logins can't be changed in the demo" }]; },
      calendar: function () { return [200, {}]; },
      offers: function (b) { if (b.action === "gap") { var wl = db.waitlist.filter(function (w) { return w.date === b.date; }).length; return [200, { ok: true, waitlist: wl, later: b.wait_only ? 0 : db.client_profiles.filter(function (p) { return p.marketing; }).length, delay: wl ? 30 : 0 }]; } var yes = db.client_profiles.filter(function (p) { return p.marketing; }).length; if (b.action === "preview") return [200, { total: yes, emails: b.channel === "text" ? 0 : Math.round(yes * 0.6), texts: b.channel === "email" ? 0 : b.channel === "both" ? Math.round(yes * 0.4) : yes, can_email: true }]; db.offers.unshift({ id: uid(), subject: b.subject, body: b.body, channel: b.channel, emailed: b.channel === "text" ? 0 : Math.round(yes * 0.6), texted: b.channel === "email" ? 0 : Math.round(yes * 0.4), created_at: new Date().toISOString() }); return [200, { ok: true, emailed: db.offers[0].emailed, texted: db.offers[0].texted }]; },
      shop: function (b) {
        var BN = (BRANDS[key] || BRANDS.salon).name, TK = function () { return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); }); };
        if (b.action === "voucher") {
          if (!b.name || !b.email || !(+b.amount >= 5)) return [400, { error: "Please add your name, email and an amount." }];
          var vt = TK(), v = { id: uid(), code: "GIFT" + Math.random().toString(36).slice(2, 6).toUpperCase(), amount: +b.amount, balance: +b.amount, buyer_name: b.name, buyer_email: b.email, buyer_phone: b.phone || "", to_name: b.to_name || "", message: b.message || "", status: "pending", source: "online", expires_on: addD(365), token: vt, created_at: new Date().toISOString() };
          store.vouchers.push(v); save();
          return [200, { url: payUrl({ kind: "voucher", t: vt, a: v.amount, p: v.amount, s: "Gift voucher" + (v.to_name ? " for " + v.to_name : ""), b: BN, k: key, r: "voucher.html?t=" + vt + "&paid=1", x: "vouchers.html" }) }];
        }
        if (b.action === "package") {
          var pk = db.packages.filter(function (x) { return x.id === b.package_id; })[0]; if (!pk) return [400, { error: "That package isn't available." }];
          if (!b.name || !b.email || !b.phone) return [400, { error: "Please add your name, mobile and email." }];
          return [200, { url: payUrl({ kind: "package", t: TK(), a: pk.price, p: pk.price, s: pk.name, b: BN, k: key, r: "vouchers.html?bought=1", x: "vouchers.html" }) }];
        }
        if (b.action !== "products") return [400, { error: "In the demo, nothing is charged. On a real site this opens a secure card payment page." }];
        if (!b.name || !b.phone || !b.email) return [400, { error: "Please add your name, mobile and email." }];
        var items = (b.items || []).map(function (it) { var p = db.products.filter(function (x) { return x.id === it.id; })[0]; return p ? { id: p.id, name: p.name, price: p.price, qty: it.qty } : null; }).filter(Boolean);
        var tot = items.reduce(function (t, i) { return t + i.price * i.qty; }, 0);
        db.product_orders.push({ id: uid(), token: uid(), items: items, total: tot, client_name: b.name, phone: b.phone, email: b.email, client_key: ckey(b.phone, b.name), status: "paid", source: "online", paid_at: new Date().toISOString(), created_at: new Date().toISOString() });
        items.forEach(function (i) { db.products.forEach(function (p) { if (p.id === i.id && p.stock !== null) p.stock = Math.max(0, p.stock - i.qty); }); });
        return [200, { url: payUrl({ kind: "order", t: TK(), a: tot, p: tot, s: items.map(function (i) { return (i.qty > 1 ? i.qty + " × " : "") + i.name; }).join(", "), b: BN, k: key, r: "shop.html?paid=1", x: "shop.html" }) }];
      }
    };
    return {
      from: function (t) { return new Q(t); },
      rpc: function (fn, a) { var f = RPC[fn]; if (!f) return ok(null); try { return ok(f(a || {})); } catch (e) { return err("demo: " + e.message); } },
      functions: { invoke: function (fn, o) { var f = FN[fn]; var res = f ? f((o && o.body) || {}) : [404, { error: "Not in the demo" }]; if (res[0] >= 400) return err(res[1].error, res[0]); return ok(res[1]); } },
      auth: {
        getSession: function () { return Promise.resolve({ data: { session: session } }); },
        signInWithPassword: function () { try { sessionStorage.removeItem("demo-out"); } catch (e) {} session = { access_token: "demo", user: { id: "demo-user", email: "owner@demo" }, expires_at: 9999999999 }; try { sessionStorage.setItem("demo-session", JSON.stringify(session)); } catch (e) {} return Promise.resolve({ data: { session: session }, error: null }); },
        signOut: function () { session = null; try { sessionStorage.removeItem("demo-session"); sessionStorage.setItem("demo-out", "1"); } catch (e) {} if (/admin(\.html)?$/.test(location.pathname)) setTimeout(function () { location.reload(); }, 0); return Promise.resolve({ error: null }); },
        updateUser: function () { return Promise.resolve({ data: null, error: { message: "Passwords can't be changed in the demo" } }); }
      },
      storage: { upload: function (b, path, body) { if (/^(logos|icons)\//.test(path || "") && body && window.URL && URL.createObjectURL) { DEMO_FILES[path] = URL.createObjectURL(body); return Promise.resolve({ data: { path: path }, error: null }); } return Promise.resolve({ data: null, error: { message: "Uploads are switched off in the demo" } }); }, publicUrl: function (b, path) { return DEMO_FILES[path] || ""; }, sign: function () { return Promise.resolve(null); }, remove: function () { return Promise.resolve(true); } }
    };
  }

  // Demo strip, sign-in screen and the floating Plans button
  var JE_LOGO = '<svg viewBox="0 0 2946 1510" width="44" height="22" aria-hidden="true"><path fill="#eef0f7" d="M586 1510C931 1510 1124 1335 1124 1022V0H726V1030C726 1142 676 1196 586 1196C495 1196 444 1142 444 1032V931H40V1024C40 1336 236 1510 586 1510ZM1234 1490H2304V1164H1638V896H2252V578H1638V326H2308V0H1234Z"/><rect x="2536" y="1080" width="410" height="410" fill="#7c8cff"/></svg>';
  var ROLE_TXT = { owner: "Everything, including team pay and settings", manager: "The whole diary, clients, team hours, services and takings. No team pay or settings", lead: "The whole diary and clients. No hours, takings, pay or settings", staff: "Just their own diary and clients" };
  function css() {
    if (document.getElementById("demoCss")) return;
    var st = document.createElement("style"); st.id = "demoCss";
    st.textContent = '#demoStrip{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;justify-content:center;padding:8px 14px;background:#07080c;color:#e8ecf6;font:500 13px/1.4 Inter,system-ui,sans-serif;text-align:center}#demoStrip b{color:#9aa6ff}#demoStrip a,#demoStrip button{color:#e8ecf6;font:inherit;background:none;border:0;padding:0;text-decoration:underline;cursor:pointer}'
      + '#demoFab{position:fixed;right:14px;bottom:14px;z-index:10000;display:flex;align-items:center;gap:10px;padding:9px 14px 9px 12px;border-radius:999px;background:#07080c;color:#eef0f7;border:1px solid #2a2f45;font:700 14px/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 30px -8px rgba(7,8,12,.6)}#demoFab .up{display:inline-flex;align-items:center;gap:6px;color:#9aa6ff}'
      + '#demoSheet{position:fixed;right:14px;bottom:70px;z-index:10001;width:min(340px,calc(100vw - 28px));background:#0c0e15;color:#e8ecf6;border:1px solid #2a2f45;border-radius:18px;padding:14px;box-shadow:0 20px 50px rgba(0,0,0,.45);font:500 14px/1.4 Inter,system-ui,sans-serif}#demoSheet h4{margin:2px 4px 10px;font:700 13px Inter,system-ui,sans-serif;color:#9aa6ff;text-transform:uppercase;letter-spacing:.08em}'
      + '#demoSheet .dm-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:0 6px}#demoSheet .dm-seg a{display:grid;gap:2px;justify-items:start;border:1px solid #2a2f45;padding:10px 12px}#demoSheet .dm-seg a.on{background:#eef0f8;color:#0c0e15;border-color:#eef0f8}#demoSheet .dm-seg a.on small{color:#3b4157}#demoSheet .dm-seg small{font-size:12px;opacity:.8}'
      + '#demoSheet a{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 12px;border-radius:12px;color:#e8ecf6;text-decoration:none}#demoSheet a:hover{background:#171a26}#demoSheet a.on{background:#171a26;outline:1px solid #7c8cff}#demoSheet a small{color:#9aa3bd}#demoSheet hr{border:0;border-top:1px solid #222638;margin:8px 4px}#demoSheet .dm-note{margin:2px 6px 8px;font-size:12.5px;color:#9aa3bd}#demoSheet .dm-trial{display:flex;flex-direction:column;gap:4px;margin:0 0 8px;padding:10px;border-radius:12px;background:#171a26;outline:1px solid #7c8cff}#demoSheet .dm-trial>span{font-size:12.5px;color:#9aa3bd;margin:0 2px 4px}#demoSheet .dm-trial a{padding:8px}'
      + '#dmEnded{position:fixed;inset:0;z-index:10002;background:rgba(7,8,12,.78);display:grid;place-items:center;padding:20px;font:500 15px/1.5 Inter,system-ui,sans-serif}#dmEnded>div{max-width:440px;background:#0c0e15;color:#e8ecf6;border:1px solid #2a2f45;border-radius:20px;padding:28px;display:flex;flex-direction:column;gap:12px;text-align:center}#dmEnded h2{margin:0;font-size:24px}#dmEnded p{margin:0;color:#b9c0d6}#dmEnded a{display:block;padding:13px;border-radius:99px;text-decoration:none;font-weight:700}#dmEnded .dm-b1{background:#7c8cff;color:#07080c}#dmEnded .dm-b2{border:1px solid #2a2f45;color:#e8ecf6}#dmEnded .dm-b3{color:#9aa3bd;font-weight:500;font-size:13px}'
      + 'body.demo-signin{padding-bottom:0!important}body.demo-signin main{min-height:calc(100dvh - var(--hh,90px));display:flex}.demo-login-sec{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding-top:0;padding-bottom:0}.login.demo-login{max-width:980px;width:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0;padding:0;overflow:hidden;margin:12px auto}.demo-login .dl-side{padding:clamp(26px,4vw,44px);background:var(--band,var(--panel));position:relative}.demo-login .dl-main{padding:clamp(26px,4vw,44px);display:flex;flex-direction:column;justify-content:center}.demo-login .card-h{font-size:clamp(30px,3.4vw,42px);line-height:1.05;margin:14px 0 12px}.dl-eye{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;letter-spacing:.04em;padding:6px 12px;border-radius:99px;background:var(--card,#fff);color:var(--ink)}.dl-eye i{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 4px rgba(34,197,94,.2)}.dl-lead{margin:0 0 20px;font-size:15.5px;line-height:1.6;color:var(--ink);opacity:.85}.dl-feat{list-style:none;margin:0;padding:0;display:grid;gap:12px}.dl-feat li{display:flex;align-items:center;gap:12px;font-weight:500}.dl-feat li span{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--accent,#ddd);color:var(--accent-ink,#111)}.dl-h{font:500 24px/1.1 var(--f-head,inherit);margin:0 0 6px}.dl-sub{margin:0 0 14px}.demo-login .demo-back{margin:16px 0 0;text-align:center}.demo-who button{transition:border-color .2s,transform .2s,box-shadow .2s}.demo-who button:hover{transform:translateY(-1px);box-shadow:0 10px 24px -16px rgba(0,0,0,.35)}@media(max-width:760px){.login.demo-login{grid-template-columns:minmax(0,1fr);max-height:none}.demo-login-sec{align-items:flex-start;padding-top:12px}.demo-login .dl-side,.demo-login .dl-main{padding:18px 20px}.demo-login .card-h{font-size:28px;margin:10px 0 6px}.dl-eye{font-size:11.5px;padding:5px 10px}.demo-login .dl-lead{font-size:14px;margin:0 0 12px;line-height:1.45}.demo-login .dl-feat{grid-template-columns:1fr 1fr;gap:8px 10px;font-size:13px}.demo-login .dl-feat li{gap:8px;align-items:flex-start;line-height:1.3}.demo-login .dl-feat li span{width:22px;height:22px}.dl-h{font-size:21px;margin:0 0 2px}.dl-sub{margin:0 0 10px;font-size:12.5px}.demo-who{gap:8px}.demo-who button{padding:10px 12px;gap:12px}.demo-who .av{width:36px;height:36px;font-size:15px}.demo-who span.r{font-size:12px;line-height:1.35;display:block}.demo-login .demo-back{margin:10px 0 0}}@media(max-width:760px){.demo-login .dl-lead{display:none}.demo-login .card-h{margin-bottom:12px}}@media(min-width:761px) and (max-height:780px){.demo-login .dl-side,.demo-login .dl-main{padding:24px 30px}.demo-login .card-h{font-size:32px;margin:10px 0 8px}.demo-login .dl-lead{margin-bottom:14px}.dl-feat{gap:9px}.demo-who{gap:8px}.demo-who button{padding:10px 14px}.demo-who .av{width:38px;height:38px}.login.demo-login{margin:8px auto}}@media(max-width:760px){.dl-sub{display:none}.dl-h{margin-bottom:10px}.demo-login .dl-side{padding:16px 20px 14px}}@media(min-width:761px) and (max-height:700px){.demo-login .dl-lead{display:none}}@media(max-width:760px) and (max-height:700px){.demo-login .dl-feat{display:none}.demo-who button{padding:8px 12px}.demo-who span.r{display:none}}'
      + '.demo-who{display:grid;gap:10px;margin:6px 0 4px}.demo-who button{display:flex;align-items:center;gap:14px;text-align:left;padding:14px;border-radius:14px;border:1.5px solid var(--line);background:var(--card,#fff);color:inherit;font:inherit;cursor:pointer}.demo-who button:hover{border-color:var(--accent-strong,#7c8cff)}.demo-who .av{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--accent,#ddd);color:var(--accent-ink,#111);font-weight:700;font-size:18px}.demo-who b{display:block}.demo-who span.r{font-size:13px;opacity:.75}'
      + '@media(max-width:600px){#demoStrip .x{display:none}#demoFab{right:10px;bottom:10px;padding:7px 12px 7px 10px;font-size:13px}#demoFab svg{width:34px;height:17px}}@media print{#demoStrip,#demoFab,#demoSheet{display:none!important}}';
    document.head.appendChild(st);
  }
  function banner() {
    if (document.getElementById("demoFab")) return;
    css();
    document.body.classList.add("has-demo");
    var admin = /\/admin(\.html)?$/.test(location.pathname), key = demoKey(), pl = PLAN[key] || "pro", P = PLANS[pl], B = BRANDS[key] || BRANDS.salon;
    var signedIn = false, as = "owner"; try { signedIn = !!sessionStorage.getItem("demo-session"); as = sessionStorage.getItem("demo-as") || "owner"; } catch (e) {}
    var db0 = seed(key), me = who(db0, as);
    // No strip along the top any more: who's signed in and the owner's-side link live in the Plans sheet
    var lvlTxt = function (lv) { return { owner: "Owner · sees everything", manager: "Manager · diary, clients & hours", lead: "Team lead · diary & clients", staff: "Staff · just their own diary" }[lv]; };
    document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-demoas]"); if (!t) return; try { sessionStorage.setItem("demo-as", t.getAttribute("data-demoas")); sessionStorage.removeItem("demo-out"); sessionStorage.setItem("demo-session", JSON.stringify({ access_token: "demo", user: { id: "demo-user", email: "demo@demo" }, expires_at: 9999999999 })); } catch (x) {} });
    var lvlName = { owner: "Owner", manager: "Manager", lead: "Team lead", staff: "Staff" }[me.role] || me.role;
    // Sign-in screen: pick a person instead of typing an email and password
    if (admin && !signedIn) {
      var people = [db0.staff[0]].concat(db0.staff.filter(function (p) { return p.role === "manager"; }).slice(0, 1), db0.staff.filter(function (p) { return p.role === "lead"; }).slice(0, 1), db0.staff.filter(function (p) { return p.role === "staff"; }).slice(0, 1));
      if (!P.f.staff_accounts) people = people.slice(0, 1);
      var drawLogin = function () {
        var f = document.getElementById("loginForm"); if (!f) return false;
        f.classList.add("demo-login"); var sec = f.closest("section"); if (sec) sec.classList.add("demo-login-sec");
        document.body.classList.add("demo-signin"); var hh = function () { var hd = document.querySelector("header.top"); if (hd) document.body.style.setProperty("--hh", hd.offsetHeight + "px"); }; hh(); window.addEventListener("resize", hh);
        var TK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
        f.innerHTML = '<div class="dl-side"><span class="dl-eye"><i></i>Live demo · pretend bookings</span><div class="card-h">Try the diary</div><p class="dl-lead">This is the owner\'s side of ' + B.name + '. Click around as much as you like. Nothing is real: bookings you make are cleared after 24 hours, and everything else resets when you refresh.</p>'
          + '<ul class="dl-feat">' + ['Your whole day on one screen', 'Add or move a booking in a tap', 'Take deposits and card payments', 'See your takings at a glance'].map(function (t) { return '<li><span>' + TK + '</span>' + t + '</li>'; }).join('') + '</ul></div>'
          + '<div class="dl-main"><h3 class="dl-h">' + (people.length > 1 ? 'Sign in as' : 'Sign in') + '</h3><p class="small dl-sub">' + (people.length > 1 ? 'Each person sees what their level allows, so you can try the permissions too.' : 'You\'re the owner, so you see everything.') + '</p>'
          + '<div class="demo-who">' + people.map(function (p) { var lv = p.role === "owner" ? "owner" : p.role === "manager" ? "manager" : p.role === "lead" ? "lead" : "staff"; return '<button type="button" data-who="' + lv + '"><span class="av">' + p.name.charAt(0) + '</span><span><b>Sign in as ' + p.name + ' (' + (lv === "staff" ? (p.job_title || p.bio.split(" ·")[0].split(" &")[0]) : lv === "lead" ? "Team lead" : lv.charAt(0).toUpperCase() + lv.slice(1)) + ')</b><span class="r">' + ROLE_TXT[lv] + '</span></span></button>'; }).join("") + '</div><p class="small demo-back"><a href="index.html">← Back to the website</a> · <a href="https://booked.je-design.co.uk/pricing.html">See prices</a></p></div>';
        f.addEventListener("click", function (e) { var t = e.target.closest("[data-who]"); if (!t) return; try { sessionStorage.setItem("demo-as", t.getAttribute("data-who")); sessionStorage.removeItem("demo-out"); sessionStorage.setItem("demo-session", JSON.stringify({ access_token: "demo", user: { id: "demo-user", email: "demo@demo" }, expires_at: 9999999999 })); } catch (x) {} location.reload(); });
        return true;
      };
      if (!drawLogin()) setTimeout(drawLogin, 300);
    }
    // Floating JE Design button with the other plans
    var fab = document.createElement("button"); fab.type = "button"; fab.id = "demoFab"; if (TRIAL) fab.className = "trial"; fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-label", "JE Design: other plans and back to JE Design");
    fab.innerHTML = JE_LOGO + '<span class="up"><span aria-hidden="true">▲</span> ' + (TRIAL ? "Trial · " + Math.max(0, TRIAL.left) + "d" : (SOLO ? "Solo" : "Team") + " · switch") + '</span>';
    var sheet = document.createElement("div"); sheet.id = "demoSheet"; sheet.hidden = true;
    var trialHtml = TRIAL ? '<div class="dm-trial"><b>Your free trial: ' + Math.max(0, TRIAL.left) + ' day' + (TRIAL.left === 1 ? '' : 's') + ' left</b><span>This is ' + TRIAL.name + ' with your own treatments. Bookings are pretend and saved in this browser only.</span><a href="https://je-design.co.uk/login.html?new=1"><b>Keep it: make it real</b><span aria-hidden="true">→</span></a><a href="#" id="dmEndTrial"><small>End the trial and go back to the demo</small></a></div>' : '';
    sheet.innerHTML = trialHtml + (TRIAL ? '' : '<p class="dm-note">Demo with pretend data. Bookings you make are cleared after 24 hours, and anything else resets when you refresh.</p>')
      + (admin ? (signedIn ? '<a href="#" id="demoSwitch"><span>Signed in as <b>' + me.name + '</b> (' + lvlName + ')</span><small>Switch person</small></a>' : '') + '<a href="index.html"><span>View the website</span><span aria-hidden="true">→</span></a>' : '<h4>Sign in to the diary as</h4>' + (function () { var pp = [db0.staff[0]].concat(P.f.staff_accounts ? db0.staff.filter(function (p) { return p.role === "manager"; }).slice(0, 1).concat(db0.staff.filter(function (p) { return p.role === "lead"; }).slice(0, 1), db0.staff.filter(function (p) { return p.role === "staff"; }).slice(0, 1)) : []); return pp.map(function (p) { var lv = p.role === "owner" ? "owner" : p.role === "manager" ? "manager" : p.role === "lead" ? "lead" : "staff"; return '<a href="admin.html" data-demoas="' + lv + '"><span><b>' + p.name + '</b> <small>' + lvlTxt(lv) + '</small></span><span aria-hidden="true">→</span></a>'; }).join(""); })())
      + (TRIAL ? '' : '<hr><h4>Plan</h4><div class="dm-seg"><a href="#" data-dmplan="solo"' + (SOLO ? ' class="on" aria-current="true"' : '') + '><b>Solo</b><small>Just you · £29</small></a><a href="#" data-dmplan="team"' + (SOLO ? '' : ' class="on" aria-current="true"') + '><b>Team</b><small>Up to 4 · £45</small></a></div><p class="dm-note" style="margin:6px 12px 0">More than 4 people? Team+ is £9 a month for each extra person.</p>'
        + '<hr><h4>Style</h4>' + [["nails", "Nails studio"], ["barber", "Barbers"], ["salon", "Salon"]].map(function (x) { var here = x[0] === key; return '<a href="' + ({ nails: DEMO_URL.starter, barber: DEMO_URL.plus, salon: DEMO_URL.pro })[x[0]] + (admin ? "/admin.html" : "/") + '?plan=' + (SOLO ? "solo" : "team") + '"' + (here ? ' class="on" aria-current="page"' : '') + '><span><b>' + BRANDS[x[0]].name + '</b> <small>' + x[1] + '</small></span><small>' + (here ? 'you’re here' : 'Open →') + '</small></a>'; }).join(""))
      + '<hr><a href="https://booked.je-design.co.uk/#demos"><span>← Back to JE Booked</span></a><a href="https://booked.je-design.co.uk/trial.html"><span><b>Try it free for 7 days</b></span><span aria-hidden="true">→</span></a>';
    sheet.addEventListener("click", function (e) { if (e.target.closest("#dmEndTrial")) { e.preventDefault(); try { localStorage.removeItem("je-trial"); } catch (x) {} location.reload(); } });
    if (TRIAL && TRIAL.left <= 0) {
      var ov = document.createElement("div"); ov.id = "dmEnded"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      ov.innerHTML = '<div><h2>Your free trial has ended</h2><p>We hope you enjoyed trying ' + TRIAL.name + '. Make it real: your own website on your own address, set up for you, with your clients moved over.</p><a class="dm-b1" href="https://je-design.co.uk/login.html?new=1">Make it real</a><a class="dm-b2" href="https://je-design.co.uk/call.html">Book a free call</a><a class="dm-b3" href="#" id="dmEndTrial2">Go back to the demo</a></div>';
      document.body.appendChild(ov); ov.addEventListener("click", function (e) { if (e.target.closest("#dmEndTrial2")) { e.preventDefault(); try { localStorage.removeItem("je-trial"); } catch (x) {} location.reload(); } });
    }
    sheet.addEventListener("click", function (e) { var pb = e.target.closest("[data-dmplan]"); if (pb) { e.preventDefault(); if ((pb.dataset.dmplan === "solo") === SOLO) return; try { sessionStorage.setItem("demo-plan", pb.dataset.dmplan); sessionStorage.removeItem("demo-session"); } catch (x) {} location.reload(); } });
    sheet.addEventListener("click", function (e) { if (e.target.closest("#demoSwitch")) { e.preventDefault(); try { sessionStorage.removeItem("demo-session"); } catch (x) {} location.reload(); } });
    fab.addEventListener("click", function () { sheet.hidden = !sheet.hidden; fab.setAttribute("aria-expanded", String(!sheet.hidden)); });
    document.addEventListener("click", function (e) { if (!sheet.hidden && !sheet.contains(e.target) && !fab.contains(e.target)) { sheet.hidden = true; fab.setAttribute("aria-expanded", "false"); } });
    document.body.appendChild(sheet); document.body.appendChild(fab);
    document.body.style.paddingBottom = "70px";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", banner); else banner();
  return { client: client };
})();
