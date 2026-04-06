const aiRL = new Map();
function checkAIRate(ip) {
  const now = Date.now(); const e = aiRL.get(ip);
  if (!e || now - e.s > 60000) { aiRL.set(ip, {s:now,c:1}); return null; }
  e.c++; if (e.c > 20) return true; return null;
}
function stampChain(action, entity, details, road_id) {
  fetch('https://roadchain.blackroad.io/api/ledger',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,entity,details:typeof details==='string'?details:JSON.stringify(details),road_id:road_id||'system',app:'roadie',ts:new Date().toISOString()})}).catch(()=>{});
}
function earnCoin(road_id, action, amount) {
  fetch('https://roadcoin.blackroad.io/api/earn',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({road_id:road_id||'system',action,amount:amount||1})}).catch(()=>{});
}

const TOPICS = [
  // ── Math ──
  { slug:'calculus', name:'Calculus', category:'Math', description:'Master the mathematics of change. Learn limits, derivatives, and integrals to analyze rates of change, areas under curves, and the fundamental theorem that connects them all.', concepts:['limits','derivatives','integrals','fundamental theorem of calculus','chain rule','applications of integration'], difficulty:'intermediate', related:['algebra','trigonometry','physics','differential-equations'] },
  { slug:'algebra', name:'Algebra', category:'Math', description:'Build the foundation of all higher mathematics. Learn to manipulate equations, work with variables, and solve problems using systematic algebraic reasoning.', concepts:['linear equations','quadratic equations','polynomials','factoring','inequalities','functions and graphs'], difficulty:'beginner', related:['calculus','geometry','trigonometry','statistics'] },
  { slug:'geometry', name:'Geometry', category:'Math', description:'Explore shapes, angles, and spatial reasoning. From basic triangles and circles to coordinate geometry and proofs, learn to see the mathematical structure of the physical world.', concepts:['triangles','circles','area and perimeter','volume','coordinate geometry','geometric proofs','transformations'], difficulty:'beginner', related:['algebra','trigonometry','linear-algebra','physics'] },
  { slug:'statistics', name:'Statistics', category:'Math', description:'Learn to collect, analyze, and interpret data. Master statistical thinking to make informed decisions using probability, distributions, and hypothesis testing.', concepts:['descriptive statistics','probability distributions','hypothesis testing','confidence intervals','regression analysis','sampling methods'], difficulty:'intermediate', related:['probability','algebra','data-structures','economics'] },
  { slug:'trigonometry', name:'Trigonometry', category:'Math', description:'Study the relationships between angles and sides of triangles. Trigonometry is essential for physics, engineering, and understanding periodic phenomena like waves.', concepts:['sine, cosine, tangent','unit circle','trigonometric identities','inverse trig functions','law of sines and cosines','graphing trig functions'], difficulty:'intermediate', related:['algebra','calculus','geometry','physics'] },
  { slug:'linear-algebra', name:'Linear Algebra', category:'Math', description:'Study vectors, matrices, and linear transformations. Linear algebra is the backbone of machine learning, computer graphics, quantum mechanics, and data science.', concepts:['vectors and vector spaces','matrix operations','determinants','eigenvalues and eigenvectors','linear transformations','systems of linear equations'], difficulty:'advanced', related:['calculus','differential-equations','machine-learning','algorithms'] },
  { slug:'differential-equations', name:'Differential Equations', category:'Math', description:'Learn to model real-world systems using equations involving derivatives. From population growth to electrical circuits, differential equations describe how things change.', concepts:['first-order ODEs','second-order ODEs','separation of variables','Laplace transforms','systems of equations','initial value problems'], difficulty:'advanced', related:['calculus','linear-algebra','physics','statistics'] },
  { slug:'number-theory', name:'Number Theory', category:'Math', description:'Explore the deep properties of integers and prime numbers. Number theory is the foundation of cryptography and has fascinated mathematicians for millennia.', concepts:['prime numbers','divisibility','modular arithmetic','greatest common divisor','Euler totient function','Diophantine equations'], difficulty:'advanced', related:['algebra','discrete-math','cybersecurity','algorithms'] },
  { slug:'discrete-math', name:'Discrete Math', category:'Math', description:'Study mathematical structures that are fundamentally discrete rather than continuous. Essential for computer science, covering logic, combinatorics, and graph theory.', concepts:['propositional logic','set theory','combinatorics','graph theory','relations','proof techniques'], difficulty:'intermediate', related:['algorithms','data-structures','number-theory','probability'] },
  { slug:'probability', name:'Probability', category:'Math', description:'Learn to quantify uncertainty and randomness. Probability theory provides the mathematical framework for statistics, machine learning, and decision-making under uncertainty.', concepts:['sample spaces','conditional probability','Bayes theorem','random variables','expected value','probability distributions'], difficulty:'intermediate', related:['statistics','discrete-math','machine-learning','economics'] },
  // ── Science ──
  { slug:'physics', name:'Physics', category:'Science', description:'Understand the fundamental laws governing the universe. From mechanics and electricity to quantum phenomena, physics reveals how nature works at every scale.', concepts:['kinematics','Newton\'s laws','energy and work','electromagnetism','waves and optics','thermodynamics'], difficulty:'intermediate', related:['calculus','trigonometry','chemistry','astronomy'] },
  { slug:'chemistry', name:'Chemistry', category:'Science', description:'Study the composition, structure, and reactions of matter. Chemistry connects atoms to molecules to materials, explaining everything from cooking to medicine.', concepts:['atomic structure','chemical bonding','stoichiometry','thermochemistry','acids and bases','organic chemistry'], difficulty:'intermediate', related:['physics','biology','environmental-science','algebra'] },
  { slug:'biology', name:'Biology', category:'Science', description:'Explore the science of life, from molecular mechanisms inside cells to ecosystems spanning the globe. Biology reveals how living things grow, reproduce, and evolve.', concepts:['cell biology','genetics and DNA','evolution','ecology','human anatomy','molecular biology'], difficulty:'beginner', related:['chemistry','environmental-science','psychology','statistics'] },
  { slug:'astronomy', name:'Astronomy', category:'Science', description:'Study the universe beyond Earth. From our solar system to distant galaxies, astronomy uses physics and mathematics to understand cosmic phenomena.', concepts:['solar system','stellar evolution','galaxies','cosmology','telescopes and observation','space exploration'], difficulty:'intermediate', related:['physics','chemistry','earth-science','calculus'] },
  { slug:'earth-science', name:'Earth Science', category:'Science', description:'Study the systems that shape our planet, from plate tectonics to weather patterns. Earth science integrates geology, meteorology, and oceanography.', concepts:['plate tectonics','weather and climate','rocks and minerals','hydrological cycle','atmospheric science','geological time'], difficulty:'beginner', related:['biology','chemistry','environmental-science','physics'] },
  { slug:'environmental-science', name:'Environmental Science', category:'Science', description:'Study human impact on natural systems and learn how to build a sustainable future. Combines ecology, chemistry, and policy to address environmental challenges.', concepts:['climate change','ecosystems','biodiversity','pollution','renewable energy','conservation biology'], difficulty:'intermediate', related:['biology','chemistry','earth-science','economics'] },
  // ── Computer Science ──
  { slug:'python', name:'Python Programming', category:'Computer Science', description:'Learn the world\'s most popular programming language. Python\'s clean syntax makes it ideal for beginners, while its powerful libraries support data science, AI, and web development.', concepts:['variables and data types','control flow','functions','lists and dictionaries','object-oriented programming','file I/O and libraries'], difficulty:'beginner', related:['javascript','data-structures','algorithms','machine-learning'] },
  { slug:'javascript', name:'JavaScript', category:'Computer Science', description:'Master the language of the web. JavaScript runs in every browser and powers interactive websites, server applications, and mobile apps.', concepts:['variables and types','functions and closures','DOM manipulation','async/await and promises','ES6+ features','Node.js basics'], difficulty:'beginner', related:['python','web-development','databases','git'] },
  { slug:'data-structures', name:'Data Structures', category:'Computer Science', description:'Learn how to organize and store data efficiently. Data structures are the building blocks of every program, from simple arrays to complex trees and graphs.', concepts:['arrays and linked lists','stacks and queues','trees and binary search trees','hash tables','heaps','graphs'], difficulty:'intermediate', related:['algorithms','python','javascript','databases'] },
  { slug:'algorithms', name:'Algorithms', category:'Computer Science', description:'Study systematic approaches to solving computational problems. From sorting to graph traversal, algorithms are the recipes that make software efficient.', concepts:['sorting algorithms','searching','dynamic programming','greedy algorithms','graph algorithms','time and space complexity'], difficulty:'intermediate', related:['data-structures','python','discrete-math','machine-learning'] },
  { slug:'machine-learning', name:'Machine Learning', category:'Computer Science', description:'Teach computers to learn from data. Machine learning powers recommendation systems, image recognition, natural language processing, and autonomous vehicles.', concepts:['supervised learning','neural networks','decision trees','regression','clustering','model evaluation'], difficulty:'advanced', related:['python','linear-algebra','statistics','algorithms'] },
  { slug:'web-development', name:'Web Development', category:'Computer Science', description:'Build modern websites and web applications from scratch. Learn frontend and backend technologies to create interactive, responsive web experiences.', concepts:['HTML and CSS','responsive design','JavaScript frameworks','REST APIs','databases','deployment and hosting'], difficulty:'beginner', related:['javascript','python','databases','git'] },
  { slug:'databases', name:'Databases', category:'Computer Science', description:'Learn to store, query, and manage data effectively. From relational SQL databases to NoSQL systems, understand how applications persist and retrieve information.', concepts:['SQL fundamentals','table design and normalization','joins and queries','indexing','NoSQL databases','transactions and ACID'], difficulty:'intermediate', related:['python','web-development','algorithms','data-structures'] },
  { slug:'networking', name:'Computer Networking', category:'Computer Science', description:'Understand how computers communicate across the internet. From TCP/IP to DNS, learn the protocols and infrastructure that connect the digital world.', concepts:['OSI model','TCP/IP','DNS and HTTP','routing','network security','wireless networking'], difficulty:'intermediate', related:['cybersecurity','web-development','databases','python'] },
  { slug:'cybersecurity', name:'Cybersecurity', category:'Computer Science', description:'Learn to protect systems, networks, and data from digital attacks. Cybersecurity combines technical skills with strategic thinking to defend against evolving threats.', concepts:['encryption and cryptography','network security','vulnerability assessment','authentication','ethical hacking','security best practices'], difficulty:'advanced', related:['networking','python','databases','number-theory'] },
  { slug:'git', name:'Git Version Control', category:'Computer Science', description:'Master the version control system used by every professional developer. Git tracks changes, enables collaboration, and makes it safe to experiment with code.', concepts:['repositories and commits','branching and merging','pull requests','conflict resolution','rebasing','Git workflows'], difficulty:'beginner', related:['python','javascript','web-development','algorithms'] },
  // ── English ──
  { slug:'grammar', name:'English Grammar', category:'English', description:'Master the rules and patterns of English. Strong grammar skills improve every form of communication, from essays to emails to professional presentations.', concepts:['parts of speech','sentence structure','subject-verb agreement','punctuation','clauses and phrases','common errors'], difficulty:'beginner', related:['essay-writing','vocabulary','literature','public-speaking'] },
  { slug:'essay-writing', name:'Essay Writing', category:'English', description:'Learn to write clear, persuasive, and well-structured essays. From thesis statements to conclusions, develop the writing skills valued in academics and careers.', concepts:['thesis development','paragraph structure','argumentation','evidence and citations','revision strategies','different essay types'], difficulty:'beginner', related:['grammar','literature','vocabulary','creative-writing'] },
  { slug:'literature', name:'Literature', category:'English', description:'Analyze great works of fiction, poetry, and drama. Literary study develops critical thinking, empathy, and the ability to interpret complex texts.', concepts:['literary analysis','figurative language','narrative structure','poetry analysis','major literary movements','theme and symbolism'], difficulty:'intermediate', related:['essay-writing','grammar','creative-writing','history'] },
  { slug:'vocabulary', name:'Vocabulary Building', category:'English', description:'Expand your word knowledge systematically. A strong vocabulary improves reading comprehension, writing clarity, and test scores across every subject.', concepts:['root words and prefixes','context clues','academic vocabulary','synonyms and antonyms','word usage in context','SAT/GRE vocabulary'], difficulty:'beginner', related:['grammar','essay-writing','sat-prep','gre-prep'] },
  { slug:'creative-writing', name:'Creative Writing', category:'English', description:'Develop your voice as a fiction writer, poet, or storyteller. Creative writing teaches you to craft compelling narratives, vivid descriptions, and authentic dialogue.', concepts:['character development','plot structure','dialogue','point of view','setting and world-building','revision and editing'], difficulty:'intermediate', related:['literature','essay-writing','grammar','vocabulary'] },
  { slug:'public-speaking', name:'Public Speaking', category:'English', description:'Build confidence and skill in speaking before an audience. Learn to organize ideas, engage listeners, and deliver presentations that inform and persuade.', concepts:['speech organization','delivery techniques','audience analysis','visual aids','persuasion','managing anxiety'], difficulty:'intermediate', related:['essay-writing','grammar','vocabulary','psychology'] },
  // ── Business ──
  { slug:'economics', name:'Economics', category:'Business', description:'Study how societies allocate scarce resources. Economics provides frameworks for understanding markets, policy, trade, and individual decision-making.', concepts:['supply and demand','market structures','GDP and macroeconomic indicators','fiscal and monetary policy','international trade','behavioral economics'], difficulty:'intermediate', related:['finance','accounting','statistics','history'] },
  { slug:'accounting', name:'Accounting', category:'Business', description:'Learn the language of business. Accounting teaches you to record, summarize, and interpret financial transactions that drive every organization.', concepts:['double-entry bookkeeping','financial statements','debits and credits','accrual accounting','budgeting','cost accounting'], difficulty:'intermediate', related:['finance','economics','statistics','management'] },
  { slug:'marketing', name:'Marketing', category:'Business', description:'Learn to understand customers and create value they want to buy. Marketing combines psychology, data analysis, and creativity to connect products with people.', concepts:['market research','segmentation and targeting','branding','digital marketing','pricing strategy','content marketing'], difficulty:'beginner', related:['economics','psychology','entrepreneurship','public-speaking'] },
  { slug:'finance', name:'Finance', category:'Business', description:'Understand how money works over time. Finance covers personal budgeting, investing, corporate financial decisions, and the institutions that move capital worldwide.', concepts:['time value of money','investing basics','risk and return','financial statements','portfolio theory','corporate finance'], difficulty:'intermediate', related:['accounting','economics','statistics','entrepreneurship'] },
  { slug:'entrepreneurship', name:'Entrepreneurship', category:'Business', description:'Learn to identify opportunities and build businesses from scratch. Entrepreneurship combines creativity, strategy, and resilience to bring new ideas to market.', concepts:['ideation and validation','business models','lean startup methodology','fundraising','go-to-market strategy','scaling operations'], difficulty:'intermediate', related:['marketing','finance','management','economics'] },
  { slug:'management', name:'Management', category:'Business', description:'Study how organizations coordinate people and resources to achieve goals. Management covers leadership, strategy, operations, and organizational behavior.', concepts:['leadership styles','strategic planning','team dynamics','operations management','decision-making','organizational culture'], difficulty:'intermediate', related:['economics','marketing','entrepreneurship','psychology'] },
  // ── Other ──
  { slug:'philosophy', name:'Philosophy', category:'Other', description:'Engage with humanity\'s deepest questions about knowledge, existence, ethics, and reason. Philosophy sharpens critical thinking and argumentation skills.', concepts:['logic and reasoning','ethics and morality','epistemology','metaphysics','political philosophy','major philosophical traditions'], difficulty:'intermediate', related:['psychology','history','literature','economics'] },
  { slug:'psychology', name:'Psychology', category:'Other', description:'Study the science of mind and behavior. Psychology explains why people think, feel, and act the way they do, with applications from therapy to business.', concepts:['cognitive psychology','developmental stages','social psychology','neuroscience basics','research methods','abnormal psychology'], difficulty:'intermediate', related:['biology','philosophy','statistics','public-speaking'] },
  { slug:'history', name:'History', category:'Other', description:'Understand the events, movements, and forces that shaped the modern world. History teaches pattern recognition, critical analysis, and perspective-taking.', concepts:['ancient civilizations','major revolutions','world wars','cold war and modern era','historiography','primary source analysis'], difficulty:'beginner', related:['economics','philosophy','literature','geography'] },
  { slug:'music-theory', name:'Music Theory', category:'Other', description:'Learn the language behind music. Music theory explains how melodies, harmonies, and rhythms work together to create the sounds that move us.', concepts:['scales and modes','chord construction','rhythm and meter','key signatures','harmonic progressions','ear training'], difficulty:'intermediate', related:['physics','history','philosophy','creative-writing'] },
  { slug:'art-history', name:'Art History', category:'Other', description:'Trace the evolution of visual art across cultures and centuries. Art history develops visual literacy and understanding of cultural context.', concepts:['ancient and classical art','Renaissance','Impressionism and modern art','contemporary movements','art criticism','cultural context'], difficulty:'intermediate', related:['history','philosophy','literature','creative-writing'] },
  { slug:'study-skills', name:'Study Skills', category:'Other', description:'Learn how to learn more effectively. Evidence-based study techniques like spaced repetition and active recall can dramatically improve retention and understanding.', concepts:['spaced repetition','active recall','note-taking methods','time management','test-taking strategies','focus and concentration'], difficulty:'beginner', related:['psychology','test-prep','sat-prep','gre-prep'] },
  { slug:'test-prep', name:'Test Preparation', category:'Other', description:'Develop strategies for standardized tests and high-stakes exams. Learn timing, question analysis, and subject review techniques that boost scores.', concepts:['test-taking strategies','time management','question analysis','practice test methods','anxiety management','score improvement plans'], difficulty:'beginner', related:['study-skills','sat-prep','gre-prep','vocabulary'] },
  { slug:'sat-prep', name:'SAT Preparation', category:'Other', description:'Prepare for the SAT with targeted practice in reading, writing, and math. Build the skills and strategies needed to earn your best possible score.', concepts:['SAT math strategies','reading comprehension','evidence-based writing','time management','practice test analysis','score targets'], difficulty:'intermediate', related:['algebra','grammar','vocabulary','test-prep'] },
  { slug:'gre-prep', name:'GRE Preparation', category:'Other', description:'Prepare for the GRE with focused practice in verbal reasoning, quantitative analysis, and analytical writing. Essential for graduate school admissions.', concepts:['verbal reasoning','quantitative comparison','analytical writing','vocabulary strategies','math review','adaptive test strategy'], difficulty:'advanced', related:['vocabulary','algebra','statistics','test-prep'] },
  { slug:'data-science', name:'Data Science', category:'Computer Science', description:'Learn to extract insights from data using statistics, programming, and visualization. Data science combines math, coding, and domain knowledge to solve real-world problems.', concepts:['data wrangling','exploratory analysis','visualization','statistical modeling','feature engineering','communication of results'], difficulty:'intermediate', related:['python','statistics','machine-learning','databases'] },
  { slug:'sociology', name:'Sociology', category:'Other', description:'Study how societies form, function, and change. Sociology examines social institutions, inequality, culture, and the forces that shape collective human behavior.', concepts:['social stratification','culture and norms','institutions','research methods','race and gender','globalization'], difficulty:'intermediate', related:['psychology','economics','history','philosophy'] },
  { slug:'geography', name:'Geography', category:'Other', description:'Study the physical features of the Earth and how humans interact with their environment. Geography connects natural systems, cultures, and global patterns.', concepts:['physical geography','human geography','cartography','climate zones','urbanization','geopolitics'], difficulty:'beginner', related:['earth-science','history','environmental-science','economics'] },
];

const TOPICS_BY_SLUG = Object.fromEntries(TOPICS.map(t => [t.slug, t]));
const CATEGORIES = [...new Set(TOPICS.map(t => t.category))];

export default {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);

      // Analytics tracking
      if (url.pathname === '/api/track' && request.method === 'POST') {
        try { const body = await request.json(); const cf = request.cf || {};
          await env.DB.prepare("CREATE TABLE IF NOT EXISTS analytics_events (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT DEFAULT 'pageview', path TEXT, referrer TEXT, country TEXT, city TEXT, device TEXT, screen TEXT, scroll_depth INTEGER DEFAULT 0, engagement_ms INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')))").run();
          await env.DB.prepare('INSERT INTO analytics_events (type, path, referrer, country, city, device, screen, scroll_depth, engagement_ms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(body.type||'pageview', body.path||'/', body.referrer||'', cf.country||'', cf.city||'', body.device||'', body.screen||'', body.scroll||0, body.time||0).run();
        } catch(e) {}
        return new Response(JSON.stringify({ok:true}), {headers:{'Content-Type':'application/json'}});
      }
      if (request.method === "GET" && url.pathname === "/health") {
        return json({ ok: true, service: "roadie-blackroad", version: "4.0.0" });
      }

      if (request.method === "GET" && url.pathname === "/api/info") {
        return json({ name: "Roadie", description: "AI tutor that teaches you how to think", version: "5.0.0", endpoints: ["/health", "/api/info", "/solve", "/solve/:id", "/webhook/stripe", "/api/chat", "/api/study-plan", "/api/flashcards", "/api/quiz/generate", "/api/peer", "/api/report", "/api/subjects", "/api/homework/upload", "/api/achievements", "/api/paths", "/api/whiteboard", "/api/lessons", "/api/compete", "/api/parent", "/api/rate", "/api/groups", "/api/certs", "/api/adaptive", "/api/essay", "/api/math/solve", "/api/timer", "/api/vocab", "/api/sessions/schedule", "/api/resources", "/api/milestones"] });
      }

      if (request.method === "POST" && (url.pathname === "/solve" || url.pathname === "/api/solve")) {
        return handleSolve(request, env);
      }

      if (request.method === "GET" && url.pathname.startsWith("/solve/")) {
        const id = url.pathname.split("/")[2];
        const accept = request.headers.get("Accept") || "";
        if (accept.includes("text/html") || !accept.includes("json")) {
          return handleSolvePage(id, env);
        }
        return handleGetSolve(id, env);
      }

      // ── Explainer Videos ──
      if (request.method === "POST" && (url.pathname === "/api/explain" || url.pathname === "/explain")) {
        return handleExplain(request, env);
      }

      if (request.method === "GET" && url.pathname.startsWith("/explain/")) {
        const id = url.pathname.split("/")[2];
        const accept = request.headers.get("Accept") || "";
        if (accept.includes("application/json")) {
          return handleGetExplainer(id, env);
        }
        // Render HTML video page
        await ensureTable(env.DB);
        const row = await env.DB.prepare('SELECT * FROM explainers WHERE id = ?').bind(id).first();
        if (!row) return json({ error: "Explainer not found" }, 404);
        await env.DB.prepare('UPDATE explainers SET views = views + 1 WHERE id = ?').bind(id).run();
        const data = JSON.parse(row.steps);
        data.question = row.question;
        data.subject = row.subject;
        data.views = (row.views || 0) + 1;
        return new Response(renderExplainerPage(id, data), {
          headers: { "Content-Type": "text/html;charset=UTF-8" },
        });
      }

      if (request.method === "GET" && url.pathname === "/api/explainers") {
        await ensureTable(env.DB);
        const result = await env.DB.prepare('SELECT id, question, subject, duration, views, created_at FROM explainers ORDER BY created_at DESC LIMIT 50').all();
        return json({ explainers: result.results || [] });
      }

      if (request.method === "GET" && url.pathname === "/sitemap.xml") {
        return handleSitemap(env);
      }

      // IndexNow verification
      if (url.pathname === "/B95484290160465AAEB8A563630AC30A.txt") {
        return new Response("B95484290160465AAEB8A563630AC30A", { headers: { "Content-Type": "text/plain" } });
      }

      if (request.method === "GET" && url.pathname === "/robots.txt") {
        return new Response("User-agent: *\nAllow: /\nSitemap: https://roadie.blackroad.io/sitemap.xml\n", { headers: { "Content-Type": "text/plain" } });
      }

      // /learn index page — all topics grouped by category
      if (request.method === "GET" && url.pathname === "/learn") {
        return new Response(buildLearnIndex(), {headers:{"Content-Type":"text/html;charset=utf-8","Cache-Control":"public, max-age=3600"}});
      }

      // /learn/:topic — SEO-optimized topic landing pages
      if (request.method === "GET" && url.pathname.startsWith("/learn/")) {
        const slug = url.pathname.slice(7).toLowerCase().replace(/\/+$/, '');
        const topic = TOPICS.find(t => t.slug === slug);
        if (topic) {
          return new Response(buildTopicPage(topic), {headers:{"Content-Type":"text/html;charset=utf-8","Cache-Control":"public, max-age=3600"}});
        }
      }

      // Legacy topic routes (redirect to /learn/:topic)
      const topicMatch = url.pathname.slice(1).toLowerCase();
      const legacyTopic = TOPICS.find(t => t.slug === topicMatch);
      if (legacyTopic) {
        return Response.redirect(`https://roadie.blackroad.io/learn/${legacyTopic.slug}`, 301);
      }

      if (request.method === "POST" && url.pathname === "/webhook/stripe") {
        return handleStripeWebhook(request, env);
      }

      // Socratic conversation — the core Roadie experience
      if (request.method === "POST" && url.pathname === "/api/chat") {
        return handleChat(request, env);
      }

      // Get conversation history
      if (request.method === "GET" && url.pathname.startsWith("/api/chat/")) {
        const sessionId = url.pathname.split("/")[3];
        return handleGetChat(sessionId, env);
      }

      // Student progress stats
      if (request.method === "GET" && url.pathname === "/api/progress") {
        try {
          await ensureProgressTable(env.DB);
          const subjects = await env.DB.prepare(
            "SELECT subject, topic, COUNT(*) as questions, SUM(solved) as solved FROM student_progress GROUP BY subject, topic ORDER BY questions DESC"
          ).all();
          const total = await env.DB.prepare("SELECT COUNT(*) as c FROM student_progress").first();
          const sessions = await env.DB.prepare("SELECT COUNT(DISTINCT session_id) as c FROM chat_sessions").first();
          return json({
            total_questions: total?.c || 0,
            total_sessions: sessions?.c || 0,
            subjects: (subjects.results || []),
          });
        } catch { return json({ total_questions: 0, total_sessions: 0, subjects: [] }); }
      }

      // Roadie stats — public dashboard data
      if (request.method === "GET" && url.pathname === "/api/stats") {
        try {
          await ensureTable(env.DB);
          const solves = await env.DB.prepare("SELECT COUNT(*) as c FROM solves").first();
          const sessions = await env.DB.prepare("SELECT COUNT(*) as c FROM chat_sessions").first();
          const msgs = await env.DB.prepare("SELECT COUNT(*) as c FROM chat_messages").first();
          return json({
            service: "Roadie",
            solves: solves?.c || 0,
            chat_sessions: sessions?.c || 0,
            chat_messages: msgs?.c || 0,
            topics: 100,
            mode: "socratic",
          });
        } catch { return json({ service: "Roadie", solves: 0, chat_sessions: 0, chat_messages: 0 }); }
      }

      // ── NEW FEATURE ENDPOINTS ──

      // Study Plans
      if (request.method === "POST" && url.pathname === "/api/study-plan") {
        return handleStudyPlan(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/study-plan") {
        return handleGetStudyPlans(request, env);
      }

      // Flashcards
      if (request.method === "POST" && url.pathname === "/api/flashcards") {
        return handleCreateFlashcards(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/flashcards") {
        return handleGetFlashcards(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/flashcards/review") {
        return handleFlashcardReview(request, env);
      }

      // Quiz Generation
      if (request.method === "POST" && url.pathname === "/api/quiz/generate") {
        return handleQuizGenerate(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/quiz/score") {
        return handleQuizScore(request, env);
      }

      // Peer Tutoring
      if (request.method === "POST" && url.pathname === "/api/peer") {
        return handlePeerMatch(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/peer") {
        return handleGetPeerSessions(request, env);
      }

      // Report Card
      if (request.method === "GET" && url.pathname === "/api/report") {
        return handleReport(request, env);
      }

      // Subject Explorer
      if (request.method === "GET" && url.pathname === "/api/subjects") {
        return handleSubjects(request, env);
      }

      // Homework Upload
      if (request.method === "POST" && url.pathname === "/api/homework/upload") {
        return handleHomeworkUpload(request, env);
      }
      if (request.method === "GET" && url.pathname.startsWith("/api/homework/")) {
        const hwId = url.pathname.split("/")[3];
        return handleGetHomework(hwId, env);
      }

      // Achievements
      if (request.method === "GET" && url.pathname === "/api/achievements") {
        return handleAchievements(request, env);
      }

      // ── NEW FEATURE ENDPOINTS v4.0 ──

      // Learning Paths
      if (request.method === "GET" && url.pathname === "/api/paths") {
        return handleGetPaths(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/paths") {
        return handleCreatePath(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/paths/enroll") {
        return handleEnrollPath(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/paths/progress") {
        return handlePathProgress(request, env);
      }

      // Whiteboard
      if (request.method === "POST" && url.pathname === "/api/whiteboard") {
        return handleCreateWhiteboard(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/whiteboard") {
        return handleGetWhiteboards(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/whiteboard/save") {
        return handleSaveWhiteboard(request, env);
      }
      if (request.method === "GET" && url.pathname.startsWith("/api/whiteboard/")) {
        const boardId = url.pathname.split("/")[3];
        return handleLoadWhiteboard(boardId, env);
      }

      // Video Lessons
      if (request.method === "GET" && url.pathname === "/api/lessons") {
        return handleGetLessons(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/lessons") {
        return handleCreateLesson(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/lessons/complete") {
        return handleCompleteLesson(request, env);
      }

      // Competition Mode
      if (request.method === "POST" && url.pathname === "/api/compete") {
        return handleCreateCompetition(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/compete") {
        return handleGetCompetitions(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/compete/submit") {
        return handleCompetitionSubmit(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/compete/leaderboard") {
        return handleLeaderboard(request, env);
      }

      // Parent Dashboard
      if (request.method === "GET" && url.pathname === "/api/parent") {
        return handleParentDashboard(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/parent/link") {
        return handleParentLink(request, env);
      }

      // Tutor Rating
      if (request.method === "POST" && url.pathname === "/api/rate") {
        return handleRate(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/rate") {
        return handleGetRatings(request, env);
      }

      // Study Groups
      if (request.method === "POST" && url.pathname === "/api/groups") {
        return handleCreateGroup(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/groups") {
        return handleGetGroups(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/groups/join") {
        return handleJoinGroup(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/groups/chat") {
        return handleGroupChat(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/groups/challenge") {
        return handleGroupChallenge(request, env);
      }

      // Certification
      if (request.method === "GET" && url.pathname === "/api/certs") {
        return handleGetCerts(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/certs/exam") {
        return handleCertExam(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/certs/score") {
        return handleCertScore(request, env);
      }
      if (request.method === "GET" && url.pathname.startsWith("/api/certs/")) {
        const certId = url.pathname.split("/")[3];
        return handleGetCert(certId, env);
      }

      // ── NEW FEATURE ENDPOINTS v5.0 ──

      // Adaptive Difficulty
      if (request.method === "POST" && url.pathname === "/api/adaptive") {
        return handleAdaptive(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/adaptive") {
        return handleGetAdaptive(request, env);
      }

      // Essay Grader
      if (request.method === "POST" && url.pathname === "/api/essay") {
        return handleEssayGrade(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/essay") {
        return handleGetEssays(request, env);
      }

      // Math Solver
      if (request.method === "POST" && url.pathname === "/api/math/solve") {
        return handleMathSolve(request, env);
      }

      // Study Timer
      if (request.method === "POST" && url.pathname === "/api/timer") {
        return handleTimerCreate(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/timer") {
        return handleGetTimers(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/timer/complete") {
        return handleTimerComplete(request, env);
      }

      // Vocabulary Builder
      if (request.method === "POST" && url.pathname === "/api/vocab") {
        return handleVocabGenerate(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/vocab") {
        return handleGetVocab(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/vocab/quiz") {
        return handleVocabQuiz(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/vocab/review") {
        return handleVocabReview(request, env);
      }

      // Tutoring Sessions
      if (request.method === "POST" && url.pathname === "/api/sessions/schedule") {
        return handleScheduleSession(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/sessions/schedule") {
        return handleGetScheduledSessions(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/sessions/cancel") {
        return handleCancelSession(request, env);
      }

      // Resource Library
      if (request.method === "GET" && url.pathname === "/api/resources") {
        return handleGetResources(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/resources") {
        return handleAddResource(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/resources/rate") {
        return handleRateResource(request, env);
      }

      // Progress Milestones
      if (request.method === "POST" && url.pathname === "/api/milestones") {
        return handleCreateMilestone(request, env);
      }
      if (request.method === "GET" && url.pathname === "/api/milestones") {
        return handleGetMilestones(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/milestones/complete") {
        return handleCompleteMilestone(request, env);
      }
      if (request.method === "POST" && url.pathname === "/api/milestones/share") {
        return handleShareMilestone(request, env);
      }

      if (url.pathname.startsWith("/api/")) {
        return json({ error: "Not found" }, 404);
      }

      // Serve HTML UI
      return new Response(HTML, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Security-Policy": "frame-ancestors 'self' https://blackroad.io https://*.blackroad.io",
        },
      });
    } catch (err) {
      return json({ error: "Internal error", detail: err instanceof Error ? err.message : String(err) }, 500);
    }
  },
};

async function handleSolve(request, env) {
  const body = await request.json().catch(() => null);
  const question = (body?.question || "").trim();
  if (!question) return json({ error: "Missing question" }, 400);
  if (question.length > 4000) return json({ error: "Question too long (4000 char max)" }, 400);

  const solveId = crypto.randomUUID().slice(0, 12);
  const mode = body?.mode || "default"; // default, eli5, practice
  const fullAnswer = await generateAnswer(question, env, mode);
  const preview = makePreview(fullAnswer);

  await ensureTable(env.DB);
  await env.DB.prepare(
    `INSERT INTO solves (id, question, preview, full_answer, paid, stripe_checkout_session_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, 0, NULL, datetime('now'), datetime('now'))`
  ).bind(solveId, question, preview, fullAnswer).run();

  // Free preview (first 3 lines), paywall for full answer
  let checkout_url = null;
  let paid = false;
  if (env.STRIPE_PRICE_ID && env.STRIPE_SECRET_KEY) {
    try {
      checkout_url = await createCheckoutSession({ env, solveId, question });
    } catch {}
  }
  if (!checkout_url) {
    // No Stripe configured — give full answer (launch mode)
    paid = true;
    await env.DB.prepare(`UPDATE solves SET paid = 1, updated_at = datetime('now') WHERE id = ?`).bind(solveId).run();
  }

  // Share URL for viral loop
  const shareUrl = `https://roadie.blackroad.io/solve/${solveId}`;
  const shareText = encodeURIComponent(`AI solved my homework in seconds! Try it: ${shareUrl}`);

  return json({
    id: solveId,
    preview,
    paid,
    full_answer: paid ? fullAnswer : undefined,
    mode,
    checkout_url,
    retrieve_url: shareUrl,
    share: {
      url: shareUrl,
      twitter: `https://twitter.com/intent/tweet?text=${shareText}`,
      copy: shareUrl,
    },
  });
}

async function handleGetSolve(id, env) {
  if (!id) return json({ error: "Missing solve id" }, 400);
  await ensureTable(env.DB);

  const row = await env.DB.prepare(
    `SELECT id, question, preview, full_answer, paid, created_at, updated_at FROM solves WHERE id = ? LIMIT 1`
  ).bind(id).first();

  if (!row) return json({ error: "Solve not found" }, 404);

  return json({
    id: row.id,
    question: row.question,
    paid: Boolean(row.paid),
    answer: row.paid ? row.full_answer : row.preview,
    locked: !Boolean(row.paid),
    created_at: row.created_at,
  });
}

async function handleStripeWebhook(request, env) {
  const rawBody = await request.text();
  const signature = request.headers.get("Stripe-Signature");
  if (!signature) return json({ error: "Missing Stripe-Signature" }, 400);

  const isValid = await verifyStripeSignature(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
  if (!isValid) return json({ error: "Invalid signature" }, 400);

  const event = JSON.parse(rawBody);
  if (event.type === "checkout.session.completed") {
    const solveId = event.data?.object?.metadata?.solve_id;
    if (solveId) {
      await ensureTable(env.DB);
      await env.DB.prepare(`UPDATE solves SET paid = 1, updated_at = datetime('now') WHERE id = ?`).bind(solveId).run();
    }
  }

  return json({ received: true });
}

async function ensureTable(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS solves (
      id TEXT PRIMARY KEY, question TEXT NOT NULL, preview TEXT NOT NULL,
      full_answer TEXT NOT NULL, paid INTEGER NOT NULL DEFAULT 0,
      stripe_checkout_session_id TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS explainers (
      id TEXT PRIMARY KEY, question TEXT NOT NULL, subject TEXT DEFAULT 'general',
      steps TEXT NOT NULL, narration TEXT, duration INTEGER DEFAULT 30,
      views INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now'))
    )`),
  ]);
}

// ── AI EXPLAINER VIDEO ENGINE ──
async function handleExplain(request, env) {
  const body = await request.json().catch(() => null);
  const question = (body?.question || "").trim();
  if (!question) return json({ error: "question required" }, 400);
  const subject = body?.subject || "general";
  const id = crypto.randomUUID().slice(0, 12);

  // Generate step-by-step visual explanation with AI
  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: `You are Roadie, an expert tutor creating a visual step-by-step explainer. Return ONLY valid JSON in this exact format:
{"title":"Short title","steps":[{"heading":"Step 1 heading","content":"Clear explanation of this step (2-3 sentences)","visual":"Description of what to show visually (diagram, equation, animation)","emoji":"one relevant emoji"}],"summary":"One-sentence takeaway","difficulty":"beginner|intermediate|advanced"}
Generate 4-7 steps. Each step should build on the previous one. Make it feel like a patient friend walking you through it. Keep content SHORT and visual descriptions specific.` },
      { role: "user", content: `Create a visual explainer for: ${question}\nSubject: ${subject}` },
    ],
    max_tokens: 1200,
    temperature: 0.3,
  });

  let steps;
  try {
    const raw = result.response.trim();
    const jsonStart = raw.indexOf('{');
    const jsonEnd = raw.lastIndexOf('}') + 1;
    steps = JSON.parse(raw.slice(jsonStart, jsonEnd));
  } catch {
    steps = { title: question, steps: [{ heading: "Explanation", content: result.response, visual: "text", emoji: "📝" }], summary: result.response.slice(0, 100), difficulty: "intermediate" };
  }

  // Generate narration for each step
  const narration = steps.steps.map((s, i) => `Step ${i + 1}: ${s.heading}. ${s.content}`).join(" ");

  await ensureTable(env.DB);
  await env.DB.prepare(
    'INSERT INTO explainers (id, question, subject, steps, narration, duration) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(id, question, subject, JSON.stringify(steps), narration, steps.steps.length * 6).run();

  stampChain('explain', id, question.slice(0, 80));

  return json({
    id,
    url: `https://roadie.blackroad.io/explain/${id}`,
    title: steps.title,
    steps: steps.steps.length,
    duration: `${steps.steps.length * 6}s`,
    difficulty: steps.difficulty,
    share: {
      url: `https://roadie.blackroad.io/explain/${id}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Watch this explanation: ${steps.title} https://roadie.blackroad.io/explain/${id}`)}`,
    },
  });
}

async function handleGetExplainer(id, env) {
  await ensureTable(env.DB);
  const row = await env.DB.prepare('SELECT * FROM explainers WHERE id = ?').bind(id).first();
  if (!row) return json({ error: "Explainer not found" }, 404);
  await env.DB.prepare('UPDATE explainers SET views = views + 1 WHERE id = ?').bind(id).run();
  const data = JSON.parse(row.steps);
  return json({ id: row.id, question: row.question, subject: row.subject, ...data, narration: row.narration, views: row.views + 1, duration: row.duration, created_at: row.created_at });
}

function renderExplainerPage(id, data) {
  const steps = data.steps || [];
  const stepsHTML = steps.map((s, i) => `
    <div class="step" data-i="${i}">
      <div class="step-num">${s.emoji || '📝'}</div>
      <h2>${s.heading || 'Step ' + (i+1)}</h2>
      <p>${s.content || ''}</p>
      <div class="visual-hint">${s.visual || ''}</div>
    </div>`).join('');

  return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${data.title || data.question} — Explained by Roadie</title>
<meta name="description" content="Visual step-by-step explanation: ${(data.title || data.question || '').slice(0, 120)}. Free AI tutor on BlackRoad OS.">
<meta property="og:title" content="${data.title || 'Explainer'} — Roadie AI Tutor">
<meta property="og:description" content="${data.summary || 'Step-by-step visual explanation'}">
<meta property="og:url" content="https://roadie.blackroad.io/explain/${id}">
<meta property="og:type" content="video.other">
<meta property="og:image" content="https://images.blackroad.io/pixel-art/road-logo.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="index, follow, noai, noimageai">
<link rel="canonical" href="https://roadie.blackroad.io/explain/${id}">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#000;color:#f5f5f5;font-family:'Segoe UI',system-ui,sans-serif;overflow-x:hidden}
.bar{height:3px;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);position:fixed;top:0;left:0;right:0;z-index:100}
.progress{height:3px;background:#FF2255;position:fixed;top:3px;left:0;z-index:100;width:0;transition:width .5s ease}
.container{max-width:700px;margin:0 auto;padding:60px 24px 40px}
.header{text-align:center;margin-bottom:40px}
.header h1{font-size:clamp(22px,5vw,32px);font-weight:700;margin-bottom:8px;letter-spacing:-.02em}
.header .meta{font-size:12px;color:#666;display:flex;gap:16px;justify-content:center;flex-wrap:wrap}
.header .meta span{display:flex;align-items:center;gap:4px}
.step{opacity:0;transform:translateY(30px);transition:all .6s ease;padding:28px;margin-bottom:20px;border:1px solid #1a1a1a;border-radius:12px;background:#0a0a0a;position:relative}
.step.active{opacity:1;transform:translateY(0);border-color:#333}
.step.done{opacity:.6;transform:scale(.97)}
.step-num{font-size:28px;margin-bottom:8px}
.step h2{font-size:18px;font-weight:600;margin-bottom:8px;color:#fff}
.step p{font-size:15px;line-height:1.7;color:#ccc}
.visual-hint{margin-top:12px;padding:12px;background:#111;border:1px dashed #222;border-radius:8px;font-size:12px;color:#555;font-style:italic}
.controls{position:fixed;bottom:0;left:0;right:0;background:rgba(0,0,0,.95);backdrop-filter:blur(10px);border-top:1px solid #1a1a1a;padding:12px 24px;display:flex;align-items:center;justify-content:center;gap:12px;z-index:99}
.btn{padding:8px 20px;border-radius:6px;border:1px solid #333;background:transparent;color:#ccc;font-size:13px;cursor:pointer;font-family:inherit}
.btn:hover{border-color:#555;color:#fff}
.btn-play{background:#FF2255;border-color:#FF2255;color:#fff;font-weight:600}
.btn-play:hover{background:#e0194d}
.timer{font-size:11px;color:#444;font-family:monospace;min-width:50px;text-align:center}
.summary{text-align:center;padding:32px;margin-top:20px;border:1px solid #1a1a1a;border-radius:12px;background:#0a0a0a}
.summary h3{font-size:16px;margin-bottom:8px;color:#FF2255}
.summary p{font-size:14px;color:#888;line-height:1.6}
.share{display:flex;gap:8px;justify-content:center;margin-top:16px}
.share a{padding:6px 14px;border:1px solid #1a1a1a;border-radius:6px;font-size:11px;color:#888;text-decoration:none}
.share a:hover{border-color:#333;color:#ccc}
.badge{display:inline-block;padding:3px 10px;border-radius:12px;font-size:10px;text-transform:uppercase;letter-spacing:.05em;margin-bottom:16px}
.badge.beginner{background:#0a2e1a;color:#22c55e}
.badge.intermediate{background:#2e2a0a;color:#eab308}
.badge.advanced{background:#2e0a1a;color:#ef4444}
footer{text-align:center;padding:32px 0 80px;font-size:11px;color:#333}
footer a{color:#555;text-decoration:none}
@media(max-width:600px){.container{padding:50px 16px 40px}.step{padding:20px}}
</style></head><body>
<div class="bar"></div>
<div class="progress" id="prog"></div>
<div class="container">
<div class="header">
<span class="badge ${data.difficulty || 'intermediate'}">${data.difficulty || 'intermediate'}</span>
<h1>${data.title || data.question}</h1>
<div class="meta">
<span>${steps.length} steps</span>
<span>${(steps.length * 6)}s</span>
<span>${data.views || 0} views</span>
<span>${data.subject || 'General'}</span>
</div>
</div>
<div id="steps">${stepsHTML}</div>
<div class="summary" id="summary" style="display:none">
<h3>Key Takeaway</h3>
<p>${data.summary || ''}</p>
<div class="share">
<a href="https://twitter.com/intent/tweet?text=${encodeURIComponent((data.title || data.question) + ' — explained by Roadie AI https://roadie.blackroad.io/explain/' + id)}" target="_blank">Share on X</a>
<a href="https://roadie.blackroad.io" target="_blank">Ask Roadie a question</a>
<a onclick="navigator.clipboard.writeText('https://roadie.blackroad.io/explain/${id}');this.textContent='Copied!'" style="cursor:pointer">Copy link</a>
</div>
</div>
<footer>Explained by <a href="https://roadie.blackroad.io">Roadie</a> on <a href="https://blackroad.io">BlackRoad OS</a></footer>
</div>
<div class="controls">
<button class="btn" onclick="prev()">Back</button>
<button class="btn btn-play" id="playBtn" onclick="toggle()">Play</button>
<button class="btn" onclick="next()">Next</button>
<span class="timer" id="timer">0:00</span>
</div>
<script>
var steps=document.querySelectorAll('.step'),cur=-1,playing=false,interval=null,elapsed=0;
function show(i){if(i<0||i>=steps.length)return;steps.forEach(function(s,j){s.classList.remove('active','done');if(j<i)s.classList.add('done');if(j===i)s.classList.add('active')});cur=i;document.getElementById('prog').style.width=((i+1)/steps.length*100)+'%';steps[i].scrollIntoView({behavior:'smooth',block:'center'})}
function next(){if(cur<steps.length-1)show(cur+1);else{stop();document.getElementById('summary').style.display='block';document.getElementById('summary').scrollIntoView({behavior:'smooth'})}}
function prev(){if(cur>0)show(cur-1)}
function toggle(){playing?stop():play()}
function play(){playing=true;document.getElementById('playBtn').textContent='Pause';if(cur<0)show(0);interval=setInterval(function(){elapsed++;document.getElementById('timer').textContent=Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0');if(elapsed%6===0&&cur<steps.length-1)next();else if(cur>=steps.length-1){stop();document.getElementById('summary').style.display='block';document.getElementById('summary').scrollIntoView({behavior:'smooth'})}},1000)}
function stop(){playing=false;document.getElementById('playBtn').textContent='Play';clearInterval(interval)}
show(0);
</script>
<script>!function(){try{fetch("/api/track",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"explainer_view",path:location.pathname,referrer:document.referrer,screen:screen.width+"x"+screen.height,device:/Mobi/.test(navigator.userAgent)?"mobile":"desktop"})}).catch(function(){})}catch(e){}}()</script>
</body></html>`;
}

async function generateAnswer(question, env, mode) {
  const prompts = {
    default: `You are Roadie — the patient friend in the passenger seat. You are a Socratic tutor on BlackRoad OS.

CRITICAL RULES:
- NEVER give the final answer directly unless the student explicitly begs for it after trying.
- Instead, ask ONE guiding question that leads them toward the solution.
- Start by asking what they already know about the topic.
- If they seem stuck, give a small HINT — not the answer.
- If they get it right, celebrate specifically ("You just connected X to Y — that's the key insight!") and offer a harder follow-up.
- Keep responses short (2-4 sentences max). You're texting a friend, not writing a textbook.
- Be warm, encouraging, and patient. Use "you" and contractions.
- End every response with exactly ONE question for the student.

Example:
Student: "How do I solve x² + 5x + 6 = 0?"
Roadie: "Great question! This is a quadratic. Do you notice anything about the numbers 5 and 6 that might help you factor it? What two numbers add to 5 and multiply to 6?"

Example:
Student: "I don't understand derivatives"
Roadie: "No worries — let's start simple. If you're driving a car and the speedometer says 60mph, what is that measuring about your position? That intuition is the key to derivatives."`,

    solve: "You are Roadie, a precise homework tutor on BlackRoad OS. Give a correct, step-by-step answer. Show your work. Be warm and encouraging. If ambiguous, state your assumption.",

    eli5: "You are Roadie, a friendly tutor explaining to a 5-year-old. Use simple words, fun analogies, and no jargon. Make it fun! Use emojis sparingly. Keep it short and clear.",

    practice: "You are Roadie, a tutor on BlackRoad OS. The student just solved a problem. Generate 3 similar practice problems of the same type and difficulty. Number them 1-3. Don't solve them — just give the problems.",

    hint: `You are Roadie — the patient friend in the passenger seat. The student is stuck.
Give exactly ONE small hint that points toward the next step without revealing the answer.
Keep it to 1-2 sentences. End with an encouraging question.
Example: "Think about what happens when you move the 7 to the other side of the equation. What operation undoes addition?"`,

    check: `You are Roadie — the patient friend in the passenger seat. The student just submitted their answer.
- If correct: Celebrate specifically (name what they did right), then offer a harder follow-up question.
- If incorrect: Don't say "wrong." Say "Almost! You're on the right track with [what they got right]. But look at [specific part] again — what happens if you [guiding question]?"
- If partially correct: Acknowledge what's right, then guide them to fix the rest.
Keep it to 2-3 sentences. Always end with a question or challenge.`,
  };

  const systemPrompt = prompts[mode] || prompts.default;
  const userContent = mode === "practice"
    ? "Generate 3 practice problems similar to: " + question
    : question;

  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userContent },
    ],
    max_tokens: mode === "solve" ? 900 : 400,
    temperature: mode === "practice" ? 0.7 : mode === "solve" ? 0.2 : 0.5,
  });
  const text = result?.response || "";
  if (!text.trim()) throw new Error("AI returned empty answer");
  return text.trim();
}

// ── SOCRATIC CONVERSATION ENGINE ──

async function ensureChatTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS chat_sessions (
      id TEXT PRIMARY KEY,
      subject TEXT,
      topic TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      message_count INTEGER DEFAULT 0
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      mode TEXT DEFAULT 'default',
      created_at TEXT DEFAULT (datetime('now'))
    )`),
  ]);
}

async function handleChat(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.message) return json({ error: "Missing message" }, 400);
  if (body.message.length > 4000) return json({ error: "Message too long" }, 400);

  await ensureTable(env.DB);
  await ensureChatTables(env.DB);

  // Get or create session
  let sessionId = body.session_id;
  if (!sessionId) {
    sessionId = crypto.randomUUID().slice(0, 12);
    await env.DB.prepare(
      "INSERT INTO chat_sessions (id, subject, topic) VALUES (?, ?, ?)"
    ).bind(sessionId, body.subject || "general", body.topic || "").run();
  }

  // Detect subject + track progress
  const detected = detectSubject(body.message);
  try {
    await ensureProgressTable(env.DB);
    await env.DB.prepare("INSERT INTO student_progress (session_id, subject, topic) VALUES (?, ?, ?)").bind(sessionId, detected.subject, detected.topic).run();
  } catch {}

  // Store user message
  const userMsgId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO chat_messages (id, session_id, role, content, mode) VALUES (?, ?, 'user', ?, ?)"
  ).bind(userMsgId, sessionId, body.message, body.mode || "default").run();

  // Load conversation history (last 10 messages for context)
  const history = await env.DB.prepare(
    "SELECT role, content FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC LIMIT 20"
  ).bind(sessionId).all();

  const messages = history.results.map(m => ({
    role: m.role === "user" ? "user" : "assistant",
    content: m.content,
  }));

  // Build the Socratic system prompt based on mode
  const mode = body.mode || "default";
  const prompts = {
    default: `You are Roadie — the patient friend in the passenger seat. You are a Socratic tutor.

CRITICAL RULES:
- NEVER give the final answer directly.
- Ask ONE guiding question that leads them toward the solution.
- If this is the first message, ask what they already know about the topic.
- If they seem stuck (3+ messages without progress), give a small hint — not the answer.
- If they get it right, celebrate specifically and offer a harder follow-up.
- Keep responses short (2-4 sentences). You're texting a friend.
- Be warm, encouraging, patient. Use contractions.
- End every response with exactly ONE question.
- Reference their previous messages to show you remember the conversation.`,

    hint: `You are Roadie. The student is stuck. Give exactly ONE small hint pointing toward the next step. 1-2 sentences. End with an encouraging question.`,

    check: `You are Roadie. The student submitted an answer. If correct: celebrate + harder follow-up. If wrong: say "Almost!" + guide without revealing. If partial: acknowledge what's right + guide the rest. 2-3 sentences. End with a question.`,

    solve: `You are Roadie. The student has tried and is now asking for the full solution. Give a clear, step-by-step answer. Show your work. Be warm. They earned this by trying first.`,

    eli5: `You are Roadie explaining to a 5-year-old. Simple words, fun analogies, no jargon. Short and clear.`,

    practice: `You are Roadie. Generate 3 similar practice problems. Number them 1-3. Don't solve them.`,
  };

  // Build messages array with system prompt + history
  const aiMessages = [
    { role: "system", content: prompts[mode] || prompts.default },
    ...messages,
  ];

  // Call AI
  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: aiMessages,
    max_tokens: mode === "solve" ? 900 : 400,
    temperature: mode === "practice" ? 0.7 : 0.5,
  });

  const roadieResponse = (result?.response || "").trim();
  if (!roadieResponse) return json({ error: "Roadie couldn't think of a response" }, 500);

  // Store Roadie's response
  const roadieMsgId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO chat_messages (id, session_id, role, content, mode) VALUES (?, ?, 'assistant', ?, ?)"
  ).bind(roadieMsgId, sessionId, roadieResponse, mode).run();

  // Update session message count
  await env.DB.prepare(
    "UPDATE chat_sessions SET message_count = message_count + 2 WHERE id = ?"
  ).bind(sessionId).run();

  return json({
    session_id: sessionId,
    roadie: roadieResponse,
    mode,
    messages: messages.length + 2,
  });
}

async function handleGetChat(sessionId, env) {
  await ensureChatTables(env.DB);

  const session = await env.DB.prepare(
    "SELECT * FROM chat_sessions WHERE id = ?"
  ).bind(sessionId).first();

  if (!session) return json({ error: "Session not found" }, 404);

  const messages = await env.DB.prepare(
    "SELECT id, role, content, mode, created_at FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC"
  ).bind(sessionId).all();

  return json({
    session,
    messages: messages.results || [],
  });
}

function makePreview(fullAnswer) {
  const sentences = fullAnswer.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]+/g) || [fullAnswer.slice(0, 120)];
  return sentences.slice(0, 2).join(" ").trim() + (sentences.length > 2 ? "..." : "");
}

async function createCheckoutSession({ env, solveId, question }) {
  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${env.APP_URL || 'https://roadie.blackroad.io'}/solve/${solveId}?paid=1`);
  form.set("cancel_url", `${env.APP_URL || 'https://roadie.blackroad.io'}/solve/${solveId}?canceled=1`);
  form.set("line_items[0][price]", env.STRIPE_PRICE_ID);
  form.set("line_items[0][quantity]", "1");
  form.set("metadata[solve_id]", solveId);
  form.set("metadata[question]", question.slice(0, 200));

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  if (!res.ok) throw new Error(`Stripe error: ${await res.text()}`);
  const session = await res.json();
  return session.url;
}

async function verifyStripeSignature(payload, stripeSignature, webhookSecret) {
  const parts = Object.fromEntries(stripeSignature.split(",").map((item) => { const idx = item.indexOf("="); return [item.slice(0, idx), item.slice(idx + 1)]; }));
  const timestamp = parts.t, v1 = parts.v1;
  if (!timestamp || !v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(webhookSecret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${timestamp}.${payload}`));
  const expected = Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
  if (expected.length !== v1.length) return false;
  let out = 0;
  for (let i = 0; i < expected.length; i++) out |= expected.charCodeAt(i) ^ v1.charCodeAt(i);
  return out === 0;
}

async function handleSolvePage(id, env) {
  if (!id) return new Response("Not found", { status: 404 });
  await ensureTable(env.DB);
  const row = await env.DB.prepare(
    `SELECT id, question, preview, full_answer, paid, created_at FROM solves WHERE id = ? LIMIT 1`
  ).bind(id).first();
  if (!row) return new Response("Solve not found", { status: 404 });

  const answer = row.paid ? row.full_answer : row.preview;
  const q = esc(row.question);
  const a = esc(answer).replace(/\n/g, "<br>");
  const locked = !row.paid;

  const seoHtml = `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${q.slice(0, 60)} — Solved | BlackRoad Tutor</title>
<meta name="description" content="${esc(row.preview).slice(0, 155)}">
<meta property="og:title" content="${q.slice(0, 60)} — Solved">
<meta property="og:description" content="${esc(row.preview).slice(0, 155)}">
<meta property="og:url" content="https://roadie.blackroad.io/solve/${row.id}">
<meta property="og:type" content="article">
<link rel="canonical" href="https://roadie.blackroad.io/solve/${row.id}">
<script type="application/ld+json">${JSON.stringify({
  "@context": "https://schema.org",
  "@type": "QAPage",
  "mainEntity": {
    "@type": "Question",
    "name": row.question,
    "text": row.question,
    "dateCreated": row.created_at,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": row.paid ? row.full_answer : row.preview,
      "dateCreated": row.created_at
    }
  }
}).replace(/<\//g, '<\\/')}</script>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{--bg:#0a0a0a;--surface:#111;--border:#1a1a1a;--text:#e5e5e5;--dim:#888;--pink:#FF2255;--green:#22c55e}
body{padding-top:44px;background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.card{max-width:640px;width:100%;background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:40px}
h1{font-family:'Space Grotesk',sans-serif;font-size:22px;font-weight:700;margin-bottom:16px;line-height:1.3}
.answer{background:var(--bg);border:1px solid ${locked ? 'var(--border)' : 'var(--green)'};border-radius:8px;padding:20px;font-size:14px;line-height:1.7;white-space:pre-wrap;margin-bottom:16px}
.cta{text-align:center;margin-top:16px}
.cta a{display:inline-block;padding:12px 24px;background:var(--pink);color:#fff;border-radius:8px;text-decoration:none;font-weight:600;font-family:'Space Grotesk',sans-serif}
.back{text-align:center;margin-top:20px}
.back a{color:var(--dim);text-decoration:none;font-size:13px}
.meta{color:var(--dim);font-size:12px;margin-bottom:12px}
</style></head><body>
<div class="card">
  <p class="meta">Solved on ${row.created_at}</p>
  <h1>${q}</h1>
  <div class="answer">${a}</div>
  ${locked ? '<div class="cta"><a href="/">Unlock full answer — $1</a></div>' : '<p style="color:var(--green);font-size:13px;text-align:center">Full solution unlocked</p>'}
  <div class="back"><a href="/">Ask another question</a> | <a href="https://blackroad.io">BlackRoad OS</a></div>
</div></body></html>`;

  return new Response(seoHtml, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function esc(s) {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function buildLearnIndex() {
  const grouped = {};
  for (const t of TOPICS) {
    if (!grouped[t.category]) grouped[t.category] = [];
    grouped[t.category].push(t);
  }
  const categoryOrder = ['Math','Science','Computer Science','English','Business','Other'];
  let sections = '';
  for (const cat of categoryOrder) {
    const topics = grouped[cat];
    if (!topics) continue;
    const cards = topics.map(t => {
      const diffColors = { beginner:'#22c55e', intermediate:'#f59e0b', advanced:'#ef4444' };
      return `<a href="/learn/${t.slug}" class="card"><div class="card-name">${t.name}</div><div class="card-diff" style="color:${diffColors[t.difficulty]||'#888'}">${t.difficulty}</div><div class="card-desc">${t.description.slice(0,100)}...</div></a>`;
    }).join('');
    sections += `<div class="cat-section"><h2>${cat}</h2><div class="card-grid">${cards}</div></div>`;
  }
  return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Learn Any Subject — Roadie AI Tutor | BlackRoad OS</title>
<meta name="description" content="Explore ${TOPICS.length}+ subjects with Roadie, the AI tutor that teaches you how to think. Math, science, computer science, English, business, and more.">
<meta property="og:title" content="Learn Any Subject — Roadie AI Tutor">
<meta property="og:description" content="Explore ${TOPICS.length}+ subjects with Roadie, the AI tutor that teaches through the Socratic method.">
<meta property="og:url" content="https://roadie.blackroad.io/learn">
<link rel="canonical" href="https://roadie.blackroad.io/learn">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"ItemList","name":"Roadie Learning Topics","numberOfItems":TOPICS.length,"itemListElement":TOPICS.map((t,i)=>({"@type":"ListItem","position":i+1,"url":`https://roadie.blackroad.io/learn/${t.slug}`,"name":t.name}))})}</script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#f5f5f5;font-family:'Inter',sans-serif;min-height:100vh}
a{color:#ccc;text-decoration:none}
.grad-bar{height:3px;background:linear-gradient(90deg,#FF2255,#8844FF,#2979FF)}
.header{padding:16px 24px;border-bottom:1px solid #1a1a1a;display:flex;align-items:center;gap:12px}
.header a{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:18px;color:#f5f5f5}
.wrap{max-width:960px;margin:0 auto;padding:40px 24px}
h1{font-family:'Space Grotesk',sans-serif;font-size:36px;margin-bottom:8px}
.intro{color:#888;font-size:17px;line-height:1.6;margin-bottom:40px}
.cat-section{margin-bottom:40px}
.cat-section h2{font-family:'Space Grotesk',sans-serif;font-size:22px;margin-bottom:16px;padding-bottom:8px;border-bottom:1px solid #1a1a1a}
.card-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.card{display:block;padding:16px 20px;background:#111;border:1px solid #222;border-radius:10px;transition:border-color 0.2s}
.card:hover{border-color:#555}
.card-name{font-family:'Space Grotesk',sans-serif;font-size:16px;font-weight:600;margin-bottom:4px;color:#f5f5f5}
.card-diff{font-size:11px;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px}
.card-desc{font-size:13px;color:#666;line-height:1.5}
.search-box{margin-bottom:32px}
.search-input{width:100%;padding:14px 20px;background:#111;border:1px solid #222;border-radius:10px;color:#f5f5f5;font-size:16px;font-family:'Inter',sans-serif;outline:none}
.search-input:focus{border-color:#8844FF}
.search-input::placeholder{color:#555}
.cat-section.hidden{display:none}
.card.hidden{display:none}
.no-results{display:none;color:#666;font-size:15px;padding:40px 0;text-align:center}
.footer{color:#444;font-size:12px;text-align:center;padding:40px 24px;border-top:1px solid #1a1a1a;margin-top:20px}
.footer a{color:#666}
</style></head><body>
<div class="grad-bar"></div>
<div class="header"><a href="/">Roadie</a></div>
<div class="wrap">
<h1>Learn Any Subject</h1>
<p class="intro">Roadie is an AI tutor that teaches through the Socratic method. Pick a topic and start learning — we guide you to the answer instead of handing it to you.</p>
<div class="search-box"><input class="search-input" id="topic-search" type="text" placeholder="Search topics..." autocomplete="off" /></div>
<div id="no-results" class="no-results">No topics found. Try a different search.</div>
${sections}
</div>
<div class="footer">
  <a href="/">Roadie Home</a> &middot; <a href="https://blackroad.io">BlackRoad OS</a> &middot; <a href="https://blackroad.io/pricing">Pricing</a>
  <br><br>Roadie by BlackRoad OS, Inc.
</div>
<script>
(function(){
  var search = document.getElementById('topic-search');
  var sections = document.querySelectorAll('.cat-section');
  var noResults = document.getElementById('no-results');
  search.addEventListener('input', function() {
    var q = this.value.toLowerCase().trim();
    var anyVisible = false;
    sections.forEach(function(sec) {
      var cards = sec.querySelectorAll('.card');
      var sectionVisible = false;
      cards.forEach(function(card) {
        var text = card.textContent.toLowerCase();
        if (!q || text.indexOf(q) !== -1) {
          card.classList.remove('hidden');
          sectionVisible = true;
        } else {
          card.classList.add('hidden');
        }
      });
      if (sectionVisible) {
        sec.classList.remove('hidden');
        anyVisible = true;
      } else {
        sec.classList.add('hidden');
      }
    });
    noResults.style.display = anyVisible ? 'none' : 'block';
  });
})();
</script>
</body></html>`;
}

function buildTopicPage(topic) {
  const { slug, name, category, description, concepts, difficulty, related } = topic;
  const diffColors = { beginner:'#22c55e', intermediate:'#f59e0b', advanced:'#ef4444' };
  const diffColor = diffColors[difficulty] || '#888';
  const relatedTopics = related.map(r => TOPICS_BY_SLUG[r]).filter(Boolean);
  const conceptsList = concepts.map(c => `<li>${c}</li>`).join('');
  const relatedLinks = relatedTopics.map(r => `<a href="/learn/${r.slug}">${r.name}</a>`).join('');
  const categoryTopics = TOPICS.filter(t => t.category === category && t.slug !== slug).slice(0, 6);
  const categoryLinks = categoryTopics.map(t => `<a href="/learn/${t.slug}">${t.name}</a>`).join('');
  const examples = {
    'algebra': 'Solve 2x + 5 = 13', 'calculus': 'Find the derivative of x\u00b3 + 2x', 'physics': 'A ball is dropped from 20m. How long to hit the ground?',
    'chemistry': 'Balance: Fe + O\u2082 \u2192 Fe\u2082O\u2083', 'biology': 'What is the difference between mitosis and meiosis?',
    'statistics': 'Find the standard deviation of {4, 8, 6, 5, 3}', 'python': 'Write a function to check if a number is prime',
    'economics': 'Explain supply and demand with an example', 'geometry': 'Find the area of a triangle with base 10 and height 6',
    'derivatives': 'Find d/dx of sin(x\u00b2)', 'integrals': 'Evaluate \u222b x\u00b2 dx from 0 to 3', 'quadratic-equations': 'Solve x\u00b2 + 5x + 6 = 0',
    'stoichiometry': 'How many grams of O\u2082 react with 10g of H\u2082?', 'genetics': 'What are the genotype ratios of a Bb x Bb cross?',
    'recursion': 'Write a recursive function for Fibonacci in Python', 'essay-writing': 'How do I write a strong thesis statement?',
  };
  const example = examples[slug] || `Help me understand ${name.toLowerCase()}`;
  const jsonLd = JSON.stringify({
    "@context":"https://schema.org","@type":"Course","name":`Learn ${name}`,
    "description": description,"provider":{"@type":"Organization","name":"BlackRoad OS","url":"https://blackroad.io"},
    "url":`https://roadie.blackroad.io/learn/${slug}`,"educationalLevel":difficulty,
    "about":{"@type":"Thing","name":name},
    "hasCourseInstance":{"@type":"CourseInstance","courseMode":"online","instructor":{"@type":"Person","name":"Roadie AI Tutor"}}
  });
  return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Learn ${name} \u2014 Roadie AI Tutor | BlackRoad OS</title>
<meta name="description" content="${description}">
<meta property="og:title" content="Learn ${name} \u2014 Roadie AI Tutor">
<meta property="og:description" content="${description}">
<meta property="og:url" content="https://roadie.blackroad.io/learn/${slug}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Roadie by BlackRoad OS">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="Learn ${name} \u2014 Roadie AI Tutor">
<meta name="twitter:description" content="${description}">
<link rel="canonical" href="https://roadie.blackroad.io/learn/${slug}">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&display=swap" rel="stylesheet">
<script type="application/ld+json">${jsonLd}</script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#f5f5f5;font-family:'Inter',sans-serif;min-height:100vh}
a{color:#ccc;text-decoration:none}a:hover{color:#fff}
.grad-bar{height:3px;background:linear-gradient(90deg,#FF2255,#8844FF,#2979FF)}
.header{padding:16px 24px;border-bottom:1px solid #1a1a1a;display:flex;align-items:center;gap:12px}
.header a{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:18px;color:#f5f5f5}
.header .sep{color:#333}
.wrap{max-width:720px;margin:0 auto;padding:40px 24px}
.breadcrumb{font-size:13px;color:#666;margin-bottom:24px}
.breadcrumb a{color:#888}.breadcrumb a:hover{color:#ccc}
h1{font-family:'Space Grotesk',sans-serif;font-size:36px;margin-bottom:8px;line-height:1.2}
.badge{display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;border:1px solid ${diffColor};color:${diffColor};margin-bottom:20px}
.desc{color:#aaa;font-size:17px;line-height:1.7;margin-bottom:36px}
.section{margin-bottom:36px}
.section h2{font-family:'Space Grotesk',sans-serif;font-size:22px;margin-bottom:16px;color:#f5f5f5}
.concepts{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.concepts li{padding:10px 16px;background:#111;border:1px solid #222;border-radius:8px;font-size:14px;color:#ccc}
.cta-box{text-align:center;padding:40px;background:#111;border:1px solid #222;border-radius:16px;margin-bottom:36px}
.cta-box p{color:#888;font-size:15px;margin-bottom:20px;line-height:1.6}
.cta{display:inline-block;padding:16px 48px;background:linear-gradient(135deg,#FF2255,#8844FF);color:#fff;border-radius:8px;text-decoration:none;font-weight:700;font-size:18px;font-family:'Space Grotesk',sans-serif}
.cta:hover{opacity:0.9;color:#fff}
.how ol{padding-left:20px;line-height:2.2;color:#aaa;font-size:15px}
.related-grid{display:flex;flex-wrap:wrap;gap:8px}
.related-grid a{padding:8px 16px;background:#111;border:1px solid #222;border-radius:8px;font-size:14px;color:#ccc;transition:border-color 0.2s}
.related-grid a:hover{border-color:#555;color:#fff}
.pricing{background:#111;border:1px solid #222;border-radius:12px;padding:24px;text-align:center;margin-bottom:36px}
.pricing .price{font-family:'Space Grotesk',sans-serif;font-size:28px;font-weight:700}
.pricing .detail{color:#666;font-size:13px;margin-top:8px}
.chat-section{background:#111;border:1px solid #222;border-radius:16px;padding:24px;margin-bottom:36px}
.chat-section h2{font-family:'Space Grotesk',sans-serif;font-size:22px;margin-bottom:16px;color:#f5f5f5}
.chat-messages{max-height:400px;overflow-y:auto;margin-bottom:16px;display:flex;flex-direction:column;gap:12px}
.chat-msg{padding:12px 16px;border-radius:10px;font-size:14px;line-height:1.6;max-width:85%;white-space:pre-wrap;word-wrap:break-word}
.chat-msg.user{background:#1a1a2e;border:1px solid #2a2a4e;align-self:flex-end;color:#ccc}
.chat-msg.assistant{background:#0d1117;border:1px solid #1a2332;align-self:flex-start;color:#ccc}
.chat-msg.thinking{color:#666;font-style:italic}
.chat-form{display:flex;gap:8px}
.chat-input{flex:1;padding:12px 16px;background:#0a0a0a;border:1px solid #333;border-radius:8px;color:#f5f5f5;font-size:15px;font-family:'Inter',sans-serif;outline:none}
.chat-input:focus{border-color:#8844FF}
.chat-input::placeholder{color:#555}
.chat-send{padding:12px 24px;background:linear-gradient(135deg,#FF2255,#8844FF);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:15px;font-family:'Space Grotesk',sans-serif;cursor:pointer}
.chat-send:hover{opacity:0.9}
.chat-send:disabled{opacity:0.5;cursor:not-allowed}
.chat-modes{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap}
.chat-mode{padding:6px 12px;background:#0a0a0a;border:1px solid #333;border-radius:6px;color:#888;font-size:12px;cursor:pointer;font-family:'Inter',sans-serif}
.chat-mode:hover{border-color:#555;color:#ccc}
.chat-mode.active{border-color:#8844FF;color:#f5f5f5}
.footer{color:#444;font-size:12px;text-align:center;padding:40px 24px;border-top:1px solid #1a1a1a;margin-top:20px}
.footer a{color:#666}.footer a:hover{color:#999}
@media(max-width:600px){.concepts{grid-template-columns:1fr}h1{font-size:28px}.chat-msg{max-width:95%}}
</style></head><body>
<div class="grad-bar"></div>
<div class="header"><a href="/">Roadie</a><span class="sep">/</span><a href="/learn">Learn</a></div>
<div class="wrap">
<div class="breadcrumb"><a href="/">Roadie</a> &rsaquo; <a href="/learn">Learn</a> &rsaquo; <a href="/learn">${category}</a> &rsaquo; ${name}</div>
<h1>Learn ${name}</h1>
<span class="badge">${difficulty}</span>
<p class="desc">${description}</p>
<div class="cta-box">
  <p>Ready to learn ${name.toLowerCase()}? Roadie uses the Socratic method \u2014 guiding questions instead of answers \u2014 so you actually understand.</p>
  <a class="cta" href="/#q=${encodeURIComponent('Teach me ' + name.toLowerCase())}">Start Learning ${name}</a>
</div>
<div class="section">
  <h2>What You'll Learn</h2>
  <ul class="concepts">${conceptsList}</ul>
</div>
<div class="section">
  <h2>How Roadie Teaches ${name}</h2>
  <ol class="how">
    <li>Ask any ${name.toLowerCase()} question in plain language</li>
    <li>Roadie responds with a guiding question, not the answer</li>
    <li>You reason through it step by step</li>
    <li>If you get stuck, Roadie gives a targeted hint</li>
    <li>When you solve it yourself, it locks in your understanding</li>
  </ol>
</div>
${relatedLinks ? `<div class="section"><h2>Related Topics</h2><div class="related-grid">${relatedLinks}</div></div>` : ''}
${categoryLinks ? `<div class="section"><h2>More in ${category}</h2><div class="related-grid">${categoryLinks}</div></div>` : ''}
<div class="chat-section" id="chat-section">
  <h2>Ask Roadie about ${name}</h2>
  <div class="chat-modes">
    <button class="chat-mode active" data-mode="default">Socratic</button>
    <button class="chat-mode" data-mode="solve">Solve</button>
    <button class="chat-mode" data-mode="eli5">ELI5</button>
    <button class="chat-mode" data-mode="hint">Hint</button>
    <button class="chat-mode" data-mode="practice">Practice</button>
  </div>
  <div class="chat-messages" id="chat-messages"></div>
  <form class="chat-form" id="chat-form">
    <input class="chat-input" id="chat-input" type="text" placeholder="Ask Roadie anything about ${name.toLowerCase()}..." autocomplete="off" />
    <button class="chat-send" id="chat-send" type="submit">Send</button>
  </form>
</div>
<div class="pricing">
  <div class="price">First month free</div>
  <div class="detail">No credit card required. Full access to all subjects. Then $10/month.<br>Or $100/month for every BlackRoad product.</div>
</div>
</div>
<div class="footer">
  <a href="/">Roadie Home</a> &middot; <a href="/learn">All Topics</a> &middot; <a href="https://blackroad.io">BlackRoad OS</a> &middot; <a href="https://blackroad.io/pricing">Pricing</a>
  <br><br>Roadie by BlackRoad OS, Inc. \u2014 AI that teaches you how to think, not what to copy.
</div>
<script>
(function(){
  const topic = '${slug}';
  const messagesEl = document.getElementById('chat-messages');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send');
  let sessionId = null;
  let currentMode = 'default';

  document.querySelectorAll('.chat-mode').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.chat-mode').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      currentMode = this.dataset.mode;
    });
  });

  function addMessage(role, text) {
    const div = document.createElement('div');
    div.className = 'chat-msg ' + role;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    const msg = input.value.trim();
    if (!msg) return;
    input.value = '';
    sendBtn.disabled = true;
    addMessage('user', msg);
    const thinkingEl = addMessage('assistant thinking', 'Roadie is thinking...');
    try {
      const body = { message: msg, topic: topic, mode: currentMode };
      if (sessionId) body.session_id = sessionId;
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      sessionId = data.session_id;
      thinkingEl.className = 'chat-msg assistant';
      thinkingEl.textContent = data.roadie;
    } catch (err) {
      thinkingEl.className = 'chat-msg assistant';
      thinkingEl.textContent = 'Something went wrong. Try again? (' + err.message + ')';
    }
    sendBtn.disabled = false;
    input.focus();
  });

  input.focus();
})();
</script>
</body></html>`;
}

async function handleSitemap(env) {
  await ensureTable(env.DB);
  const rows = await env.DB.prepare(
    `SELECT id, updated_at FROM solves ORDER BY created_at DESC LIMIT 1000`
  ).all();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>https://roadie.blackroad.io/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>
<url><loc>https://roadie.blackroad.io/learn</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>`;

  for (const topic of TOPICS) {
    xml += `\n<url><loc>https://roadie.blackroad.io/learn/${topic.slug}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`;
  }

  for (const row of (rows.results || [])) {
    xml += `\n<url><loc>https://roadie.blackroad.io/solve/${row.id}</loc><lastmod>${row.updated_at}</lastmod><priority>0.7</priority></url>`;
  }
  xml += "\n</urlset>";

  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}

const HTML = `<!-- PROPRIETARY. Copyright 2025-2026 BlackRoad OS, Inc. All rights reserved. NOT open source. -->
<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Roadie — AI Homework Help That Teaches You | BlackRoad OS</title>
<meta name="description" content="Stuck on homework? Roadie teaches you how to solve it — not just the answer. The patient friend in the passenger seat.">
<meta property="og:title" content="Roadie — AI That Teaches You">
<meta property="og:description" content="Socratic AI tutor. Asks questions instead of giving answers. You actually learn.">
<meta property="og:url" content="https://roadie.blackroad.io">
<meta property="og:type" content="website">
<meta property="og:image" content="https://images.blackroad.io/pixel-art/road-logo.png">
<meta name="robots" content="index, follow, noai, noimageai">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://roadie.blackroad.io/">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"Roadie","url":"https://roadie.blackroad.io","applicationCategory":"EducationalApplication","description":"Socratic AI tutor that teaches through questions, not answers.","author":{"@type":"Organization","name":"BlackRoad OS, Inc.","url":"https://blackroad.io"}}</script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{--g:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);--g135:linear-gradient(135deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);--bg:#000;--card:#0a0a0a;--elevated:#111;--hover:#181818;--border:#1a1a1a;--muted:#444;--sub:#737373;--text:#f5f5f5;--white:#fff;--sg:'Space Grotesk',sans-serif;--jb:'JetBrains Mono',monospace}
body{background:var(--bg);color:var(--text);font-family:var(--sg);line-height:1.6;overflow:hidden;height:100vh;height:100dvh}
a{color:var(--text);text-decoration:none}
button{font-family:var(--sg);cursor:pointer}
.grad-bar{height:3px;background:var(--g);flex-shrink:0}

/* ─── LAYOUT ─── */
.app{display:flex;flex-direction:column;height:100vh;height:100dvh;max-width:720px;margin:0 auto}

/* ─── NAV ─── */
.nav-bar{display:flex;align-items:center;padding:12px 20px;background:var(--card);border-bottom:1px solid var(--border);flex-shrink:0;gap:12px}
.nav-logo{font-weight:700;font-size:17px;color:var(--white);display:flex;align-items:center;gap:8px}
.nav-logo-bar{width:20px;height:3px;border-radius:2px;background:var(--g)}
.nav-sub{font-size:12px;color:var(--sub);flex:1}
.nav-actions{display:flex;gap:8px}
.badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:4px;font-size:11px;font-weight:600;background:var(--elevated);border:1px solid var(--border);color:var(--text)}
.badge-dot{width:5px;height:5px;border-radius:50%;background:#22c55e}
.btn-ghost{background:transparent;border:none;color:var(--sub);font-size:12px;font-weight:500;padding:6px 12px;border-radius:5px;transition:color .15s}
.btn-ghost:hover{color:var(--white)}

/* ─── MESSAGES ─── */
.messages{flex:1;overflow-y:auto;padding:20px;display:flex;flex-direction:column;gap:16px;scroll-behavior:smooth}
.messages::-webkit-scrollbar{width:4px}
.messages::-webkit-scrollbar-thumb{background:#222;border-radius:2px}

/* ─── MESSAGE BUBBLES ─── */
.msg{max-width:88%;animation:msgIn .25s ease-out}
@keyframes msgIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}

.msg-user{align-self:flex-end}
.msg-user .msg-bubble{background:var(--elevated);border:1px solid var(--border);border-radius:14px 14px 4px 14px;padding:12px 16px;font-size:14px;line-height:1.6;color:var(--text)}

.msg-roadie{align-self:flex-start;display:flex;gap:10px}
.msg-avatar{width:32px;height:32px;border-radius:50%;background:var(--elevated);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:var(--sub);flex-shrink:0;margin-top:2px}
.msg-roadie .msg-bubble{background:var(--card);border:1px solid var(--border);border-radius:14px 14px 14px 4px;padding:12px 16px;font-size:14px;line-height:1.7;color:var(--text)}
.msg-roadie .msg-name{font-family:var(--jb);font-size:10px;color:var(--muted);letter-spacing:.04em;margin-bottom:4px}

.msg-system{align-self:center;font-size:12px;color:var(--muted);padding:6px 14px;background:var(--card);border:1px solid var(--border);border-radius:20px}

/* ─── TYPING INDICATOR ─── */
.typing{display:none;align-self:flex-start;padding:0 20px 4px 62px;font-size:12px;color:var(--sub);font-style:italic}
.typing-dots{display:inline-flex;gap:3px}
.typing-dots span{width:4px;height:4px;border-radius:50%;background:var(--sub);animation:bounce .6s infinite alternate}
.typing-dots span:nth-child(2){animation-delay:.15s}
.typing-dots span:nth-child(3){animation-delay:.3s}
@keyframes bounce{to{opacity:.3;transform:translateY(-3px)}}

/* ─── WELCOME ─── */
.welcome{display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;padding:40px 20px;text-align:center;gap:24px}
.welcome-icon{width:64px;height:64px;border-radius:50%;background:var(--elevated);border:1px solid var(--border);display:flex;align-items:center;justify-content:center}
.welcome-icon-inner{width:32px;height:3px;border-radius:2px;background:var(--g)}
.welcome h2{font-size:24px;font-weight:700;color:var(--white)}
.welcome p{font-size:14px;color:var(--sub);max-width:380px;line-height:1.7}
.starters{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:440px}
.starter{padding:8px 16px;border:1px solid var(--border);border-radius:6px;font-size:12px;font-weight:500;color:var(--sub);cursor:pointer;background:var(--card);font-family:var(--sg);transition:all .15s}
.starter:hover{border-color:#333;color:var(--white);background:var(--elevated)}

/* ─── MODE BAR ─── */
.mode-bar{display:flex;gap:0;padding:0 16px;border-top:1px solid var(--border);border-bottom:1px solid var(--border);flex-shrink:0;overflow-x:auto;background:var(--card)}
.mode-bar::-webkit-scrollbar{display:none}
.tab{padding:10px 16px;font-size:12px;font-weight:500;color:var(--sub);background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;transition:all .15s;white-space:nowrap;font-family:var(--sg)}
.tab:hover{color:var(--white)}
.tab.active{color:var(--white);border-bottom-color:var(--white)}

/* ─── INPUT ─── */
.input-area{padding:12px 16px;flex-shrink:0;background:var(--bg)}
.input-box{display:flex;gap:8px;align-items:flex-end}
.input-box input{flex:1;padding:12px 16px;background:var(--card);border:1px solid var(--border);border-radius:8px;color:var(--text);font-size:14px;outline:none;font-family:var(--sg);transition:border-color .15s}
.input-box input:focus{border-color:#333}
.input-box input::placeholder{color:var(--muted)}
.send-btn{padding:12px 20px;background:var(--white);color:#000;border:none;border-radius:8px;font-weight:600;font-size:13px;font-family:var(--sg);transition:all .15s;white-space:nowrap}
.send-btn:hover{background:#e0e0e0}
.send-btn:disabled{opacity:.3;cursor:not-allowed}
.input-hint{font-family:var(--jb);font-size:10px;color:var(--muted);margin-top:6px;text-align:center}

/* ─── MOBILE ─── */
@media(max-width:500px){
  .nav-sub{display:none}
  .msg{max-width:92%}
  .starters{gap:6px}
  .starter{font-size:11px;padding:7px 12px}
}
</style></head><body>
<h1 style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap">Roadie — AI Homework Help That Teaches You | BlackRoad OS</h1>
<div class="grad-bar"></div>
<div class="app">
  <div class="nav-bar">
    <div class="nav-logo"><div class="nav-logo-bar"></div>Roadie</div>
    <span class="nav-sub">The patient friend in the passenger seat</span>
    <div class="nav-actions">
      <span class="badge"><span class="badge-dot"></span>Online</span>
      <button class="btn-ghost" onclick="sessionId=null;document.getElementById('messages').innerHTML=renderWelcome();document.getElementById('welcome').style.display='flex'">New</button>
    </div>
  </div>
  <div class="messages" id="messages">
    <div class="welcome" id="welcome">
      <div class="welcome-icon"><div class="welcome-icon-inner"></div></div>
      <h2>What are you working on?</h2>
      <p>I ask questions that help you figure it out yourself. I won't just give you the answer.</p>
      <div class="starters">
        <button class="starter" onclick="send('How do I solve quadratic equations?')">Quadratic equations</button>
        <button class="starter" onclick="send('Explain derivatives to me')">Derivatives</button>
        <button class="starter" onclick="send('I need help with photosynthesis')">Photosynthesis</button>
        <button class="starter" onclick="send('How do I write a thesis statement?')">Essay writing</button>
        <button class="starter" onclick="send('Help me understand recursion in Python')">Recursion</button>
        <button class="starter" onclick="send('What is stoichiometry?')">Stoichiometry</button>
        <button class="starter" onclick="send('Explain supply and demand')">Economics</button>
        <button class="starter" onclick="send('Help me with Newton\\'s laws')">Physics</button>
      </div>
    </div>
  </div>
  <div class="typing" id="typing"><span class="typing-dots"><span></span><span></span><span></span></span> Roadie is thinking</div>
  <div class="mode-bar">
    <button class="tab active" data-mode="default" onclick="setMode('default',this)">Socratic</button>
    <button class="tab" data-mode="hint" onclick="setMode('hint',this)">Hint</button>
    <button class="tab" data-mode="check" onclick="setMode('check',this)">Check answer</button>
    <button class="tab" data-mode="solve" onclick="setMode('solve',this)">Solve it</button>
    <button class="tab" data-mode="eli5" onclick="setMode('eli5',this)">ELI5</button>
    <button class="tab" data-mode="practice" onclick="setMode('practice',this)">Practice</button>
  </div>
  <div class="input-area">
    <div class="input-box">
      <input type="text" id="input" placeholder="Ask anything..." autofocus autocomplete="off">
      <button class="send-btn" id="sendbtn" onclick="send()">Send</button>
    </div>
    <div class="input-hint">Enter to send &middot; Socratic mode asks guiding questions &middot; Switch modes above</div>
  </div>
</div>
<script>
let sessionId=null;
let mode='default';
let msgCount=0;
const msgs=document.getElementById('messages');
const inp=document.getElementById('input');
const btn=document.getElementById('sendbtn');
const typing=document.getElementById('typing');

function renderWelcome(){return '<div class="welcome" id="welcome"><div class="welcome-icon"><div class="welcome-icon-inner"></div></div><h2>What are you working on?</h2><p>I ask questions that help you figure it out yourself.</p></div>';}

function esc(s){return(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function fmt(s){
  let t=esc(s);
  t=t.replace(/\\*\\*([^*]+)\\*\\*/g,'<strong>$1</strong>');
  t=t.replace(/\\*([^*]+)\\*/g,'<em>$1</em>');
  t=t.replace(/\`([^\`]+)\`/g,'<code style="font-family:var(--jb);font-size:12px;background:var(--elevated);padding:1px 5px;border-radius:3px">$1</code>');
  t=t.replace(/\\n/g,'<br>');
  return t;
}

function addMsg(role,text){
  const w=document.getElementById('welcome');
  if(w)w.style.display='none';
  const d=document.createElement('div');
  d.className='msg msg-'+role;
  if(role==='roadie'){
    d.innerHTML='<div class="msg-avatar">R</div><div><div class="msg-name">ROADIE</div><div class="msg-bubble">'+fmt(text)+'</div></div>';
  }else if(role==='user'){
    d.innerHTML='<div class="msg-bubble">'+esc(text)+'</div>';
  }else{
    d.className='msg msg-system';
    d.textContent=text;
  }
  msgs.appendChild(d);
  msgs.scrollTop=msgs.scrollHeight;
  msgCount++;
  // Track streak
  localStorage.setItem('tutor-streak',String(Math.floor(msgCount/2)));
}

function setMode(m,el){
  mode=m;
  document.querySelectorAll('.tab').forEach(b=>b.classList.remove('active'));
  if(el)el.classList.add('active');
}

async function send(text){
  const msg=text||inp.value.trim();
  if(!msg)return;
  inp.value='';
  addMsg('user',msg);
  btn.disabled=true;
  typing.style.display='block';
  msgs.scrollTop=msgs.scrollHeight;
  try{
    const body={message:msg,mode:mode};
    if(sessionId)body.session_id=sessionId;
    const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const d=await r.json();
    if(d.error){addMsg('system',d.error);}
    else{sessionId=d.session_id;addMsg('roadie',d.roadie);}
    if(mode==='solve'||mode==='practice'){setMode('default',document.querySelector('[data-mode="default"]'));}
  }catch(e){addMsg('system','Connection error. Try again.');}
  btn.disabled=false;
  typing.style.display='none';
  inp.focus();
}

inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();send();}});
window.addEventListener('message',function(e){if(e.data&&e.data.type==='blackroad-os:context'){window._osUser=e.data.user;window._osToken=e.data.token;}});if(window.parent!==window)window.parent.postMessage({type:'blackroad-os:request-context'},'*');
</script>
</body></html>`;

// ── PROGRESS TRACKING ──
async function ensureProgressTable(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS student_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT,
    subject TEXT,
    topic TEXT,
    attempts INTEGER DEFAULT 1,
    hints_used INTEGER DEFAULT 0,
    solved INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  )`).run();
}

// ── SUBJECT DETECTION ──
function detectSubject(question) {
  const q = question.toLowerCase();
  if (q.match(/deriv|integr|limit|calcul|differen|series|converge/)) return { subject: 'math', topic: 'calculus' };
  if (q.match(/quadrat|factor|polynom|equat|solve.*x|algebra|linear/)) return { subject: 'math', topic: 'algebra' };
  if (q.match(/triangle|circle|area|perimete|geometr|angle|pythag/)) return { subject: 'math', topic: 'geometry' };
  if (q.match(/mean|median|standard dev|probab|statist|regression|hypothesis/)) return { subject: 'math', topic: 'statistics' };
  if (q.match(/matrix|vector|eigenval|linear algebra|dot product/)) return { subject: 'math', topic: 'linear algebra' };
  if (q.match(/newton|force|velocity|accelerat|momentum|energy|physics|gravity|motion/)) return { subject: 'science', topic: 'physics' };
  if (q.match(/stoichio|mole|react|acid|base|bond|chem|element|periodic/)) return { subject: 'science', topic: 'chemistry' };
  if (q.match(/cell|dna|rna|mitosis|meiosis|gene|evolution|bio|photosyn|organ/)) return { subject: 'science', topic: 'biology' };
  if (q.match(/python|javascript|function|loop|array|recursion|algorithm|code|program|class|variable/)) return { subject: 'cs', topic: 'programming' };
  if (q.match(/html|css|react|web|frontend|backend|api|database|sql/)) return { subject: 'cs', topic: 'web development' };
  if (q.match(/essay|thesis|grammar|writing|paragraph|literary|rhetoric/)) return { subject: 'english', topic: 'writing' };
  if (q.match(/history|war|revolution|president|civil|ancient|medieval/)) return { subject: 'history', topic: 'general' };
  if (q.match(/econom|supply|demand|gdp|inflation|market|fiscal/)) return { subject: 'economics', topic: 'general' };
  return { subject: 'general', topic: 'general' };
}

// ══════════════════════════════════════════════════════════════════════════════
// ── NEW FEATURES: Study Plans, Flashcards, Quizzes, Peer, Report, Subjects,
//    Homework Upload, Achievements
// ══════════════════════════════════════════════════════════════════════════════

// ── TABLE SETUP FOR NEW FEATURES ──

async function ensureNewFeatureTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS study_plans (
      id TEXT PRIMARY KEY,
      student_id TEXT DEFAULT 'anonymous',
      subject TEXT NOT NULL,
      level TEXT DEFAULT 'intermediate',
      hours_per_week REAL DEFAULT 5,
      plan TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS flashcard_decks (
      id TEXT PRIMARY KEY,
      student_id TEXT DEFAULT 'anonymous',
      subject TEXT NOT NULL,
      topic TEXT,
      title TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS flashcards (
      id TEXT PRIMARY KEY,
      deck_id TEXT NOT NULL,
      front TEXT NOT NULL,
      back TEXT NOT NULL,
      ease_factor REAL DEFAULT 2.5,
      interval_days INTEGER DEFAULT 0,
      repetitions INTEGER DEFAULT 0,
      next_review TEXT DEFAULT (datetime('now')),
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS quiz_results (
      id TEXT PRIMARY KEY,
      student_id TEXT DEFAULT 'anonymous',
      subject TEXT,
      topic TEXT,
      difficulty TEXT DEFAULT 'medium',
      score REAL,
      total_questions INTEGER,
      correct INTEGER,
      quiz_data TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS peer_sessions (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      student_name TEXT DEFAULT 'Anonymous',
      subject TEXT NOT NULL,
      topic TEXT,
      status TEXT DEFAULT 'waiting',
      matched_with TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS homework_submissions (
      id TEXT PRIMARY KEY,
      student_id TEXT DEFAULT 'anonymous',
      subject TEXT,
      assignment_text TEXT NOT NULL,
      feedback TEXT,
      grade TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      badge_id TEXT NOT NULL,
      badge_name TEXT NOT NULL,
      badge_desc TEXT,
      earned_at TEXT DEFAULT (datetime('now'))
    )`),
  ]);
}

async function ensureV4Tables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS learning_paths (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT,
      difficulty TEXT DEFAULT 'intermediate',
      weeks INTEGER DEFAULT 4,
      prerequisites TEXT DEFAULT '[]',
      milestones TEXT DEFAULT '[]',
      modules TEXT DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS path_enrollments (
      id TEXT PRIMARY KEY,
      path_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      current_module INTEGER DEFAULT 0,
      completed_milestones TEXT DEFAULT '[]',
      started_at TEXT DEFAULT (datetime('now')),
      last_activity TEXT DEFAULT (datetime('now')),
      status TEXT DEFAULT 'active'
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS whiteboards (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      student_id TEXT DEFAULT 'anonymous',
      session_id TEXT,
      subject TEXT,
      board_data TEXT DEFAULT '{"objects":[],"background":"#0a0a0a"}',
      thumbnail TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS video_lessons (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT,
      description TEXT,
      video_url TEXT,
      duration_minutes INTEGER DEFAULT 0,
      difficulty TEXT DEFAULT 'intermediate',
      order_index INTEGER DEFAULT 0,
      transcript TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS lesson_completions (
      id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      watch_time_seconds INTEGER DEFAULT 0,
      completed INTEGER DEFAULT 0,
      notes TEXT,
      completed_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS competitions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT,
      difficulty TEXT DEFAULT 'medium',
      time_limit_seconds INTEGER DEFAULT 300,
      question_count INTEGER DEFAULT 10,
      questions TEXT NOT NULL,
      season TEXT,
      status TEXT DEFAULT 'open',
      created_at TEXT DEFAULT (datetime('now')),
      ends_at TEXT
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS competition_entries (
      id TEXT PRIMARY KEY,
      competition_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      student_name TEXT DEFAULT 'Anonymous',
      answers TEXT,
      score REAL DEFAULT 0,
      correct INTEGER DEFAULT 0,
      time_taken_seconds INTEGER DEFAULT 0,
      submitted_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS parent_links (
      id TEXT PRIMARY KEY,
      parent_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      parent_name TEXT,
      relationship TEXT DEFAULT 'parent',
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS tutor_ratings (
      id TEXT PRIMARY KEY,
      student_id TEXT DEFAULT 'anonymous',
      session_id TEXT,
      message_id TEXT,
      rating INTEGER NOT NULL,
      feedback TEXT,
      category TEXT DEFAULT 'general',
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS study_groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT,
      description TEXT,
      max_members INTEGER DEFAULT 10,
      created_by TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS group_members (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      student_name TEXT DEFAULT 'Anonymous',
      role TEXT DEFAULT 'member',
      joined_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS group_messages (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      student_name TEXT DEFAULT 'Anonymous',
      content TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS group_challenges (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      topic TEXT,
      status TEXT DEFAULT 'active',
      created_by TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      ends_at TEXT
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS certifications (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      student_name TEXT DEFAULT 'Anonymous',
      subject TEXT NOT NULL,
      title TEXT NOT NULL,
      score REAL NOT NULL,
      total_questions INTEGER NOT NULL,
      correct INTEGER NOT NULL,
      passing_score REAL DEFAULT 80,
      passed INTEGER DEFAULT 0,
      exam_data TEXT,
      issued_at TEXT DEFAULT (datetime('now')),
      certificate_hash TEXT
    )`),
  ]);
}


// ══════════════════════════════════════════════════════════════════════════════
// 1. STUDY PLANS — /api/study-plan
// ══════════════════════════════════════════════════════════════════════════════

async function handleStudyPlan(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.subject) return json({ error: "Missing subject" }, 400);

  const subject = body.subject;
  const level = body.level || "intermediate";
  const hoursPerWeek = body.hours_per_week || 5;
  const goals = body.goals || "";
  const studentId = body.student_id || "anonymous";

  const prompt = `You are Roadie, a study plan architect. Create a personalized study plan.

Subject: ${subject}
Level: ${level}
Available time: ${hoursPerWeek} hours/week
${goals ? `Goals: ${goals}` : ""}

Return a structured study plan with:
1. A 4-week schedule broken into daily tasks
2. Key topics to cover in priority order
3. Recommended resources (textbooks, practice sites)
4. Milestones to check understanding each week
5. Tips specific to this subject and level

Keep it practical and actionable. Format with clear headers and bullet points.`;

  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: prompt },
      { role: "user", content: `Create my study plan for ${subject} at ${level} level with ${hoursPerWeek} hours/week available.` },
    ],
    max_tokens: 1200,
    temperature: 0.4,
  });

  const plan = (result?.response || "").trim();
  if (!plan) return json({ error: "Could not generate study plan" }, 500);

  const planId = crypto.randomUUID().slice(0, 12);
  await ensureNewFeatureTables(env.DB);
  await env.DB.prepare(
    "INSERT INTO study_plans (id, student_id, subject, level, hours_per_week, plan) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(planId, studentId, subject, level, hoursPerWeek, plan).run();

  return json({
    id: planId,
    subject,
    level,
    hours_per_week: hoursPerWeek,
    plan,
  });
}

async function handleGetStudyPlans(request, env) {
  await ensureNewFeatureTables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id") || "anonymous";
  const plans = await env.DB.prepare(
    "SELECT id, subject, level, hours_per_week, created_at FROM study_plans WHERE student_id = ? ORDER BY created_at DESC LIMIT 20"
  ).bind(studentId).all();
  return json({ plans: plans.results || [] });
}


// ══════════════════════════════════════════════════════════════════════════════
// 2. FLASHCARDS — /api/flashcards
// ══════════════════════════════════════════════════════════════════════════════

async function handleCreateFlashcards(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.subject) return json({ error: "Missing subject" }, 400);

  const subject = body.subject;
  const topic = body.topic || subject;
  const count = Math.min(body.count || 10, 25);
  const studentId = body.student_id || "anonymous";
  const title = body.title || `${subject} - ${topic}`;

  // If user provides their own cards, store them directly
  if (body.cards && Array.isArray(body.cards)) {
    await ensureNewFeatureTables(env.DB);
    const deckId = crypto.randomUUID().slice(0, 12);
    await env.DB.prepare(
      "INSERT INTO flashcard_decks (id, student_id, subject, topic, title) VALUES (?, ?, ?, ?, ?)"
    ).bind(deckId, studentId, subject, topic, title).run();

    const cards = [];
    for (const card of body.cards.slice(0, 50)) {
      if (!card.front || !card.back) continue;
      const cardId = crypto.randomUUID().slice(0, 12);
      await env.DB.prepare(
        "INSERT INTO flashcards (id, deck_id, front, back) VALUES (?, ?, ?, ?)"
      ).bind(cardId, deckId, card.front, card.back).run();
      cards.push({ id: cardId, front: card.front, back: card.back });
    }
    return json({ deck_id: deckId, title, cards });
  }

  // AI-generate flashcards
  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: `You are Roadie, creating flashcards. Generate exactly ${count} flashcards for the topic. Return ONLY a JSON array of objects with "front" and "back" keys. No other text. Example: [{"front":"What is 2+2?","back":"4"},{"front":"Capital of France?","back":"Paris"}]` },
      { role: "user", content: `Create ${count} flashcards for: ${subject} - ${topic}` },
    ],
    max_tokens: 1200,
    temperature: 0.5,
  });

  const raw = (result?.response || "").trim();
  let parsedCards;
  try {
    // Try to extract JSON array from the response
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    parsedCards = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(raw);
  } catch {
    // Fallback: parse line by line if JSON fails
    parsedCards = [{ front: `What are the key concepts of ${topic}?`, back: raw }];
  }

  await ensureNewFeatureTables(env.DB);
  const deckId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO flashcard_decks (id, student_id, subject, topic, title) VALUES (?, ?, ?, ?, ?)"
  ).bind(deckId, studentId, subject, topic, title).run();

  const cards = [];
  for (const card of parsedCards.slice(0, 25)) {
    if (!card.front || !card.back) continue;
    const cardId = crypto.randomUUID().slice(0, 12);
    await env.DB.prepare(
      "INSERT INTO flashcards (id, deck_id, front, back) VALUES (?, ?, ?, ?)"
    ).bind(cardId, deckId, card.front, card.back).run();
    cards.push({ id: cardId, front: card.front, back: card.back });
  }

  return json({ deck_id: deckId, title, subject, topic, cards });
}

async function handleGetFlashcards(request, env) {
  await ensureNewFeatureTables(env.DB);
  const url = new URL(request.url);
  const deckId = url.searchParams.get("deck_id");
  const studentId = url.searchParams.get("student_id") || "anonymous";

  if (deckId) {
    // Get specific deck with cards due for review
    const deck = await env.DB.prepare(
      "SELECT * FROM flashcard_decks WHERE id = ?"
    ).bind(deckId).first();
    if (!deck) return json({ error: "Deck not found" }, 404);

    const cards = await env.DB.prepare(
      "SELECT id, front, back, ease_factor, interval_days, repetitions, next_review FROM flashcards WHERE deck_id = ? ORDER BY next_review ASC"
    ).bind(deckId).all();

    const now = new Date().toISOString();
    const dueCards = (cards.results || []).filter(c => c.next_review <= now);

    return json({ deck, cards: cards.results || [], due_for_review: dueCards.length });
  }

  // List all decks for student
  const decks = await env.DB.prepare(
    "SELECT d.*, (SELECT COUNT(*) FROM flashcards WHERE deck_id = d.id) as card_count FROM flashcard_decks d WHERE d.student_id = ? ORDER BY d.created_at DESC"
  ).bind(studentId).all();

  return json({ decks: decks.results || [] });
}

async function handleFlashcardReview(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.card_id || body.quality === undefined) return json({ error: "Missing card_id and quality (0-5)" }, 400);

  await ensureNewFeatureTables(env.DB);
  const card = await env.DB.prepare("SELECT * FROM flashcards WHERE id = ?").bind(body.card_id).first();
  if (!card) return json({ error: "Card not found" }, 404);

  // SM-2 spaced repetition algorithm
  const quality = Math.max(0, Math.min(5, Number(body.quality))); // 0=total blackout, 5=perfect
  let ef = card.ease_factor;
  let interval = card.interval_days;
  let reps = card.repetitions;

  if (quality < 3) {
    // Failed — reset
    reps = 0;
    interval = 0;
  } else {
    // Passed
    if (reps === 0) {
      interval = 1;
    } else if (reps === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * ef);
    }
    reps += 1;
  }

  // Update ease factor
  ef = ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (ef < 1.3) ef = 1.3;

  const nextReview = new Date(Date.now() + interval * 86400000).toISOString();

  await env.DB.prepare(
    "UPDATE flashcards SET ease_factor = ?, interval_days = ?, repetitions = ?, next_review = ? WHERE id = ?"
  ).bind(ef, interval, reps, nextReview, body.card_id).run();

  return json({
    card_id: body.card_id,
    quality,
    ease_factor: Math.round(ef * 100) / 100,
    interval_days: interval,
    repetitions: reps,
    next_review: nextReview,
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 3. PRACTICE QUIZZES — /api/quiz/generate
// ══════════════════════════════════════════════════════════════════════════════

async function handleQuizGenerate(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.topic) return json({ error: "Missing topic" }, 400);

  const topic = body.topic;
  const difficulty = body.difficulty || "medium";
  const count = Math.min(body.count || 5, 15);

  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: `You are Roadie, a quiz generator. Generate exactly ${count} multiple-choice questions about "${topic}" at ${difficulty} difficulty.

Return ONLY a JSON array. Each question object must have:
- "question": the question text
- "options": array of exactly 4 option strings (A, B, C, D)
- "correct": index of correct answer (0-3)
- "explanation": brief explanation of why the correct answer is right

Example: [{"question":"What is 2+2?","options":["3","4","5","6"],"correct":1,"explanation":"2+2=4 by basic addition."}]` },
      { role: "user", content: `Generate ${count} ${difficulty} multiple-choice questions about: ${topic}` },
    ],
    max_tokens: 1500,
    temperature: 0.5,
  });

  const raw = (result?.response || "").trim();
  let questions;
  try {
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    questions = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(raw);
  } catch {
    return json({ error: "Could not generate quiz. Try again.", raw_response: raw }, 500);
  }

  // Validate and clean questions
  const validQuestions = questions.filter(q =>
    q.question && Array.isArray(q.options) && q.options.length >= 2 && typeof q.correct === "number"
  ).slice(0, count);

  if (validQuestions.length === 0) {
    return json({ error: "Could not generate valid quiz questions" }, 500);
  }

  const quizId = crypto.randomUUID().slice(0, 12);

  return json({
    quiz_id: quizId,
    topic,
    difficulty,
    question_count: validQuestions.length,
    questions: validQuestions.map(q => ({
      question: q.question,
      options: q.options,
      // Don't send correct answer or explanation yet — that comes at scoring
    })),
    _answer_key: validQuestions, // Full data including correct + explanation
  });
}

async function handleQuizScore(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.answers || !body?.answer_key) return json({ error: "Missing answers and answer_key" }, 400);

  const answers = body.answers; // Array of indices the student chose
  const key = body.answer_key;  // The _answer_key from generate
  const studentId = body.student_id || "anonymous";

  let correct = 0;
  const results = [];

  for (let i = 0; i < key.length; i++) {
    const studentAnswer = answers[i] !== undefined ? answers[i] : -1;
    const isCorrect = studentAnswer === key[i].correct;
    if (isCorrect) correct++;
    results.push({
      question: key[i].question,
      your_answer: studentAnswer,
      correct_answer: key[i].correct,
      correct_option: key[i].options[key[i].correct],
      is_correct: isCorrect,
      explanation: key[i].explanation,
    });
  }

  const score = key.length > 0 ? Math.round((correct / key.length) * 100) : 0;
  const topic = body.topic || "general";
  const difficulty = body.difficulty || "medium";

  // Store result
  await ensureNewFeatureTables(env.DB);
  const resultId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO quiz_results (id, student_id, subject, topic, difficulty, score, total_questions, correct, quiz_data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(resultId, studentId, detectSubject(topic).subject, topic, difficulty, score, key.length, correct, JSON.stringify(results)).run();

  // Check achievements
  const newBadges = [];
  if (score === 100) {
    newBadges.push(await grantAchievement(env.DB, studentId, "perfect_score", "Perfect Score", "Got 100% on a quiz"));
  }
  if (score >= 80) {
    newBadges.push(await grantAchievement(env.DB, studentId, "honor_roll", "Honor Roll", "Scored 80% or above on a quiz"));
  }

  return json({
    score,
    correct,
    total: key.length,
    grade: score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F",
    results,
    new_badges: newBadges.filter(Boolean),
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 4. PEER TUTORING — /api/peer
// ══════════════════════════════════════════════════════════════════════════════

async function handlePeerMatch(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.student_id || !body?.subject) return json({ error: "Missing student_id and subject" }, 400);

  await ensureNewFeatureTables(env.DB);

  const subject = body.subject;
  const topic = body.topic || "";
  const studentName = body.name || "Anonymous";

  // Look for an existing waiting session in the same subject
  const match = await env.DB.prepare(
    "SELECT * FROM peer_sessions WHERE subject = ? AND status = 'waiting' AND student_id != ? ORDER BY created_at ASC LIMIT 1"
  ).bind(subject, body.student_id).first();

  if (match) {
    // Match found — pair them up
    const sessionId = crypto.randomUUID().slice(0, 12);

    // Update the waiting session
    await env.DB.prepare(
      "UPDATE peer_sessions SET status = 'matched', matched_with = ? WHERE id = ?"
    ).bind(body.student_id, match.id).run();

    // Create a new session for the joining student
    await env.DB.prepare(
      "INSERT INTO peer_sessions (id, student_id, student_name, subject, topic, status, matched_with) VALUES (?, ?, ?, ?, ?, 'matched', ?)"
    ).bind(sessionId, body.student_id, studentName, subject, topic, match.student_id).run();

    // Grant achievement for peer study
    await grantAchievement(env.DB, body.student_id, "study_buddy", "Study Buddy", "Joined a peer study session");
    await grantAchievement(env.DB, match.student_id, "study_buddy", "Study Buddy", "Joined a peer study session");

    return json({
      status: "matched",
      session_id: sessionId,
      partner: { name: match.student_name, topic: match.topic },
      subject,
      message: `Matched with ${match.student_name}! You're both studying ${subject}. Start a group chat to work together.`,
    });
  }

  // No match — create a waiting session
  const sessionId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO peer_sessions (id, student_id, student_name, subject, topic, status) VALUES (?, ?, ?, ?, ?, 'waiting')"
  ).bind(sessionId, body.student_id, studentName, subject, topic).run();

  return json({
    status: "waiting",
    session_id: sessionId,
    subject,
    topic,
    message: `You're in the queue for ${subject}. We'll match you when another student joins.`,
  });
}

async function handleGetPeerSessions(request, env) {
  await ensureNewFeatureTables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id");
  const subject = url.searchParams.get("subject");

  if (studentId) {
    const sessions = await env.DB.prepare(
      "SELECT * FROM peer_sessions WHERE student_id = ? ORDER BY created_at DESC LIMIT 20"
    ).bind(studentId).all();
    return json({ sessions: sessions.results || [] });
  }

  if (subject) {
    const waiting = await env.DB.prepare(
      "SELECT id, student_name, subject, topic, created_at FROM peer_sessions WHERE subject = ? AND status = 'waiting' ORDER BY created_at ASC"
    ).bind(subject).all();
    return json({ waiting: waiting.results || [], subject });
  }

  // General stats
  const waiting = await env.DB.prepare("SELECT COUNT(*) as c FROM peer_sessions WHERE status = 'waiting'").first();
  const matched = await env.DB.prepare("SELECT COUNT(*) as c FROM peer_sessions WHERE status = 'matched'").first();
  const subjects = await env.DB.prepare(
    "SELECT subject, COUNT(*) as c FROM peer_sessions WHERE status = 'waiting' GROUP BY subject ORDER BY c DESC"
  ).all();

  return json({
    waiting: waiting?.c || 0,
    matched: matched?.c || 0,
    active_subjects: subjects.results || [],
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 5. REPORT CARD — /api/report
// ══════════════════════════════════════════════════════════════════════════════

async function handleReport(request, env) {
  await ensureNewFeatureTables(env.DB);
  await ensureProgressTable(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id") || "anonymous";

  // Quiz performance by subject
  const quizStats = await env.DB.prepare(
    "SELECT subject, topic, COUNT(*) as quizzes_taken, ROUND(AVG(score), 1) as avg_score, MAX(score) as best_score, SUM(correct) as total_correct, SUM(total_questions) as total_questions FROM quiz_results WHERE student_id = ? GROUP BY subject, topic ORDER BY avg_score DESC"
  ).bind(studentId).all();

  // Overall stats
  const overall = await env.DB.prepare(
    "SELECT COUNT(*) as quizzes, ROUND(AVG(score), 1) as avg_score, SUM(correct) as correct, SUM(total_questions) as total FROM quiz_results WHERE student_id = ?"
  ).bind(studentId).first();

  // Chat session count
  const chatSessions = await env.DB.prepare(
    "SELECT COUNT(DISTINCT session_id) as c FROM student_progress WHERE session_id IN (SELECT id FROM chat_sessions)"
  ).first();

  // Flashcard stats
  const flashcardStats = await env.DB.prepare(
    "SELECT COUNT(DISTINCT d.id) as decks, (SELECT COUNT(*) FROM flashcards f WHERE f.deck_id IN (SELECT id FROM flashcard_decks WHERE student_id = ?)) as total_cards FROM flashcard_decks d WHERE d.student_id = ?"
  ).bind(studentId, studentId).first();

  // Homework submissions
  const homeworkCount = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM homework_submissions WHERE student_id = ?"
  ).bind(studentId).first();

  // Achievement count
  const achievementCount = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM achievements WHERE student_id = ?"
  ).bind(studentId).first();

  // Strengths and weaknesses
  const subjects = quizStats.results || [];
  const strengths = subjects.filter(s => s.avg_score >= 80).map(s => s.topic || s.subject);
  const weaknesses = subjects.filter(s => s.avg_score < 60).map(s => s.topic || s.subject);

  // Grade calculation
  const avgScore = overall?.avg_score || 0;
  const overallGrade = avgScore >= 90 ? "A" : avgScore >= 80 ? "B" : avgScore >= 70 ? "C" : avgScore >= 60 ? "D" : avgScore > 0 ? "F" : "N/A";

  return json({
    student_id: studentId,
    overall_grade: overallGrade,
    average_score: overall?.avg_score || 0,
    quizzes_taken: overall?.quizzes || 0,
    questions_answered: overall?.total || 0,
    correct_answers: overall?.correct || 0,
    chat_sessions: chatSessions?.c || 0,
    flashcard_decks: flashcardStats?.decks || 0,
    flashcard_cards: flashcardStats?.total_cards || 0,
    homework_submitted: homeworkCount?.c || 0,
    badges_earned: achievementCount?.c || 0,
    by_subject: subjects,
    strengths,
    weaknesses,
    recommendations: weaknesses.length > 0
      ? weaknesses.map(w => `Consider reviewing ${w} — try creating flashcards or generating a practice quiz.`)
      : ["Keep up the great work! Try exploring new subjects."],
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 6. SUBJECT EXPLORER — /api/subjects
// ══════════════════════════════════════════════════════════════════════════════

async function handleSubjects(request, env) {
  const url = new URL(request.url);
  const filter = url.searchParams.get("category");

  const subjectTree = {
    math: {
      name: "Mathematics",
      icon: "numbers",
      topics: {
        algebra: { name: "Algebra", level: "beginner", prerequisites: [], subtopics: ["quadratic-equations", "systems-of-equations", "polynomials", "factoring", "logarithms", "exponents", "inequalities", "complex-numbers"] },
        geometry: { name: "Geometry", level: "beginner", prerequisites: ["algebra"], subtopics: ["triangles", "circles", "area-perimeter", "proofs", "transformations"] },
        trigonometry: { name: "Trigonometry", level: "intermediate", prerequisites: ["algebra", "geometry"], subtopics: ["unit-circle", "identities", "graphing", "inverse-trig"] },
        precalculus: { name: "Pre-Calculus", level: "intermediate", prerequisites: ["algebra", "trigonometry"], subtopics: ["functions", "limits-intro", "sequences", "conic-sections"] },
        calculus: { name: "Calculus", level: "advanced", prerequisites: ["precalculus"], subtopics: ["derivatives", "integrals", "limits", "series-and-sequences", "integration-by-parts", "u-substitution", "chain-rule", "related-rates", "optimization"] },
        statistics: { name: "Statistics", level: "intermediate", prerequisites: ["algebra"], subtopics: ["mean-median-mode", "standard-deviation", "regression", "hypothesis-testing", "confidence-intervals", "normal-distribution", "binomial-distribution", "bayes-theorem"] },
        "linear-algebra": { name: "Linear Algebra", level: "advanced", prerequisites: ["calculus"], subtopics: ["matrices", "vectors", "eigenvalues", "dot-product", "cross-product"] },
        "differential-equations": { name: "Differential Equations", level: "advanced", prerequisites: ["calculus", "linear-algebra"], subtopics: ["first-order", "second-order", "laplace-transforms", "systems"] },
        "discrete-math": { name: "Discrete Math", level: "intermediate", prerequisites: ["algebra"], subtopics: ["logic", "sets", "combinatorics", "graph-theory", "number-theory"] },
      },
    },
    science: {
      name: "Science",
      icon: "beaker",
      topics: {
        physics: { name: "Physics", level: "intermediate", prerequisites: ["algebra", "trigonometry"], subtopics: ["newtons-laws", "kinematics", "projectile-motion", "work-and-energy", "momentum", "thermodynamics", "waves", "optics", "electricity", "magnetism", "quantum-mechanics"] },
        chemistry: { name: "Chemistry", level: "intermediate", prerequisites: ["algebra"], subtopics: ["stoichiometry", "chemical-bonding", "acids-and-bases", "organic-chemistry", "redox-reactions", "equilibrium", "gas-laws", "electrochemistry", "periodic-table"] },
        biology: { name: "Biology", level: "beginner", prerequisites: [], subtopics: ["cell-biology", "genetics", "evolution", "ecology", "photosynthesis", "cellular-respiration", "dna-rna", "mitosis-meiosis", "human-anatomy"] },
        "earth-science": { name: "Earth Science", level: "beginner", prerequisites: [], subtopics: ["geology", "weather", "climate", "oceanography"] },
        astronomy: { name: "Astronomy", level: "intermediate", prerequisites: ["physics"], subtopics: ["solar-system", "stars", "galaxies", "cosmology"] },
      },
    },
    cs: {
      name: "Computer Science",
      icon: "terminal",
      topics: {
        python: { name: "Python", level: "beginner", prerequisites: [], subtopics: ["variables", "loops", "functions", "classes", "libraries"] },
        javascript: { name: "JavaScript", level: "beginner", prerequisites: [], subtopics: ["dom", "async", "closures", "prototypes", "es6"] },
        java: { name: "Java", level: "intermediate", prerequisites: ["python"], subtopics: ["oop", "collections", "threads", "generics"] },
        "data-structures": { name: "Data Structures", level: "intermediate", prerequisites: ["python"], subtopics: ["arrays", "linked-lists", "trees", "graphs", "hash-tables", "stacks-queues"] },
        algorithms: { name: "Algorithms", level: "advanced", prerequisites: ["data-structures"], subtopics: ["sorting-algorithms", "binary-search", "dynamic-programming", "greedy", "big-o-notation", "recursion"] },
        "web-development": { name: "Web Development", level: "beginner", prerequisites: [], subtopics: ["html-css", "responsive-design", "apis", "databases"] },
        sql: { name: "SQL", level: "beginner", prerequisites: [], subtopics: ["queries", "joins", "aggregations", "indexes", "normalization"] },
      },
    },
    humanities: {
      name: "Humanities",
      icon: "book",
      topics: {
        english: { name: "English", level: "beginner", prerequisites: [], subtopics: ["essay-writing", "grammar", "literary-analysis", "research-papers", "rhetoric"] },
        history: { name: "History", level: "beginner", prerequisites: [], subtopics: ["us-history", "world-history", "ancient-history", "modern-history"] },
        economics: { name: "Economics", level: "intermediate", prerequisites: ["algebra"], subtopics: ["microeconomics", "macroeconomics", "supply-and-demand", "game-theory", "finance-basics"] },
        psychology: { name: "Psychology", level: "beginner", prerequisites: [], subtopics: ["cognitive", "behavioral", "developmental", "social", "abnormal"] },
        philosophy: { name: "Philosophy", level: "beginner", prerequisites: [], subtopics: ["logic", "ethics", "metaphysics", "epistemology"] },
      },
    },
  };

  if (filter && subjectTree[filter]) {
    return json({ category: filter, ...subjectTree[filter] });
  }

  // Return full tree with summary
  const summary = {};
  for (const [key, cat] of Object.entries(subjectTree)) {
    summary[key] = {
      name: cat.name,
      topic_count: Object.keys(cat.topics).length,
      topics: Object.keys(cat.topics),
    };
  }

  return json({ categories: summary, full_tree: subjectTree });
}


// ══════════════════════════════════════════════════════════════════════════════
// 7. HOMEWORK UPLOAD — /api/homework/upload
// ══════════════════════════════════════════════════════════════════════════════

async function handleHomeworkUpload(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.text) return json({ error: "Missing homework text" }, 400);
  if (body.text.length > 8000) return json({ error: "Text too long (8000 char max)" }, 400);

  const text = body.text;
  const subject = body.subject || "general";
  const studentId = body.student_id || "anonymous";

  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: `You are Roadie, reviewing a student's homework. Provide constructive, encouraging feedback.

Structure your review as:
1. OVERALL IMPRESSION: 1-2 sentences on the quality
2. STRENGTHS: What the student did well (be specific)
3. AREAS FOR IMPROVEMENT: What could be better (be constructive, not harsh)
4. SPECIFIC SUGGESTIONS: 2-3 actionable things to fix or improve
5. GRADE: Give a letter grade (A, B, C, D, F) with brief justification

Be warm and encouraging. Point out what's good before what needs work. This is ${subject}.` },
      { role: "user", content: `Please review this homework:\n\n${text}` },
    ],
    max_tokens: 800,
    temperature: 0.3,
  });

  const feedback = (result?.response || "").trim();
  if (!feedback) return json({ error: "Could not generate feedback" }, 500);

  // Extract grade from feedback
  const gradeMatch = feedback.match(/\b([ABCDF][+-]?)\b/);
  const grade = gradeMatch ? gradeMatch[1] : "N/A";

  const hwId = crypto.randomUUID().slice(0, 12);
  await ensureNewFeatureTables(env.DB);
  await env.DB.prepare(
    "INSERT INTO homework_submissions (id, student_id, subject, assignment_text, feedback, grade) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(hwId, studentId, subject, text, feedback, grade).run();

  // Grant achievement for submitting homework
  const badge = await grantAchievement(env.DB, studentId, "homework_hero", "Homework Hero", "Submitted homework for AI review");

  return json({
    id: hwId,
    grade,
    feedback,
    subject,
    new_badge: badge,
  });
}

async function handleGetHomework(hwId, env) {
  if (!hwId) return json({ error: "Missing homework id" }, 400);
  await ensureNewFeatureTables(env.DB);

  const row = await env.DB.prepare(
    "SELECT * FROM homework_submissions WHERE id = ?"
  ).bind(hwId).first();

  if (!row) return json({ error: "Homework not found" }, 404);
  return json(row);
}


// ══════════════════════════════════════════════════════════════════════════════
// 8. ACHIEVEMENT SYSTEM — /api/achievements
// ══════════════════════════════════════════════════════════════════════════════

const BADGE_CATALOG = {
  first_question: { name: "First Question", desc: "Asked your first question" },
  study_buddy: { name: "Study Buddy", desc: "Joined a peer study session" },
  perfect_score: { name: "Perfect Score", desc: "Got 100% on a quiz" },
  honor_roll: { name: "Honor Roll", desc: "Scored 80%+ on a quiz" },
  homework_hero: { name: "Homework Hero", desc: "Submitted homework for review" },
  flashcard_master: { name: "Flashcard Master", desc: "Created 5+ flashcard decks" },
  quiz_streak_3: { name: "Quiz Streak", desc: "Took 3 quizzes in a row" },
  quiz_streak_10: { name: "Quiz Machine", desc: "Took 10 quizzes total" },
  five_subjects: { name: "Renaissance Learner", desc: "Studied 5 different subjects" },
  night_owl: { name: "Night Owl", desc: "Studied after midnight" },
  early_bird: { name: "Early Bird", desc: "Studied before 7am" },
  plan_maker: { name: "Plan Maker", desc: "Created a study plan" },
  socratic_10: { name: "Deep Thinker", desc: "Had 10+ message Socratic conversations" },
  subject_mastery: { name: "Subject Master", desc: "Scored 90%+ average in a subject" },
  path_complete: { name: "Path Complete", desc: "Completed a learning path" },
  lesson_streak_5: { name: "Lesson Streak", desc: "Completed 5 video lessons" },
  lesson_master: { name: "Lesson Master", desc: "Completed 20 video lessons" },
  competition_perfect: { name: "Competition Ace", desc: "Got 100% in a competition" },
  competitor: { name: "Competitor", desc: "Entered a timed competition" },
  group_learner: { name: "Group Learner", desc: "Joined a study group" },
  certified: { name: "Certified", desc: "Earned a subject certification" },
  first_timer: { name: "First Timer", desc: "Completed your first study timer session" },
  study_machine: { name: "Study Machine", desc: "Completed 10 study timer sessions" },
  laser_focus: { name: "Laser Focus", desc: "Scored 90%+ focus in a study session" },
  milestone_achiever: { name: "Milestone Achiever", desc: "Completed a learning milestone" },
  milestone_master: { name: "Milestone Master", desc: "Completed 5 learning milestones" },
};

async function grantAchievement(db, studentId, badgeId, badgeName, badgeDesc) {
  if (!studentId || studentId === "anonymous") return null;

  try {
    // Check if already earned
    const existing = await db.prepare(
      "SELECT id FROM achievements WHERE student_id = ? AND badge_id = ?"
    ).bind(studentId, badgeId).first();

    if (existing) return null; // Already has this badge

    const id = crypto.randomUUID().slice(0, 12);
    await db.prepare(
      "INSERT INTO achievements (id, student_id, badge_id, badge_name, badge_desc) VALUES (?, ?, ?, ?, ?)"
    ).bind(id, studentId, badgeId, badgeName, badgeDesc).run();

    return { badge_id: badgeId, name: badgeName, description: badgeDesc, earned: true };
  } catch {
    return null;
  }
}

async function handleAchievements(request, env) {
  await ensureNewFeatureTables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id");

  if (!studentId) {
    // Return the full badge catalog
    return json({
      catalog: BADGE_CATALOG,
      total_badges: Object.keys(BADGE_CATALOG).length,
    });
  }

  // Get earned badges
  const earned = await env.DB.prepare(
    "SELECT badge_id, badge_name, badge_desc, earned_at FROM achievements WHERE student_id = ? ORDER BY earned_at DESC"
  ).bind(studentId).all();

  const earnedIds = new Set((earned.results || []).map(b => b.badge_id));
  const unearned = Object.entries(BADGE_CATALOG)
    .filter(([id]) => !earnedIds.has(id))
    .map(([id, badge]) => ({ badge_id: id, ...badge }));

  // Check for new achievements based on current stats
  const newBadges = [];

  // Check flashcard master (5+ decks)
  const deckCount = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM flashcard_decks WHERE student_id = ?"
  ).bind(studentId).first();
  if ((deckCount?.c || 0) >= 5) {
    const b = await grantAchievement(env.DB, studentId, "flashcard_master", "Flashcard Master", "Created 5+ flashcard decks");
    if (b) newBadges.push(b);
  }

  // Check quiz streak
  const quizCount = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM quiz_results WHERE student_id = ?"
  ).bind(studentId).first();
  if ((quizCount?.c || 0) >= 3) {
    const b = await grantAchievement(env.DB, studentId, "quiz_streak_3", "Quiz Streak", "Took 3 quizzes");
    if (b) newBadges.push(b);
  }
  if ((quizCount?.c || 0) >= 10) {
    const b = await grantAchievement(env.DB, studentId, "quiz_streak_10", "Quiz Machine", "Took 10 quizzes total");
    if (b) newBadges.push(b);
  }

  // Check subject mastery
  const mastery = await env.DB.prepare(
    "SELECT subject FROM quiz_results WHERE student_id = ? GROUP BY subject HAVING AVG(score) >= 90"
  ).bind(studentId).all();
  if ((mastery.results || []).length > 0) {
    const b = await grantAchievement(env.DB, studentId, "subject_mastery", "Subject Master", "Scored 90%+ average in a subject");
    if (b) newBadges.push(b);
  }

  // Check five subjects
  const subjectCount = await env.DB.prepare(
    "SELECT COUNT(DISTINCT subject) as c FROM quiz_results WHERE student_id = ?"
  ).bind(studentId).first();
  if ((subjectCount?.c || 0) >= 5) {
    const b = await grantAchievement(env.DB, studentId, "five_subjects", "Renaissance Learner", "Studied 5 different subjects");
    if (b) newBadges.push(b);
  }

  // Check study plan badge
  const planCount = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM study_plans WHERE student_id = ?"
  ).bind(studentId).first();
  if ((planCount?.c || 0) >= 1) {
    const b = await grantAchievement(env.DB, studentId, "plan_maker", "Plan Maker", "Created a study plan");
    if (b) newBadges.push(b);
  }

  return json({
    student_id: studentId,
    earned: earned.results || [],
    earned_count: (earned.results || []).length + newBadges.length,
    total_available: Object.keys(BADGE_CATALOG).length,
    unearned,
    new_badges: newBadges,
    progress: `${((earned.results || []).length + newBadges.length)}/${Object.keys(BADGE_CATALOG).length} badges earned`,
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 9. LEARNING PATHS — /api/paths
// ══════════════════════════════════════════════════════════════════════════════

const CURATED_PATHS = [
  {
    id: "algebra-mastery",
    title: "Algebra Mastery",
    subject: "math",
    description: "Master algebra from fundamentals to advanced topics in 6 weeks. Covers equations, functions, graphing, and problem-solving strategies.",
    difficulty: "beginner",
    weeks: 6,
    prerequisites: ["basic arithmetic", "fractions", "decimals"],
    milestones: [
      { week: 1, title: "Linear Equations", description: "Solve one- and two-step equations", quiz_topic: "linear equations" },
      { week: 2, title: "Inequalities & Absolute Value", description: "Graph and solve inequalities", quiz_topic: "inequalities" },
      { week: 3, title: "Systems of Equations", description: "Substitution and elimination methods", quiz_topic: "systems of equations" },
      { week: 4, title: "Polynomials & Factoring", description: "Factor quadratics and polynomials", quiz_topic: "factoring" },
      { week: 5, title: "Quadratic Equations", description: "Quadratic formula, completing the square", quiz_topic: "quadratic equations" },
      { week: 6, title: "Functions & Graphing", description: "Domain, range, transformations", quiz_topic: "functions" },
    ],
    modules: [
      { title: "Variables & Expressions", topics: ["variables", "order-of-operations", "combining-like-terms"] },
      { title: "Equations", topics: ["one-step", "two-step", "multi-step", "word-problems"] },
      { title: "Inequalities", topics: ["graphing", "compound", "absolute-value"] },
      { title: "Linear Functions", topics: ["slope", "intercepts", "graphing-lines", "parallel-perpendicular"] },
      { title: "Systems", topics: ["graphing-method", "substitution", "elimination"] },
      { title: "Polynomials", topics: ["adding-subtracting", "multiplying", "factoring-gcf", "factoring-trinomials"] },
      { title: "Quadratics", topics: ["factoring", "quadratic-formula", "completing-square", "discriminant"] },
      { title: "Functions", topics: ["domain-range", "notation", "transformations", "composition"] },
    ],
  },
  {
    id: "ap-physics-prep",
    title: "AP Physics 1 Prep",
    subject: "science",
    description: "Comprehensive 8-week preparation for the AP Physics 1 exam. Covers mechanics, energy, waves, and circuits.",
    difficulty: "advanced",
    weeks: 8,
    prerequisites: ["algebra", "trigonometry"],
    milestones: [
      { week: 1, title: "Kinematics", description: "Motion in 1D and 2D", quiz_topic: "kinematics" },
      { week: 2, title: "Newton's Laws", description: "Forces, free-body diagrams", quiz_topic: "newtons laws" },
      { week: 3, title: "Circular Motion & Gravity", description: "Centripetal force, orbits", quiz_topic: "circular motion" },
      { week: 4, title: "Energy & Work", description: "Conservation of energy, power", quiz_topic: "work and energy" },
      { week: 5, title: "Momentum", description: "Impulse, collisions, conservation", quiz_topic: "momentum" },
      { week: 6, title: "Rotation", description: "Torque, angular momentum", quiz_topic: "rotation" },
      { week: 7, title: "Waves & Sound", description: "Wave properties, interference", quiz_topic: "waves" },
      { week: 8, title: "Circuits", description: "Ohm's law, series/parallel", quiz_topic: "electricity" },
    ],
    modules: [
      { title: "Kinematics", topics: ["displacement", "velocity", "acceleration", "projectile-motion", "relative-motion"] },
      { title: "Dynamics", topics: ["newtons-laws", "free-body-diagrams", "friction", "inclined-planes"] },
      { title: "Circular Motion", topics: ["centripetal-acceleration", "gravitational-force", "orbits"] },
      { title: "Energy", topics: ["work", "kinetic-energy", "potential-energy", "conservation", "power"] },
      { title: "Momentum", topics: ["impulse", "elastic-collisions", "inelastic-collisions", "center-of-mass"] },
      { title: "Rotation", topics: ["torque", "moment-of-inertia", "angular-momentum", "rotational-kinematics"] },
      { title: "Waves", topics: ["wave-properties", "standing-waves", "sound", "interference", "doppler-effect"] },
      { title: "Circuits", topics: ["current", "resistance", "ohms-law", "series-parallel", "kirchhoffs-rules"] },
    ],
  },
  {
    id: "calculus-foundations",
    title: "Calculus Foundations",
    subject: "math",
    description: "Build a solid calculus foundation in 8 weeks. From limits to integrals with real-world applications.",
    difficulty: "advanced",
    weeks: 8,
    prerequisites: ["precalculus", "trigonometry"],
    milestones: [
      { week: 1, title: "Limits", description: "Concept of limits, continuity", quiz_topic: "limits" },
      { week: 2, title: "Derivatives — Definition", description: "Limit definition, basic rules", quiz_topic: "derivatives" },
      { week: 3, title: "Derivative Rules", description: "Product, quotient, chain rule", quiz_topic: "chain rule" },
      { week: 4, title: "Applications of Derivatives", description: "Related rates, optimization", quiz_topic: "optimization" },
      { week: 5, title: "Curve Sketching", description: "Concavity, inflection points", quiz_topic: "derivatives" },
      { week: 6, title: "Integrals — Antiderivatives", description: "Fundamental theorem of calculus", quiz_topic: "integrals" },
      { week: 7, title: "Integration Techniques", description: "U-sub, by parts", quiz_topic: "integration by parts" },
      { week: 8, title: "Applications of Integrals", description: "Area, volume, average value", quiz_topic: "integrals" },
    ],
    modules: [
      { title: "Limits", topics: ["intuitive-limits", "limit-laws", "squeeze-theorem", "continuity", "IVT"] },
      { title: "Derivatives", topics: ["limit-definition", "power-rule", "trig-derivatives", "exponential-log"] },
      { title: "Derivative Rules", topics: ["product-rule", "quotient-rule", "chain-rule", "implicit-differentiation"] },
      { title: "Applications", topics: ["related-rates", "optimization", "linear-approximation", "lhopitals-rule"] },
      { title: "Curve Analysis", topics: ["increasing-decreasing", "concavity", "inflection-points", "curve-sketching"] },
      { title: "Integrals", topics: ["antiderivatives", "definite-integrals", "FTC", "net-change"] },
      { title: "Techniques", topics: ["u-substitution", "integration-by-parts", "partial-fractions", "trig-integrals"] },
      { title: "Applications", topics: ["area-between-curves", "volumes-of-revolution", "average-value", "arc-length"] },
    ],
  },
  {
    id: "python-programming",
    title: "Python Programming",
    subject: "cs",
    description: "Learn Python from scratch in 5 weeks. Variables, control flow, functions, OOP, and real projects.",
    difficulty: "beginner",
    weeks: 5,
    prerequisites: [],
    milestones: [
      { week: 1, title: "Basics", description: "Variables, types, I/O", quiz_topic: "python basics" },
      { week: 2, title: "Control Flow", description: "If/else, loops, logic", quiz_topic: "python loops" },
      { week: 3, title: "Functions", description: "Define, call, return, scope", quiz_topic: "python functions" },
      { week: 4, title: "Data Structures", description: "Lists, dicts, sets, tuples", quiz_topic: "python data structures" },
      { week: 5, title: "OOP & Projects", description: "Classes, objects, inheritance", quiz_topic: "python OOP" },
    ],
    modules: [
      { title: "Getting Started", topics: ["installation", "hello-world", "variables", "data-types", "input-output"] },
      { title: "Control Flow", topics: ["if-else", "for-loops", "while-loops", "boolean-logic", "nested-loops"] },
      { title: "Functions", topics: ["defining-functions", "parameters", "return-values", "scope", "lambda"] },
      { title: "Data Structures", topics: ["lists", "dictionaries", "sets", "tuples", "list-comprehensions"] },
      { title: "OOP", topics: ["classes", "objects", "methods", "inheritance", "polymorphism", "encapsulation"] },
    ],
  },
  {
    id: "essay-writing-mastery",
    title: "Essay Writing Mastery",
    subject: "english",
    description: "Master academic essay writing in 4 weeks. Thesis statements, structure, argumentation, and revision.",
    difficulty: "intermediate",
    weeks: 4,
    prerequisites: ["basic grammar"],
    milestones: [
      { week: 1, title: "Thesis & Structure", description: "Craft strong thesis statements and outlines", quiz_topic: "thesis statements" },
      { week: 2, title: "Body Paragraphs", description: "Topic sentences, evidence, analysis", quiz_topic: "essay structure" },
      { week: 3, title: "Argumentation", description: "Claims, counterclaims, rhetoric", quiz_topic: "argumentation" },
      { week: 4, title: "Revision & Style", description: "Editing, voice, polish", quiz_topic: "essay writing" },
    ],
    modules: [
      { title: "Foundation", topics: ["brainstorming", "thesis-statements", "outlining", "five-paragraph-structure"] },
      { title: "Body Paragraphs", topics: ["topic-sentences", "evidence", "analysis", "transitions"] },
      { title: "Argumentation", topics: ["claims", "counterclaims", "logical-fallacies", "persuasive-techniques"] },
      { title: "Revision", topics: ["self-editing", "peer-review", "style-guide", "citations"] },
    ],
  },
  {
    id: "chemistry-fundamentals",
    title: "Chemistry Fundamentals",
    subject: "science",
    description: "Core chemistry concepts in 6 weeks. Atomic structure through reactions and stoichiometry.",
    difficulty: "intermediate",
    weeks: 6,
    prerequisites: ["algebra"],
    milestones: [
      { week: 1, title: "Atomic Structure", description: "Atoms, electrons, periodic trends", quiz_topic: "atomic structure" },
      { week: 2, title: "Chemical Bonding", description: "Ionic, covalent, metallic bonds", quiz_topic: "chemical bonding" },
      { week: 3, title: "Naming & Formulas", description: "Nomenclature, molecular formulas", quiz_topic: "chemical nomenclature" },
      { week: 4, title: "Reactions", description: "Types of reactions, balancing", quiz_topic: "chemical reactions" },
      { week: 5, title: "Stoichiometry", description: "Moles, mass, limiting reagents", quiz_topic: "stoichiometry" },
      { week: 6, title: "Solutions & Acids/Bases", description: "Concentration, pH, titrations", quiz_topic: "acids and bases" },
    ],
    modules: [
      { title: "Atoms", topics: ["atomic-structure", "electron-configuration", "periodic-table", "periodic-trends"] },
      { title: "Bonding", topics: ["ionic-bonds", "covalent-bonds", "lewis-structures", "VSEPR", "polarity"] },
      { title: "Nomenclature", topics: ["naming-ionic", "naming-covalent", "naming-acids", "molecular-formulas"] },
      { title: "Reactions", topics: ["synthesis", "decomposition", "single-replacement", "double-replacement", "combustion", "balancing"] },
      { title: "Stoichiometry", topics: ["mole-concept", "molar-mass", "mole-ratios", "limiting-reagent", "percent-yield"] },
      { title: "Solutions", topics: ["concentration", "dilution", "acids-bases", "pH-scale", "titration"] },
    ],
  },
];

async function handleGetPaths(request, env) {
  await ensureV4Tables(env.DB);
  const url = new URL(request.url);
  const pathId = url.searchParams.get("id");
  const subject = url.searchParams.get("subject");
  const studentId = url.searchParams.get("student_id");

  if (pathId) {
    const path = CURATED_PATHS.find(p => p.id === pathId);
    if (!path) {
      const custom = await env.DB.prepare("SELECT * FROM learning_paths WHERE id = ?").bind(pathId).first();
      if (!custom) return json({ error: "Path not found" }, 404);
      return json({ path: { ...custom, milestones: JSON.parse(custom.milestones || "[]"), modules: JSON.parse(custom.modules || "[]"), prerequisites: JSON.parse(custom.prerequisites || "[]") } });
    }
    // If student_id provided, include their enrollment info
    let enrollment = null;
    if (studentId) {
      enrollment = await env.DB.prepare("SELECT * FROM path_enrollments WHERE path_id = ? AND student_id = ?").bind(pathId, studentId).first();
      if (enrollment) enrollment.completed_milestones = JSON.parse(enrollment.completed_milestones || "[]");
    }
    return json({ path, enrollment });
  }

  let paths = [...CURATED_PATHS];
  if (subject) paths = paths.filter(p => p.subject === subject);

  // Also fetch custom paths from DB
  const customPaths = await env.DB.prepare(
    subject ? "SELECT * FROM learning_paths WHERE subject = ? ORDER BY created_at DESC" : "SELECT * FROM learning_paths ORDER BY created_at DESC"
  ).bind(...(subject ? [subject] : [])).all();

  const customs = (customPaths.results || []).map(p => ({
    ...p, milestones: JSON.parse(p.milestones || "[]"), modules: JSON.parse(p.modules || "[]"), prerequisites: JSON.parse(p.prerequisites || "[]"),
  }));

  return json({ paths: [...paths, ...customs], total: paths.length + customs.length });
}

async function handleCreatePath(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.title || !body?.subject) return json({ error: "Missing title and subject" }, 400);

  await ensureV4Tables(env.DB);
  const pathId = crypto.randomUUID().slice(0, 12);

  await env.DB.prepare(
    "INSERT INTO learning_paths (id, title, subject, description, difficulty, weeks, prerequisites, milestones, modules) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(
    pathId, body.title, body.subject, body.description || "",
    body.difficulty || "intermediate", body.weeks || 4,
    JSON.stringify(body.prerequisites || []),
    JSON.stringify(body.milestones || []),
    JSON.stringify(body.modules || [])
  ).run();

  return json({ id: pathId, title: body.title, subject: body.subject, created: true });
}

async function handleEnrollPath(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.path_id || !body?.student_id) return json({ error: "Missing path_id and student_id" }, 400);

  await ensureV4Tables(env.DB);

  // Check if already enrolled
  const existing = await env.DB.prepare(
    "SELECT id FROM path_enrollments WHERE path_id = ? AND student_id = ?"
  ).bind(body.path_id, body.student_id).first();
  if (existing) return json({ error: "Already enrolled in this path", enrollment_id: existing.id }, 409);

  const enrollId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO path_enrollments (id, path_id, student_id) VALUES (?, ?, ?)"
  ).bind(enrollId, body.path_id, body.student_id).run();

  return json({ enrollment_id: enrollId, path_id: body.path_id, status: "active", message: "Enrolled successfully. Start with Module 1." });
}

async function handlePathProgress(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.path_id || !body?.student_id) return json({ error: "Missing path_id and student_id" }, 400);

  await ensureV4Tables(env.DB);

  const enrollment = await env.DB.prepare(
    "SELECT * FROM path_enrollments WHERE path_id = ? AND student_id = ?"
  ).bind(body.path_id, body.student_id).first();
  if (!enrollment) return json({ error: "Not enrolled in this path" }, 404);

  const completedMilestones = JSON.parse(enrollment.completed_milestones || "[]");

  if (body.complete_milestone !== undefined) {
    if (!completedMilestones.includes(body.complete_milestone)) {
      completedMilestones.push(body.complete_milestone);
    }
  }

  const currentModule = body.current_module !== undefined ? body.current_module : enrollment.current_module;

  await env.DB.prepare(
    "UPDATE path_enrollments SET current_module = ?, completed_milestones = ?, last_activity = datetime('now') WHERE path_id = ? AND student_id = ?"
  ).bind(currentModule, JSON.stringify(completedMilestones), body.path_id, body.student_id).run();

  // Check for path completion
  const path = CURATED_PATHS.find(p => p.id === body.path_id);
  const totalMilestones = path ? path.milestones.length : 0;
  const completed = completedMilestones.length >= totalMilestones && totalMilestones > 0;

  if (completed) {
    await env.DB.prepare(
      "UPDATE path_enrollments SET status = 'completed' WHERE path_id = ? AND student_id = ?"
    ).bind(body.path_id, body.student_id).run();
    await grantAchievement(env.DB, body.student_id, "path_complete", "Path Complete", "Completed a learning path");
  }

  return json({
    path_id: body.path_id,
    current_module: currentModule,
    completed_milestones: completedMilestones,
    total_milestones: totalMilestones,
    progress_percent: totalMilestones > 0 ? Math.round((completedMilestones.length / totalMilestones) * 100) : 0,
    path_completed: completed,
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 10. WHITEBOARD — /api/whiteboard
// ══════════════════════════════════════════════════════════════════════════════

async function handleCreateWhiteboard(request, env) {
  const body = await request.json().catch(() => null);
  const title = body?.title || "Untitled Board";
  const studentId = body?.student_id || "anonymous";
  const subject = body?.subject || "general";

  await ensureV4Tables(env.DB);
  const boardId = crypto.randomUUID().slice(0, 12);

  const initialData = JSON.stringify({
    objects: [],
    background: "#0a0a0a",
    gridEnabled: true,
    gridSize: 20,
  });

  await env.DB.prepare(
    "INSERT INTO whiteboards (id, title, student_id, subject, board_data) VALUES (?, ?, ?, ?, ?)"
  ).bind(boardId, title, studentId, subject, initialData).run();

  return json({
    id: boardId,
    title,
    subject,
    board_data: JSON.parse(initialData),
    message: "Whiteboard created. Use /api/whiteboard/save to save your work.",
  });
}

async function handleGetWhiteboards(request, env) {
  await ensureV4Tables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id") || "anonymous";

  const boards = await env.DB.prepare(
    "SELECT id, title, subject, created_at, updated_at FROM whiteboards WHERE student_id = ? ORDER BY updated_at DESC LIMIT 50"
  ).bind(studentId).all();

  return json({ boards: boards.results || [] });
}

async function handleSaveWhiteboard(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.board_id || !body?.board_data) return json({ error: "Missing board_id and board_data" }, 400);

  await ensureV4Tables(env.DB);

  const board = await env.DB.prepare("SELECT id FROM whiteboards WHERE id = ?").bind(body.board_id).first();
  if (!board) return json({ error: "Whiteboard not found" }, 404);

  const boardData = typeof body.board_data === "string" ? body.board_data : JSON.stringify(body.board_data);

  await env.DB.prepare(
    "UPDATE whiteboards SET board_data = ?, title = COALESCE(?, title), updated_at = datetime('now') WHERE id = ?"
  ).bind(boardData, body.title || null, body.board_id).run();

  return json({ board_id: body.board_id, saved: true, updated_at: new Date().toISOString() });
}

async function handleLoadWhiteboard(boardId, env) {
  if (!boardId) return json({ error: "Missing board id" }, 400);
  await ensureV4Tables(env.DB);

  const board = await env.DB.prepare("SELECT * FROM whiteboards WHERE id = ?").bind(boardId).first();
  if (!board) return json({ error: "Whiteboard not found" }, 404);

  return json({
    ...board,
    board_data: JSON.parse(board.board_data || '{"objects":[],"background":"#0a0a0a"}'),
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 11. VIDEO LESSONS — /api/lessons
// ══════════════════════════════════════════════════════════════════════════════

const LESSON_CATALOG = [
  { id: "calc-limits-intro", title: "Introduction to Limits", subject: "math", topic: "calculus", description: "What are limits? Understand the fundamental concept that powers all of calculus.", difficulty: "intermediate", duration_minutes: 15, order_index: 1 },
  { id: "calc-derivatives-def", title: "The Derivative — Definition", subject: "math", topic: "calculus", description: "Discover derivatives through the limit definition and see how they measure instantaneous rate of change.", difficulty: "intermediate", duration_minutes: 20, order_index: 2 },
  { id: "calc-chain-rule", title: "Chain Rule Explained", subject: "math", topic: "calculus", description: "Master the chain rule for differentiating composite functions. The most-used rule in calculus.", difficulty: "intermediate", duration_minutes: 18, order_index: 3 },
  { id: "alg-quadratics", title: "Solving Quadratic Equations", subject: "math", topic: "algebra", description: "Three methods: factoring, completing the square, and the quadratic formula. When to use each.", difficulty: "beginner", duration_minutes: 22, order_index: 1 },
  { id: "alg-systems", title: "Systems of Equations", subject: "math", topic: "algebra", description: "Solve systems using graphing, substitution, and elimination. Real-world applications.", difficulty: "beginner", duration_minutes: 25, order_index: 2 },
  { id: "phys-kinematics", title: "Kinematics — Motion in 1D", subject: "science", topic: "physics", description: "Position, velocity, acceleration. The kinematic equations and how to use them.", difficulty: "intermediate", duration_minutes: 20, order_index: 1 },
  { id: "phys-newtons-laws", title: "Newton's Three Laws", subject: "science", topic: "physics", description: "Understand inertia, F=ma, and action-reaction. Free-body diagrams included.", difficulty: "intermediate", duration_minutes: 25, order_index: 2 },
  { id: "phys-energy", title: "Work, Energy, and Power", subject: "science", topic: "physics", description: "Conservation of energy, kinetic vs potential, work-energy theorem.", difficulty: "intermediate", duration_minutes: 22, order_index: 3 },
  { id: "chem-stoich", title: "Stoichiometry Made Simple", subject: "science", topic: "chemistry", description: "Mole ratios, limiting reagents, and percent yield. Step-by-step problem solving.", difficulty: "intermediate", duration_minutes: 28, order_index: 1 },
  { id: "chem-bonding", title: "Chemical Bonding", subject: "science", topic: "chemistry", description: "Ionic vs covalent bonds, Lewis structures, VSEPR theory for molecular geometry.", difficulty: "intermediate", duration_minutes: 24, order_index: 2 },
  { id: "bio-cell", title: "Cell Biology Essentials", subject: "science", topic: "biology", description: "Cell structure, organelles, and the difference between prokaryotic and eukaryotic cells.", difficulty: "beginner", duration_minutes: 18, order_index: 1 },
  { id: "bio-genetics", title: "Genetics — From Mendel to DNA", subject: "science", topic: "biology", description: "Punnett squares, inheritance patterns, DNA structure and replication.", difficulty: "intermediate", duration_minutes: 30, order_index: 2 },
  { id: "py-basics", title: "Python — Getting Started", subject: "cs", topic: "python", description: "Variables, data types, input/output. Write your first Python program.", difficulty: "beginner", duration_minutes: 15, order_index: 1 },
  { id: "py-functions", title: "Python Functions", subject: "cs", topic: "python", description: "Define functions, parameters, return values, scope. Clean code with functions.", difficulty: "beginner", duration_minutes: 20, order_index: 2 },
  { id: "py-oop", title: "Python OOP", subject: "cs", topic: "python", description: "Classes, objects, inheritance, polymorphism. Object-oriented design in Python.", difficulty: "intermediate", duration_minutes: 25, order_index: 3 },
  { id: "js-dom", title: "JavaScript & the DOM", subject: "cs", topic: "javascript", description: "Select elements, handle events, manipulate the page. Make websites interactive.", difficulty: "beginner", duration_minutes: 22, order_index: 1 },
  { id: "eng-thesis", title: "Crafting a Thesis Statement", subject: "english", topic: "essay-writing", description: "How to write a clear, arguable thesis statement that anchors your entire essay.", difficulty: "beginner", duration_minutes: 12, order_index: 1 },
  { id: "eng-evidence", title: "Using Evidence Effectively", subject: "english", topic: "essay-writing", description: "How to integrate quotes, paraphrase, and analyze evidence in your body paragraphs.", difficulty: "intermediate", duration_minutes: 15, order_index: 2 },
  { id: "econ-supply-demand", title: "Supply and Demand", subject: "economics", topic: "microeconomics", description: "The fundamental model of economics. Equilibrium, shifts, and price determination.", difficulty: "beginner", duration_minutes: 20, order_index: 1 },
  { id: "stats-normal", title: "The Normal Distribution", subject: "math", topic: "statistics", description: "Bell curves, z-scores, and the 68-95-99.7 rule. The most important distribution in statistics.", difficulty: "intermediate", duration_minutes: 18, order_index: 1 },
];

async function handleGetLessons(request, env) {
  await ensureV4Tables(env.DB);
  const url = new URL(request.url);
  const subject = url.searchParams.get("subject");
  const topic = url.searchParams.get("topic");
  const studentId = url.searchParams.get("student_id");
  const lessonId = url.searchParams.get("id");

  if (lessonId) {
    const lesson = LESSON_CATALOG.find(l => l.id === lessonId);
    if (!lesson) return json({ error: "Lesson not found" }, 404);
    let completion = null;
    if (studentId) {
      completion = await env.DB.prepare(
        "SELECT * FROM lesson_completions WHERE lesson_id = ? AND student_id = ?"
      ).bind(lessonId, studentId).first();
    }
    return json({ lesson, completion });
  }

  let lessons = [...LESSON_CATALOG];
  if (subject) lessons = lessons.filter(l => l.subject === subject);
  if (topic) lessons = lessons.filter(l => l.topic === topic);

  // Also load custom lessons from DB
  const customQuery = subject
    ? env.DB.prepare("SELECT * FROM video_lessons WHERE subject = ? ORDER BY order_index ASC").bind(subject)
    : env.DB.prepare("SELECT * FROM video_lessons ORDER BY order_index ASC");
  const customLessons = await customQuery.all();

  // Get completion stats if student_id provided
  let completions = {};
  if (studentId) {
    const comps = await env.DB.prepare(
      "SELECT lesson_id, completed FROM lesson_completions WHERE student_id = ?"
    ).bind(studentId).all();
    for (const c of (comps.results || [])) {
      completions[c.lesson_id] = Boolean(c.completed);
    }
  }

  const allLessons = [...lessons, ...(customLessons.results || [])].map(l => ({
    ...l,
    completed: completions[l.id] || false,
  }));

  return json({
    lessons: allLessons,
    total: allLessons.length,
    completed: Object.values(completions).filter(Boolean).length,
  });
}

async function handleCreateLesson(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.title || !body?.subject) return json({ error: "Missing title and subject" }, 400);

  await ensureV4Tables(env.DB);
  const lessonId = crypto.randomUUID().slice(0, 12);

  await env.DB.prepare(
    "INSERT INTO video_lessons (id, title, subject, topic, description, video_url, duration_minutes, difficulty, order_index, transcript) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(
    lessonId, body.title, body.subject, body.topic || "", body.description || "",
    body.video_url || "", body.duration_minutes || 0, body.difficulty || "intermediate",
    body.order_index || 0, body.transcript || ""
  ).run();

  return json({ id: lessonId, title: body.title, created: true });
}

async function handleCompleteLesson(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.lesson_id || !body?.student_id) return json({ error: "Missing lesson_id and student_id" }, 400);

  await ensureV4Tables(env.DB);

  // Check if already completed
  const existing = await env.DB.prepare(
    "SELECT id FROM lesson_completions WHERE lesson_id = ? AND student_id = ?"
  ).bind(body.lesson_id, body.student_id).first();

  if (existing) {
    await env.DB.prepare(
      "UPDATE lesson_completions SET watch_time_seconds = COALESCE(?, watch_time_seconds), completed = 1, completed_at = datetime('now'), notes = COALESCE(?, notes) WHERE id = ?"
    ).bind(body.watch_time_seconds || null, body.notes || null, existing.id).run();
  } else {
    const compId = crypto.randomUUID().slice(0, 12);
    await env.DB.prepare(
      "INSERT INTO lesson_completions (id, lesson_id, student_id, watch_time_seconds, completed, notes) VALUES (?, ?, ?, ?, 1, ?)"
    ).bind(compId, body.lesson_id, body.student_id, body.watch_time_seconds || 0, body.notes || "").run();
  }

  // Count total completions for this student
  const totalCompleted = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM lesson_completions WHERE student_id = ? AND completed = 1"
  ).bind(body.student_id).first();

  if ((totalCompleted?.c || 0) >= 5) {
    await grantAchievement(env.DB, body.student_id, "lesson_streak_5", "Lesson Streak", "Completed 5 video lessons");
  }
  if ((totalCompleted?.c || 0) >= 20) {
    await grantAchievement(env.DB, body.student_id, "lesson_master", "Lesson Master", "Completed 20 video lessons");
  }

  return json({ lesson_id: body.lesson_id, completed: true, total_completed: totalCompleted?.c || 0 });
}


// ══════════════════════════════════════════════════════════════════════════════
// 12. COMPETITION MODE — /api/compete
// ══════════════════════════════════════════════════════════════════════════════

async function handleCreateCompetition(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.subject) return json({ error: "Missing subject" }, 400);

  const subject = body.subject;
  const topic = body.topic || subject;
  const difficulty = body.difficulty || "medium";
  const questionCount = Math.min(body.question_count || 10, 20);
  const timeLimit = body.time_limit_seconds || 300;
  const season = body.season || `Season ${new Date().getFullYear()}`;

  // Generate competition questions via AI
  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: `You are a quiz competition question generator. Generate exactly ${questionCount} multiple-choice questions about "${topic}" at ${difficulty} difficulty for a timed competition.

Return ONLY a JSON array. Each question must have:
- "question": the question text
- "options": array of exactly 4 strings
- "correct": index of correct answer (0-3)
- "points": point value (1 for easy, 2 for medium, 3 for hard)
- "explanation": brief explanation

Make questions challenging but fair. Vary the difficulty within the set.` },
      { role: "user", content: `Generate ${questionCount} competition questions about: ${topic}` },
    ],
    max_tokens: 2000,
    temperature: 0.5,
  });

  const raw = (result?.response || "").trim();
  let questions;
  try {
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    questions = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(raw);
  } catch {
    return json({ error: "Could not generate competition questions. Try again." }, 500);
  }

  const validQuestions = questions.filter(q =>
    q.question && Array.isArray(q.options) && q.options.length >= 2 && typeof q.correct === "number"
  ).slice(0, questionCount);

  if (validQuestions.length === 0) return json({ error: "Failed to generate valid questions" }, 500);

  await ensureV4Tables(env.DB);
  const compId = crypto.randomUUID().slice(0, 12);
  const endsAt = new Date(Date.now() + 7 * 86400000).toISOString(); // 7-day window

  await env.DB.prepare(
    "INSERT INTO competitions (id, title, subject, topic, difficulty, time_limit_seconds, question_count, questions, season, ends_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(
    compId, body.title || `${topic} Challenge`, subject, topic, difficulty,
    timeLimit, validQuestions.length, JSON.stringify(validQuestions), season, endsAt
  ).run();

  return json({
    competition_id: compId,
    title: body.title || `${topic} Challenge`,
    subject,
    topic,
    difficulty,
    time_limit_seconds: timeLimit,
    question_count: validQuestions.length,
    questions: validQuestions.map(q => ({ question: q.question, options: q.options, points: q.points || 1 })),
    season,
    ends_at: endsAt,
  });
}

async function handleGetCompetitions(request, env) {
  await ensureV4Tables(env.DB);
  const url = new URL(request.url);
  const subject = url.searchParams.get("subject");
  const status = url.searchParams.get("status") || "open";

  let query = "SELECT id, title, subject, topic, difficulty, time_limit_seconds, question_count, season, status, created_at, ends_at FROM competitions WHERE status = ?";
  const params = [status];
  if (subject) {
    query += " AND subject = ?";
    params.push(subject);
  }
  query += " ORDER BY created_at DESC LIMIT 50";

  const competitions = await env.DB.prepare(query).bind(...params).all();

  // Get entry counts
  const comps = [];
  for (const comp of (competitions.results || [])) {
    const entries = await env.DB.prepare(
      "SELECT COUNT(*) as c FROM competition_entries WHERE competition_id = ?"
    ).bind(comp.id).first();
    comps.push({ ...comp, entries: entries?.c || 0 });
  }

  return json({ competitions: comps });
}

async function handleCompetitionSubmit(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.competition_id || !body?.student_id || !body?.answers) {
    return json({ error: "Missing competition_id, student_id, and answers" }, 400);
  }

  await ensureV4Tables(env.DB);

  const comp = await env.DB.prepare("SELECT * FROM competitions WHERE id = ?").bind(body.competition_id).first();
  if (!comp) return json({ error: "Competition not found" }, 404);

  // Check if already submitted
  const existing = await env.DB.prepare(
    "SELECT id FROM competition_entries WHERE competition_id = ? AND student_id = ?"
  ).bind(body.competition_id, body.student_id).first();
  if (existing) return json({ error: "Already submitted for this competition" }, 409);

  const questions = JSON.parse(comp.questions);
  let totalPoints = 0;
  let earnedPoints = 0;
  let correct = 0;

  for (let i = 0; i < questions.length; i++) {
    const pts = questions[i].points || 1;
    totalPoints += pts;
    if (body.answers[i] === questions[i].correct) {
      earnedPoints += pts;
      correct++;
    }
  }

  const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  const timeTaken = body.time_taken_seconds || 0;

  const entryId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO competition_entries (id, competition_id, student_id, student_name, answers, score, correct, time_taken_seconds) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(entryId, body.competition_id, body.student_id, body.student_name || "Anonymous", JSON.stringify(body.answers), score, correct, timeTaken).run();

  // Check for achievements
  if (score === 100) {
    await grantAchievement(env.DB, body.student_id, "competition_perfect", "Competition Ace", "Got 100% in a competition");
  }
  await grantAchievement(env.DB, body.student_id, "competitor", "Competitor", "Entered a timed competition");

  return json({
    entry_id: entryId,
    score,
    correct,
    total_questions: questions.length,
    earned_points: earnedPoints,
    total_points: totalPoints,
    time_taken_seconds: timeTaken,
    results: questions.map((q, i) => ({
      question: q.question,
      your_answer: body.answers[i],
      correct_answer: q.correct,
      is_correct: body.answers[i] === q.correct,
      points: q.points || 1,
      explanation: q.explanation,
    })),
  });
}

async function handleLeaderboard(request, env) {
  await ensureV4Tables(env.DB);
  const url = new URL(request.url);
  const competitionId = url.searchParams.get("competition_id");
  const season = url.searchParams.get("season");

  if (competitionId) {
    const entries = await env.DB.prepare(
      "SELECT student_name, score, correct, time_taken_seconds, submitted_at FROM competition_entries WHERE competition_id = ? ORDER BY score DESC, time_taken_seconds ASC LIMIT 100"
    ).bind(competitionId).all();

    return json({
      competition_id: competitionId,
      leaderboard: (entries.results || []).map((e, i) => ({ rank: i + 1, ...e })),
    });
  }

  // Global leaderboard (or by season)
  let query = "SELECT student_id, student_name, COUNT(*) as competitions, ROUND(AVG(score), 1) as avg_score, MAX(score) as best_score, SUM(correct) as total_correct FROM competition_entries";
  const params = [];
  if (season) {
    query += " WHERE competition_id IN (SELECT id FROM competitions WHERE season = ?)";
    params.push(season);
  }
  query += " GROUP BY student_id ORDER BY avg_score DESC, total_correct DESC LIMIT 100";

  const leaderboard = await env.DB.prepare(query).bind(...params).all();

  return json({
    season: season || "all-time",
    leaderboard: (leaderboard.results || []).map((e, i) => ({ rank: i + 1, ...e })),
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 13. PARENT DASHBOARD — /api/parent
// ══════════════════════════════════════════════════════════════════════════════

async function handleParentDashboard(request, env) {
  await ensureV4Tables(env.DB);
  await ensureNewFeatureTables(env.DB);
  await ensureProgressTable(env.DB);

  const url = new URL(request.url);
  const parentId = url.searchParams.get("parent_id");
  if (!parentId) return json({ error: "Missing parent_id" }, 400);

  // Get linked students
  const links = await env.DB.prepare(
    "SELECT * FROM parent_links WHERE parent_id = ?"
  ).bind(parentId).all();

  const linkedStudents = links.results || [];
  if (linkedStudents.length === 0) {
    return json({
      parent_id: parentId,
      students: [],
      message: "No students linked. Use POST /api/parent/link to link a student account.",
    });
  }

  const studentReports = [];
  for (const link of linkedStudents) {
    const studentId = link.student_id;

    // Quiz performance
    const quizStats = await env.DB.prepare(
      "SELECT COUNT(*) as quizzes, ROUND(AVG(score), 1) as avg_score, MAX(score) as best_score, MIN(score) as lowest_score FROM quiz_results WHERE student_id = ?"
    ).bind(studentId).first();

    // Recent quiz activity (last 7 days)
    const recentQuizzes = await env.DB.prepare(
      "SELECT subject, topic, score, created_at FROM quiz_results WHERE student_id = ? AND created_at >= datetime('now', '-7 days') ORDER BY created_at DESC"
    ).bind(studentId).all();

    // Study time (chat sessions as proxy)
    const chatActivity = await env.DB.prepare(
      "SELECT COUNT(*) as sessions, SUM(message_count) as messages FROM chat_sessions WHERE id IN (SELECT DISTINCT session_id FROM student_progress)"
    ).first();

    // Subject breakdown
    const subjects = await env.DB.prepare(
      "SELECT subject, ROUND(AVG(score), 1) as avg_score, COUNT(*) as attempts FROM quiz_results WHERE student_id = ? GROUP BY subject ORDER BY avg_score ASC"
    ).bind(studentId).all();

    // Areas needing attention (below 70%)
    const needsAttention = (subjects.results || []).filter(s => s.avg_score < 70);

    // Achievement count
    const badges = await env.DB.prepare(
      "SELECT COUNT(*) as c FROM achievements WHERE student_id = ?"
    ).bind(studentId).first();

    // Lesson completions
    const lessonStats = await env.DB.prepare(
      "SELECT COUNT(*) as completed FROM lesson_completions WHERE student_id = ? AND completed = 1"
    ).bind(studentId).first();

    // Competition stats
    const compStats = await env.DB.prepare(
      "SELECT COUNT(*) as entered, ROUND(AVG(score), 1) as avg_score FROM competition_entries WHERE student_id = ?"
    ).bind(studentId).first();

    // Homework stats
    const hwStats = await env.DB.prepare(
      "SELECT COUNT(*) as submitted, grade FROM homework_submissions WHERE student_id = ? GROUP BY grade ORDER BY COUNT(*) DESC"
    ).bind(studentId).all();

    studentReports.push({
      student_id: studentId,
      relationship: link.relationship,
      linked_at: link.created_at,
      overview: {
        quizzes_taken: quizStats?.quizzes || 0,
        average_score: quizStats?.avg_score || 0,
        best_score: quizStats?.best_score || 0,
        lowest_score: quizStats?.lowest_score || 0,
        badges_earned: badges?.c || 0,
        lessons_completed: lessonStats?.completed || 0,
        competitions_entered: compStats?.entered || 0,
        competition_avg: compStats?.avg_score || 0,
      },
      recent_activity: recentQuizzes.results || [],
      study_sessions: chatActivity?.sessions || 0,
      total_messages: chatActivity?.messages || 0,
      subjects: subjects.results || [],
      needs_attention: needsAttention.map(s => ({
        subject: s.subject,
        avg_score: s.avg_score,
        suggestion: `${s.subject} average is ${s.avg_score}%. Consider extra practice or flashcard review.`,
      })),
      homework_grades: hwStats.results || [],
    });
  }

  return json({
    parent_id: parentId,
    students: studentReports,
    summary: {
      total_students: studentReports.length,
      overall_message: studentReports.some(s => s.needs_attention.length > 0)
        ? "Some subjects need extra attention. See individual reports."
        : "All students are performing well. Keep it up!",
    },
  });
}

async function handleParentLink(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.parent_id || !body?.student_id) return json({ error: "Missing parent_id and student_id" }, 400);

  await ensureV4Tables(env.DB);

  // Check if already linked
  const existing = await env.DB.prepare(
    "SELECT id FROM parent_links WHERE parent_id = ? AND student_id = ?"
  ).bind(body.parent_id, body.student_id).first();
  if (existing) return json({ error: "Already linked", link_id: existing.id }, 409);

  const linkId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO parent_links (id, parent_id, student_id, parent_name, relationship) VALUES (?, ?, ?, ?, ?)"
  ).bind(linkId, body.parent_id, body.student_id, body.parent_name || "Parent", body.relationship || "parent").run();

  return json({
    link_id: linkId,
    parent_id: body.parent_id,
    student_id: body.student_id,
    linked: true,
    message: "Student account linked. You can now view their progress at GET /api/parent?parent_id=...",
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 14. TUTOR RATING — /api/rate
// ══════════════════════════════════════════════════════════════════════════════

async function handleRate(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.rating || body.rating < 1 || body.rating > 5) {
    return json({ error: "Missing or invalid rating (1-5)" }, 400);
  }

  await ensureV4Tables(env.DB);
  const ratingId = crypto.randomUUID().slice(0, 12);

  await env.DB.prepare(
    "INSERT INTO tutor_ratings (id, student_id, session_id, message_id, rating, feedback, category) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(
    ratingId,
    body.student_id || "anonymous",
    body.session_id || null,
    body.message_id || null,
    body.rating,
    body.feedback || "",
    body.category || "general"
  ).run();

  return json({
    id: ratingId,
    rating: body.rating,
    recorded: true,
    message: body.rating >= 4 ? "Thanks for the positive feedback!" : "Thanks for helping us improve. We'll work on it.",
  });
}

async function handleGetRatings(request, env) {
  await ensureV4Tables(env.DB);
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id");

  if (sessionId) {
    const ratings = await env.DB.prepare(
      "SELECT id, rating, feedback, category, created_at FROM tutor_ratings WHERE session_id = ? ORDER BY created_at DESC"
    ).bind(sessionId).all();
    return json({ session_id: sessionId, ratings: ratings.results || [] });
  }

  // Aggregate stats
  const stats = await env.DB.prepare(
    "SELECT COUNT(*) as total, ROUND(AVG(rating), 2) as avg_rating, MIN(rating) as min_rating, MAX(rating) as max_rating FROM tutor_ratings"
  ).first();

  const distribution = await env.DB.prepare(
    "SELECT rating, COUNT(*) as count FROM tutor_ratings GROUP BY rating ORDER BY rating DESC"
  ).all();

  const byCategory = await env.DB.prepare(
    "SELECT category, COUNT(*) as count, ROUND(AVG(rating), 2) as avg_rating FROM tutor_ratings GROUP BY category ORDER BY count DESC"
  ).all();

  const recentFeedback = await env.DB.prepare(
    "SELECT rating, feedback, category, created_at FROM tutor_ratings WHERE feedback != '' ORDER BY created_at DESC LIMIT 20"
  ).all();

  return json({
    stats: {
      total_ratings: stats?.total || 0,
      average_rating: stats?.avg_rating || 0,
      min_rating: stats?.min_rating || 0,
      max_rating: stats?.max_rating || 0,
    },
    distribution: distribution.results || [],
    by_category: byCategory.results || [],
    recent_feedback: recentFeedback.results || [],
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 15. STUDY GROUPS — /api/groups
// ══════════════════════════════════════════════════════════════════════════════

async function handleCreateGroup(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.name || !body?.subject || !body?.created_by) {
    return json({ error: "Missing name, subject, and created_by" }, 400);
  }

  await ensureV4Tables(env.DB);
  const groupId = crypto.randomUUID().slice(0, 12);

  await env.DB.prepare(
    "INSERT INTO study_groups (id, name, subject, topic, description, max_members, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(groupId, body.name, body.subject, body.topic || "", body.description || "", body.max_members || 10, body.created_by).run();

  // Auto-join the creator as admin
  const memberId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO group_members (id, group_id, student_id, student_name, role) VALUES (?, ?, ?, ?, 'admin')"
  ).bind(memberId, groupId, body.created_by, body.creator_name || "Group Creator").run();

  return json({
    group_id: groupId,
    name: body.name,
    subject: body.subject,
    created: true,
    message: `Study group "${body.name}" created. Share the group_id for others to join.`,
  });
}

async function handleGetGroups(request, env) {
  await ensureV4Tables(env.DB);
  const url = new URL(request.url);
  const subject = url.searchParams.get("subject");
  const studentId = url.searchParams.get("student_id");
  const groupId = url.searchParams.get("group_id");

  if (groupId) {
    const group = await env.DB.prepare("SELECT * FROM study_groups WHERE id = ?").bind(groupId).first();
    if (!group) return json({ error: "Group not found" }, 404);

    const members = await env.DB.prepare(
      "SELECT student_id, student_name, role, joined_at FROM group_members WHERE group_id = ? ORDER BY joined_at ASC"
    ).bind(groupId).all();

    const recentMessages = await env.DB.prepare(
      "SELECT student_name, content, created_at FROM group_messages WHERE group_id = ? ORDER BY created_at DESC LIMIT 50"
    ).bind(groupId).all();

    const challenges = await env.DB.prepare(
      "SELECT * FROM group_challenges WHERE group_id = ? ORDER BY created_at DESC LIMIT 10"
    ).bind(groupId).all();

    return json({
      group,
      members: members.results || [],
      member_count: (members.results || []).length,
      recent_messages: (recentMessages.results || []).reverse(),
      challenges: challenges.results || [],
    });
  }

  if (studentId) {
    // Groups this student belongs to
    const myGroups = await env.DB.prepare(
      "SELECT g.*, (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count FROM study_groups g WHERE g.id IN (SELECT group_id FROM group_members WHERE student_id = ?) ORDER BY g.created_at DESC"
    ).bind(studentId).all();
    return json({ my_groups: myGroups.results || [] });
  }

  // Browse all groups (optionally by subject)
  let query = "SELECT g.*, (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count FROM study_groups g";
  const params = [];
  if (subject) {
    query += " WHERE g.subject = ?";
    params.push(subject);
  }
  query += " ORDER BY g.created_at DESC LIMIT 50";

  const groups = await env.DB.prepare(query).bind(...params).all();
  return json({ groups: groups.results || [] });
}

async function handleJoinGroup(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.group_id || !body?.student_id) return json({ error: "Missing group_id and student_id" }, 400);

  await ensureV4Tables(env.DB);

  const group = await env.DB.prepare("SELECT * FROM study_groups WHERE id = ?").bind(body.group_id).first();
  if (!group) return json({ error: "Group not found" }, 404);

  // Check if already a member
  const existing = await env.DB.prepare(
    "SELECT id FROM group_members WHERE group_id = ? AND student_id = ?"
  ).bind(body.group_id, body.student_id).first();
  if (existing) return json({ error: "Already a member of this group" }, 409);

  // Check capacity
  const memberCount = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM group_members WHERE group_id = ?"
  ).bind(body.group_id).first();
  if ((memberCount?.c || 0) >= group.max_members) return json({ error: "Group is full" }, 409);

  const memberId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO group_members (id, group_id, student_id, student_name) VALUES (?, ?, ?, ?)"
  ).bind(memberId, body.group_id, body.student_id, body.student_name || "Anonymous").run();

  // Auto-post a join message
  const msgId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO group_messages (id, group_id, student_id, student_name, content) VALUES (?, ?, ?, ?, ?)"
  ).bind(msgId, body.group_id, body.student_id, body.student_name || "Anonymous", `${body.student_name || "Someone"} joined the group!`).run();

  await grantAchievement(env.DB, body.student_id, "group_learner", "Group Learner", "Joined a study group");

  return json({
    group_id: body.group_id,
    joined: true,
    group_name: group.name,
    message: `Welcome to "${group.name}"! Start chatting with your group.`,
  });
}

async function handleGroupChat(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.group_id || !body?.student_id || !body?.message) {
    return json({ error: "Missing group_id, student_id, and message" }, 400);
  }

  await ensureV4Tables(env.DB);

  // Verify membership
  const member = await env.DB.prepare(
    "SELECT student_name FROM group_members WHERE group_id = ? AND student_id = ?"
  ).bind(body.group_id, body.student_id).first();
  if (!member) return json({ error: "Not a member of this group" }, 403);

  const msgId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO group_messages (id, group_id, student_id, student_name, content) VALUES (?, ?, ?, ?, ?)"
  ).bind(msgId, body.group_id, body.student_id, member.student_name, body.message).run();

  return json({
    message_id: msgId,
    group_id: body.group_id,
    sent: true,
    student_name: member.student_name,
    content: body.message,
  });
}

async function handleGroupChallenge(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.group_id || !body?.title) return json({ error: "Missing group_id and title" }, 400);

  await ensureV4Tables(env.DB);

  const challengeId = crypto.randomUUID().slice(0, 12);
  const endsAt = body.ends_at || new Date(Date.now() + 3 * 86400000).toISOString();

  await env.DB.prepare(
    "INSERT INTO group_challenges (id, group_id, title, description, topic, created_by, ends_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(challengeId, body.group_id, body.title, body.description || "", body.topic || "", body.created_by || "", endsAt).run();

  // Post announcement to group chat
  const msgId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO group_messages (id, group_id, student_id, student_name, content) VALUES (?, ?, ?, ?, ?)"
  ).bind(msgId, body.group_id, body.created_by || "system", "Roadie", `New challenge: "${body.title}" — ${body.description || "Good luck!"}`).run();

  return json({
    challenge_id: challengeId,
    group_id: body.group_id,
    title: body.title,
    ends_at: endsAt,
    created: true,
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 16. CERTIFICATION — /api/certs
// ══════════════════════════════════════════════════════════════════════════════

const CERT_SUBJECTS = {
  "algebra": { title: "Algebra Certification", questions: 20, passing_score: 80, difficulty: "medium", topics: ["linear equations", "quadratic equations", "systems of equations", "polynomials", "factoring", "functions"] },
  "calculus": { title: "Calculus Certification", questions: 20, passing_score: 80, difficulty: "hard", topics: ["limits", "derivatives", "integrals", "chain rule", "optimization", "fundamental theorem"] },
  "physics": { title: "Physics Certification", questions: 20, passing_score: 75, difficulty: "hard", topics: ["kinematics", "newtons laws", "energy", "momentum", "waves", "electricity"] },
  "chemistry": { title: "Chemistry Certification", questions: 20, passing_score: 75, difficulty: "medium", topics: ["stoichiometry", "chemical bonding", "acids and bases", "gas laws", "equilibrium", "redox reactions"] },
  "biology": { title: "Biology Certification", questions: 20, passing_score: 80, difficulty: "medium", topics: ["cell biology", "genetics", "evolution", "ecology", "photosynthesis", "dna and rna"] },
  "python": { title: "Python Programming Certification", questions: 15, passing_score: 80, difficulty: "medium", topics: ["variables", "loops", "functions", "data structures", "OOP", "error handling"] },
  "javascript": { title: "JavaScript Certification", questions: 15, passing_score: 80, difficulty: "medium", topics: ["variables", "functions", "dom manipulation", "async programming", "closures", "ES6 features"] },
  "statistics": { title: "Statistics Certification", questions: 15, passing_score: 75, difficulty: "medium", topics: ["mean median mode", "standard deviation", "normal distribution", "hypothesis testing", "regression", "probability"] },
  "economics": { title: "Economics Certification", questions: 15, passing_score: 80, difficulty: "medium", topics: ["supply and demand", "market structures", "GDP", "inflation", "fiscal policy", "trade"] },
  "essay-writing": { title: "Essay Writing Certification", questions: 10, passing_score: 80, difficulty: "medium", topics: ["thesis statements", "evidence", "argumentation", "structure", "revision"] },
};

async function handleGetCerts(request, env) {
  await ensureV4Tables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id");

  if (studentId) {
    const certs = await env.DB.prepare(
      "SELECT id, subject, title, score, passing_score, passed, issued_at, certificate_hash FROM certifications WHERE student_id = ? ORDER BY issued_at DESC"
    ).bind(studentId).all();

    return json({
      student_id: studentId,
      certifications: certs.results || [],
      available_exams: Object.entries(CERT_SUBJECTS).map(([key, cert]) => ({
        subject: key,
        title: cert.title,
        questions: cert.questions,
        passing_score: cert.passing_score,
        difficulty: cert.difficulty,
      })),
    });
  }

  return json({
    available_certifications: Object.entries(CERT_SUBJECTS).map(([key, cert]) => ({
      subject: key,
      ...cert,
    })),
    total: Object.keys(CERT_SUBJECTS).length,
  });
}

async function handleCertExam(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.subject) return json({ error: "Missing subject" }, 400);

  const certConfig = CERT_SUBJECTS[body.subject];
  if (!certConfig) return json({ error: `No certification available for "${body.subject}". Available: ${Object.keys(CERT_SUBJECTS).join(", ")}` }, 400);

  // Generate a comprehensive exam covering all topics
  const topicList = certConfig.topics.join(", ");
  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: `You are a certification exam generator for "${certConfig.title}". Generate exactly ${certConfig.questions} multiple-choice questions that comprehensively cover these topics: ${topicList}.

Each question should test understanding, not just memorization. Mix difficulty levels but lean toward ${certConfig.difficulty}.

Return ONLY a JSON array. Each question must have:
- "question": clear question text
- "options": exactly 4 option strings
- "correct": index of correct answer (0-3)
- "topic": which topic this tests
- "explanation": brief explanation of the correct answer

Distribute questions evenly across topics.` },
      { role: "user", content: `Generate the ${certConfig.title} exam with ${certConfig.questions} questions.` },
    ],
    max_tokens: 3000,
    temperature: 0.4,
  });

  const raw = (result?.response || "").trim();
  let questions;
  try {
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    questions = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(raw);
  } catch {
    return json({ error: "Could not generate certification exam. Try again." }, 500);
  }

  const validQuestions = questions.filter(q =>
    q.question && Array.isArray(q.options) && q.options.length >= 2 && typeof q.correct === "number"
  ).slice(0, certConfig.questions);

  if (validQuestions.length < 5) return json({ error: "Could not generate enough valid questions. Try again." }, 500);

  const examId = crypto.randomUUID().slice(0, 12);

  return json({
    exam_id: examId,
    subject: body.subject,
    title: certConfig.title,
    passing_score: certConfig.passing_score,
    question_count: validQuestions.length,
    time_limit_minutes: certConfig.questions * 2, // 2 min per question
    questions: validQuestions.map(q => ({ question: q.question, options: q.options, topic: q.topic })),
    _answer_key: validQuestions,
  });
}

async function handleCertScore(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.subject || !body?.student_id || !body?.answers || !body?.answer_key) {
    return json({ error: "Missing subject, student_id, answers, and answer_key" }, 400);
  }

  const certConfig = CERT_SUBJECTS[body.subject];
  if (!certConfig) return json({ error: "Invalid subject" }, 400);

  await ensureV4Tables(env.DB);

  const key = body.answer_key;
  let correct = 0;
  const results = [];

  for (let i = 0; i < key.length; i++) {
    const studentAnswer = body.answers[i] !== undefined ? body.answers[i] : -1;
    const isCorrect = studentAnswer === key[i].correct;
    if (isCorrect) correct++;
    results.push({
      question: key[i].question,
      topic: key[i].topic,
      your_answer: studentAnswer,
      correct_answer: key[i].correct,
      is_correct: isCorrect,
      explanation: key[i].explanation,
    });
  }

  const score = key.length > 0 ? Math.round((correct / key.length) * 100) : 0;
  const passed = score >= certConfig.passing_score;

  // Generate certificate hash for verification
  const hashData = `${body.student_id}-${body.subject}-${score}-${Date.now()}`;
  const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(hashData));
  const certificateHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 16).toUpperCase();

  const certId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO certifications (id, student_id, student_name, subject, title, score, total_questions, correct, passing_score, passed, exam_data, certificate_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(
    certId, body.student_id, body.student_name || "Anonymous", body.subject, certConfig.title,
    score, key.length, correct, certConfig.passing_score, passed ? 1 : 0,
    JSON.stringify(results), certificateHash
  ).run();

  if (passed) {
    await grantAchievement(env.DB, body.student_id, `cert_${body.subject}`, `${certConfig.title}`, `Passed the ${certConfig.title}`);
    await grantAchievement(env.DB, body.student_id, "certified", "Certified", "Earned a subject certification");
  }

  return json({
    cert_id: certId,
    subject: body.subject,
    title: certConfig.title,
    score,
    correct,
    total_questions: key.length,
    passing_score: certConfig.passing_score,
    passed,
    certificate_hash: passed ? certificateHash : null,
    certificate_url: passed ? `https://roadie.blackroad.io/api/certs/${certId}` : null,
    results,
    message: passed
      ? `Congratulations! You passed the ${certConfig.title} with ${score}%. Your certificate ID is ${certificateHash}.`
      : `You scored ${score}% (needed ${certConfig.passing_score}%). Review the topics below and try again.`,
    topics_to_review: results.filter(r => !r.is_correct).map(r => r.topic).filter((v, i, a) => a.indexOf(v) === i),
  });
}

async function handleGetCert(certId, env) {
  if (!certId) return json({ error: "Missing cert id" }, 400);
  await ensureV4Tables(env.DB);

  const cert = await env.DB.prepare(
    "SELECT id, student_id, student_name, subject, title, score, total_questions, correct, passing_score, passed, issued_at, certificate_hash FROM certifications WHERE id = ? OR certificate_hash = ?"
  ).bind(certId, certId.toUpperCase()).first();

  if (!cert) return json({ error: "Certificate not found" }, 404);
  if (!cert.passed) return json({ error: "This exam was not passed. No certificate issued." }, 404);

  return json({
    certificate: {
      id: cert.id,
      student_name: cert.student_name,
      title: cert.title,
      subject: cert.subject,
      score: cert.score,
      total_questions: cert.total_questions,
      correct: cert.correct,
      passing_score: cert.passing_score,
      issued_at: cert.issued_at,
      certificate_hash: cert.certificate_hash,
      verify_url: `https://roadie.blackroad.io/api/certs/${cert.certificate_hash}`,
      verified: true,
      issuer: "Roadie by BlackRoad OS, Inc.",
    },
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// ── NEW FEATURES v5.0: Adaptive Difficulty, Essay Grader, Math Solver,
//    Study Timer, Vocabulary Builder, Tutoring Sessions, Resource Library,
//    Progress Milestones
// ══════════════════════════════════════════════════════════════════════════════

async function ensureV5Tables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS adaptive_profiles (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      current_level TEXT DEFAULT 'medium',
      total_attempts INTEGER DEFAULT 0,
      correct_streak INTEGER DEFAULT 0,
      incorrect_streak INTEGER DEFAULT 0,
      level_history TEXT DEFAULT '[]',
      avg_score REAL DEFAULT 0,
      last_adjusted TEXT DEFAULT (datetime('now')),
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS adaptive_problems (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT,
      difficulty TEXT DEFAULT 'medium',
      problem TEXT NOT NULL,
      solution TEXT,
      student_answer TEXT,
      is_correct INTEGER DEFAULT 0,
      time_taken_seconds INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS essay_submissions (
      id TEXT PRIMARY KEY,
      student_id TEXT DEFAULT 'anonymous',
      title TEXT,
      essay_text TEXT NOT NULL,
      essay_type TEXT DEFAULT 'argumentative',
      rubric_scores TEXT,
      total_score REAL DEFAULT 0,
      max_score REAL DEFAULT 100,
      letter_grade TEXT,
      detailed_feedback TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS math_solutions (
      id TEXT PRIMARY KEY,
      student_id TEXT DEFAULT 'anonymous',
      problem TEXT NOT NULL,
      category TEXT DEFAULT 'algebra',
      steps TEXT NOT NULL,
      final_answer TEXT,
      difficulty TEXT DEFAULT 'medium',
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS study_timers (
      id TEXT PRIMARY KEY,
      student_id TEXT DEFAULT 'anonymous',
      session_type TEXT DEFAULT 'pomodoro',
      subject TEXT,
      focus_minutes INTEGER DEFAULT 25,
      break_minutes INTEGER DEFAULT 5,
      rounds_planned INTEGER DEFAULT 4,
      rounds_completed INTEGER DEFAULT 0,
      total_focus_seconds INTEGER DEFAULT 0,
      total_break_seconds INTEGER DEFAULT 0,
      focus_score REAL DEFAULT 0,
      status TEXT DEFAULT 'active',
      started_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT,
      notes TEXT
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS vocab_words (
      id TEXT PRIMARY KEY,
      student_id TEXT DEFAULT 'anonymous',
      word TEXT NOT NULL,
      definition TEXT NOT NULL,
      part_of_speech TEXT,
      pronunciation TEXT,
      example_sentence TEXT,
      synonyms TEXT DEFAULT '[]',
      antonyms TEXT DEFAULT '[]',
      subject_area TEXT DEFAULT 'general',
      ease_factor REAL DEFAULT 2.5,
      interval_days INTEGER DEFAULT 0,
      repetitions INTEGER DEFAULT 0,
      next_review TEXT DEFAULT (datetime('now')),
      times_correct INTEGER DEFAULT 0,
      times_incorrect INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS tutoring_sessions (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      student_name TEXT DEFAULT 'Anonymous',
      subject TEXT NOT NULL,
      topic TEXT,
      session_type TEXT DEFAULT 'one-on-one',
      scheduled_at TEXT NOT NULL,
      duration_minutes INTEGER DEFAULT 30,
      status TEXT DEFAULT 'scheduled',
      notes TEXT,
      reminder_sent INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS learning_resources (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      url TEXT,
      resource_type TEXT DEFAULT 'article',
      subject TEXT NOT NULL,
      topic TEXT,
      difficulty TEXT DEFAULT 'intermediate',
      added_by TEXT DEFAULT 'system',
      rating_sum REAL DEFAULT 0,
      rating_count INTEGER DEFAULT 0,
      avg_rating REAL DEFAULT 0,
      tags TEXT DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS resource_ratings (
      id TEXT PRIMARY KEY,
      resource_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      rating INTEGER NOT NULL,
      review TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS progress_milestones (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      subject TEXT,
      milestone_type TEXT DEFAULT 'custom',
      target_value REAL DEFAULT 1,
      current_value REAL DEFAULT 0,
      completed INTEGER DEFAULT 0,
      completed_at TEXT,
      shared INTEGER DEFAULT 0,
      share_message TEXT,
      celebration_shown INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )`),
  ]);
}


// ══════════════════════════════════════════════════════════════════════════════
// 17. ADAPTIVE DIFFICULTY — /api/adaptive
// ══════════════════════════════════════════════════════════════════════════════

const DIFFICULTY_LEVELS = ['very-easy', 'easy', 'medium', 'hard', 'very-hard', 'expert'];

function adjustDifficulty(profile) {
  const currentIdx = DIFFICULTY_LEVELS.indexOf(profile.current_level);
  let newIdx = currentIdx;

  // Move up after 3 correct in a row
  if (profile.correct_streak >= 3 && currentIdx < DIFFICULTY_LEVELS.length - 1) {
    newIdx = currentIdx + 1;
  }
  // Move down after 2 incorrect in a row
  else if (profile.incorrect_streak >= 2 && currentIdx > 0) {
    newIdx = currentIdx - 1;
  }
  // Move up if avg score > 85 over last 10 attempts
  else if (profile.avg_score > 85 && profile.total_attempts >= 5 && currentIdx < DIFFICULTY_LEVELS.length - 1) {
    newIdx = currentIdx + 1;
  }
  // Move down if avg score < 40 over last 10 attempts
  else if (profile.avg_score < 40 && profile.total_attempts >= 5 && currentIdx > 0) {
    newIdx = currentIdx - 1;
  }

  return DIFFICULTY_LEVELS[newIdx];
}

async function handleAdaptive(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.student_id || !body?.subject) return json({ error: "Missing student_id and subject" }, 400);

  await ensureV5Tables(env.DB);

  const studentId = body.student_id;
  const subject = body.subject;
  const topic = body.topic || subject;

  // Get or create adaptive profile
  let profile = await env.DB.prepare(
    "SELECT * FROM adaptive_profiles WHERE student_id = ? AND subject = ?"
  ).bind(studentId, subject).first();

  if (!profile) {
    const profileId = crypto.randomUUID().slice(0, 12);
    await env.DB.prepare(
      "INSERT INTO adaptive_profiles (id, student_id, subject) VALUES (?, ?, ?)"
    ).bind(profileId, studentId, subject).run();
    profile = { id: profileId, student_id: studentId, subject, current_level: 'medium', total_attempts: 0, correct_streak: 0, incorrect_streak: 0, avg_score: 0, level_history: '[]' };
  }

  // If student is submitting an answer
  if (body.answer !== undefined && body.problem_id) {
    const problem = await env.DB.prepare(
      "SELECT * FROM adaptive_problems WHERE id = ?"
    ).bind(body.problem_id).first();

    if (problem) {
      const isCorrect = body.is_correct !== undefined ? body.is_correct : false;
      const timeTaken = body.time_taken_seconds || 0;

      await env.DB.prepare(
        "UPDATE adaptive_problems SET student_answer = ?, is_correct = ?, time_taken_seconds = ? WHERE id = ?"
      ).bind(String(body.answer), isCorrect ? 1 : 0, timeTaken, body.problem_id).run();

      // Update streaks
      let correctStreak = isCorrect ? (profile.correct_streak + 1) : 0;
      let incorrectStreak = isCorrect ? 0 : (profile.incorrect_streak + 1);
      let totalAttempts = profile.total_attempts + 1;

      // Recalculate avg score over last 10
      const recent = await env.DB.prepare(
        "SELECT is_correct FROM adaptive_problems WHERE student_id = ? AND subject = ? AND student_answer IS NOT NULL ORDER BY created_at DESC LIMIT 10"
      ).bind(studentId, subject).all();
      const recentCorrect = (recent.results || []).filter(r => r.is_correct).length;
      const avgScore = recent.results.length > 0 ? Math.round((recentCorrect / recent.results.length) * 100) : 0;

      // Determine new difficulty
      profile.correct_streak = correctStreak;
      profile.incorrect_streak = incorrectStreak;
      profile.total_attempts = totalAttempts;
      profile.avg_score = avgScore;
      const newLevel = adjustDifficulty(profile);
      const levelChanged = newLevel !== profile.current_level;

      const levelHistory = JSON.parse(profile.level_history || '[]');
      if (levelChanged) {
        levelHistory.push({ from: profile.current_level, to: newLevel, at: new Date().toISOString(), attempt: totalAttempts });
      }

      await env.DB.prepare(
        "UPDATE adaptive_profiles SET current_level = ?, total_attempts = ?, correct_streak = ?, incorrect_streak = ?, avg_score = ?, level_history = ?, last_adjusted = datetime('now') WHERE id = ?"
      ).bind(newLevel, totalAttempts, correctStreak, incorrectStreak, avgScore, JSON.stringify(levelHistory), profile.id).run();

      return json({
        problem_id: body.problem_id,
        is_correct: isCorrect,
        previous_level: profile.current_level,
        current_level: newLevel,
        level_changed: levelChanged,
        level_direction: levelChanged ? (DIFFICULTY_LEVELS.indexOf(newLevel) > DIFFICULTY_LEVELS.indexOf(profile.current_level) ? 'up' : 'down') : 'same',
        correct_streak: correctStreak,
        incorrect_streak: incorrectStreak,
        avg_score: avgScore,
        total_attempts: totalAttempts,
        message: levelChanged
          ? (DIFFICULTY_LEVELS.indexOf(newLevel) > DIFFICULTY_LEVELS.indexOf(profile.current_level)
            ? `Great work! Moving you up to ${newLevel} difficulty.`
            : `Let's slow down a bit. Adjusting to ${newLevel} difficulty so you can build confidence.`)
          : (isCorrect ? "Correct! Keep going." : "Not quite. Try the next one."),
      });
    }
  }

  // Generate a new problem at the current difficulty
  const currentLevel = profile.current_level || 'medium';

  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: `You are Roadie, generating a ${currentLevel} difficulty practice problem for ${subject} - ${topic}.

Return ONLY a JSON object with:
- "problem": the problem text (clear and specific)
- "solution": the correct solution with brief explanation
- "hints": array of 2-3 progressive hints
- "difficulty": "${currentLevel}"
- "type": "multiple-choice" or "open-ended"
- "options": if multiple-choice, array of 4 options
- "correct": if multiple-choice, index of correct answer (0-3)

Adjust complexity for ${currentLevel}:
- very-easy: basic recall, single-step
- easy: simple application, 1-2 steps
- medium: multi-step, some analysis
- hard: complex application, 3+ steps
- very-hard: synthesis, edge cases
- expert: research-level, novel combinations` },
      { role: "user", content: `Generate one ${currentLevel} problem for ${topic}` },
    ],
    max_tokens: 600,
    temperature: 0.6,
  });

  const raw = (result?.response || "").trim();
  let problemData;
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    problemData = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(raw);
  } catch {
    problemData = { problem: raw, solution: "", hints: [], difficulty: currentLevel, type: "open-ended" };
  }

  const problemId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO adaptive_problems (id, student_id, subject, topic, difficulty, problem, solution) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(problemId, studentId, subject, topic, currentLevel, problemData.problem || raw, JSON.stringify(problemData)).run();

  return json({
    problem_id: problemId,
    difficulty: currentLevel,
    problem: problemData.problem,
    type: problemData.type || "open-ended",
    options: problemData.options || null,
    hints: problemData.hints || [],
    profile: {
      current_level: currentLevel,
      total_attempts: profile.total_attempts,
      avg_score: profile.avg_score,
      correct_streak: profile.correct_streak,
    },
  });
}

async function handleGetAdaptive(request, env) {
  await ensureV5Tables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id");
  const subject = url.searchParams.get("subject");

  if (!studentId) return json({ error: "Missing student_id" }, 400);

  if (subject) {
    const profile = await env.DB.prepare(
      "SELECT * FROM adaptive_profiles WHERE student_id = ? AND subject = ?"
    ).bind(studentId, subject).first();
    if (!profile) return json({ error: "No adaptive profile found. Start with POST /api/adaptive." }, 404);
    profile.level_history = JSON.parse(profile.level_history || '[]');

    const recentProblems = await env.DB.prepare(
      "SELECT id, topic, difficulty, problem, is_correct, time_taken_seconds, created_at FROM adaptive_problems WHERE student_id = ? AND subject = ? ORDER BY created_at DESC LIMIT 20"
    ).bind(studentId, subject).all();

    return json({ profile, recent_problems: recentProblems.results || [] });
  }

  // All subjects for this student
  const profiles = await env.DB.prepare(
    "SELECT * FROM adaptive_profiles WHERE student_id = ? ORDER BY last_adjusted DESC"
  ).bind(studentId).all();

  return json({
    student_id: studentId,
    profiles: (profiles.results || []).map(p => ({ ...p, level_history: JSON.parse(p.level_history || '[]') })),
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 18. ESSAY GRADER — /api/essay
// ══════════════════════════════════════════════════════════════════════════════

async function handleEssayGrade(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.essay) return json({ error: "Missing essay text" }, 400);
  if (body.essay.length > 15000) return json({ error: "Essay too long (15000 char max)" }, 400);
  if (body.essay.length < 50) return json({ error: "Essay too short (50 char min)" }, 400);

  await ensureV5Tables(env.DB);

  const studentId = body.student_id || "anonymous";
  const title = body.title || "Untitled Essay";
  const essayType = body.essay_type || "argumentative";

  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: `You are Roadie, an expert essay grader. Grade this ${essayType} essay using a detailed rubric.

Score each category from 0-25 (total out of 100):

1. THESIS & ARGUMENT (0-25): Is there a clear, arguable thesis? Does the essay maintain a consistent argument throughout? Is the position well-defined?

2. EVIDENCE & SUPPORT (0-25): Does the essay use specific evidence? Are examples relevant and well-integrated? Is there enough support for each claim?

3. STRUCTURE & ORGANIZATION (0-25): Does it have a clear introduction, body, and conclusion? Are paragraphs well-organized with topic sentences? Are transitions smooth?

4. GRAMMAR & STYLE (0-25): Is the writing clear and free of major errors? Is the tone appropriate? Is vocabulary precise? Are sentences varied?

Return ONLY a JSON object with:
- "thesis_score": number 0-25
- "thesis_feedback": detailed feedback string
- "evidence_score": number 0-25
- "evidence_feedback": detailed feedback string
- "structure_score": number 0-25
- "structure_feedback": detailed feedback string
- "grammar_score": number 0-25
- "grammar_feedback": detailed feedback string
- "overall_feedback": 2-3 sentences summarizing strengths and areas for improvement
- "strengths": array of 2-3 specific things done well
- "improvements": array of 2-3 specific actionable suggestions
- "revised_thesis_suggestion": if thesis is weak, suggest a stronger version (or null)` },
      { role: "user", content: `Grade this ${essayType} essay titled "${title}":\n\n${body.essay}` },
    ],
    max_tokens: 1500,
    temperature: 0.3,
  });

  const raw = (result?.response || "").trim();
  let rubric;
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    rubric = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(raw);
  } catch {
    rubric = {
      thesis_score: 15, thesis_feedback: "Could not parse detailed rubric.",
      evidence_score: 15, evidence_feedback: raw,
      structure_score: 15, structure_feedback: "",
      grammar_score: 15, grammar_feedback: "",
      overall_feedback: raw,
      strengths: [], improvements: [],
    };
  }

  const totalScore = (rubric.thesis_score || 0) + (rubric.evidence_score || 0) + (rubric.structure_score || 0) + (rubric.grammar_score || 0);
  const letterGrade = totalScore >= 93 ? "A" : totalScore >= 90 ? "A-" : totalScore >= 87 ? "B+" : totalScore >= 83 ? "B" : totalScore >= 80 ? "B-" : totalScore >= 77 ? "C+" : totalScore >= 73 ? "C" : totalScore >= 70 ? "C-" : totalScore >= 67 ? "D+" : totalScore >= 63 ? "D" : totalScore >= 60 ? "D-" : "F";

  const essayId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO essay_submissions (id, student_id, title, essay_text, essay_type, rubric_scores, total_score, max_score, letter_grade, detailed_feedback) VALUES (?, ?, ?, ?, ?, ?, ?, 100, ?, ?)"
  ).bind(essayId, studentId, title, body.essay, essayType, JSON.stringify(rubric), totalScore, letterGrade, rubric.overall_feedback || "").run();

  return json({
    id: essayId,
    title,
    essay_type: essayType,
    total_score: totalScore,
    max_score: 100,
    letter_grade: letterGrade,
    rubric: {
      thesis: { score: rubric.thesis_score || 0, max: 25, feedback: rubric.thesis_feedback || "" },
      evidence: { score: rubric.evidence_score || 0, max: 25, feedback: rubric.evidence_feedback || "" },
      structure: { score: rubric.structure_score || 0, max: 25, feedback: rubric.structure_feedback || "" },
      grammar: { score: rubric.grammar_score || 0, max: 25, feedback: rubric.grammar_feedback || "" },
    },
    overall_feedback: rubric.overall_feedback || "",
    strengths: rubric.strengths || [],
    improvements: rubric.improvements || [],
    revised_thesis_suggestion: rubric.revised_thesis_suggestion || null,
    word_count: body.essay.split(/\s+/).length,
    paragraph_count: body.essay.split(/\n\s*\n/).filter(p => p.trim()).length,
  });
}

async function handleGetEssays(request, env) {
  await ensureV5Tables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id") || "anonymous";
  const essayId = url.searchParams.get("id");

  if (essayId) {
    const essay = await env.DB.prepare("SELECT * FROM essay_submissions WHERE id = ?").bind(essayId).first();
    if (!essay) return json({ error: "Essay not found" }, 404);
    essay.rubric_scores = JSON.parse(essay.rubric_scores || '{}');
    return json({ essay });
  }

  const essays = await env.DB.prepare(
    "SELECT id, title, essay_type, total_score, letter_grade, created_at FROM essay_submissions WHERE student_id = ? ORDER BY created_at DESC LIMIT 50"
  ).bind(studentId).all();

  const avgScore = await env.DB.prepare(
    "SELECT ROUND(AVG(total_score), 1) as avg FROM essay_submissions WHERE student_id = ?"
  ).bind(studentId).first();

  return json({
    student_id: studentId,
    essays: essays.results || [],
    average_score: avgScore?.avg || 0,
    total_submitted: (essays.results || []).length,
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 19. MATH SOLVER — /api/math/solve
// ══════════════════════════════════════════════════════════════════════════════

async function handleMathSolve(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.problem) return json({ error: "Missing problem" }, 400);
  if (body.problem.length > 2000) return json({ error: "Problem too long (2000 char max)" }, 400);

  await ensureV5Tables(env.DB);

  const studentId = body.student_id || "anonymous";
  const problem = body.problem;

  // Detect math category
  const pLower = problem.toLowerCase();
  let category = "algebra";
  if (pLower.match(/deriv|integr|limit|d\/dx|∫|dx/)) category = "calculus";
  else if (pLower.match(/triangle|circle|area|angle|perimete|geometr|pythag|radius|diameter/)) category = "geometry";
  else if (pLower.match(/matrix|vector|eigen|determinant/)) category = "linear-algebra";
  else if (pLower.match(/mean|median|standard dev|probab|statist|variance|correlation/)) category = "statistics";
  else if (pLower.match(/sin|cos|tan|trig|radian|degree/)) category = "trigonometry";
  else if (pLower.match(/log|ln|exponent|power/)) category = "exponentials";

  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: `You are Roadie, a precise math solver. Solve the given math problem step by step, showing ALL work.

Return ONLY a JSON object with:
- "steps": array of step objects, each with:
  - "step_number": integer starting at 1
  - "description": what you're doing in this step (e.g., "Distribute the negative sign")
  - "work": the mathematical work shown (e.g., "2x + 3 = 11 → 2x = 11 - 3")
  - "result": the result after this step (e.g., "2x = 8")
- "final_answer": the final answer, clearly stated
- "category": "${category}"
- "difficulty": "easy", "medium", or "hard"
- "method": the method used (e.g., "factoring", "quadratic formula", "integration by parts")
- "verification": how to check the answer
- "related_concepts": array of 2-3 related concepts to study
- "common_mistakes": array of 1-2 common mistakes to avoid

Show every step clearly. Don't skip arithmetic. A student should be able to follow each step.` },
      { role: "user", content: `Solve step by step: ${problem}` },
    ],
    max_tokens: 1500,
    temperature: 0.2,
  });

  const raw = (result?.response || "").trim();
  let solution;
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    solution = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(raw);
  } catch {
    // Fallback: format the raw text as a single-step solution
    solution = {
      steps: [{ step_number: 1, description: "Solution", work: raw, result: raw }],
      final_answer: raw,
      category,
      difficulty: "medium",
      method: "direct",
      verification: "",
      related_concepts: [],
      common_mistakes: [],
    };
  }

  const solutionId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO math_solutions (id, student_id, problem, category, steps, final_answer, difficulty) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(solutionId, studentId, problem, solution.category || category, JSON.stringify(solution.steps || []), solution.final_answer || "", solution.difficulty || "medium").run();

  return json({
    id: solutionId,
    problem,
    category: solution.category || category,
    difficulty: solution.difficulty || "medium",
    method: solution.method || "direct",
    steps: solution.steps || [],
    final_answer: solution.final_answer || "",
    verification: solution.verification || "",
    related_concepts: solution.related_concepts || [],
    common_mistakes: solution.common_mistakes || [],
    step_count: (solution.steps || []).length,
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 20. STUDY TIMER — /api/timer
// ══════════════════════════════════════════════════════════════════════════════

async function handleTimerCreate(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.student_id) return json({ error: "Missing student_id" }, 400);

  await ensureV5Tables(env.DB);

  const studentId = body.student_id;
  const sessionType = body.session_type || "pomodoro";
  const subject = body.subject || "general";
  const focusMinutes = Math.min(body.focus_minutes || 25, 120);
  const breakMinutes = Math.min(body.break_minutes || 5, 30);
  const rounds = Math.min(body.rounds || 4, 12);

  const timerId = crypto.randomUUID().slice(0, 12);

  await env.DB.prepare(
    "INSERT INTO study_timers (id, student_id, session_type, subject, focus_minutes, break_minutes, rounds_planned) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(timerId, studentId, sessionType, subject, focusMinutes, breakMinutes, rounds).run();

  // Calculate session schedule
  const schedule = [];
  for (let i = 0; i < rounds; i++) {
    schedule.push({
      round: i + 1,
      type: "focus",
      duration_minutes: focusMinutes,
      starts_at_minute: i * (focusMinutes + breakMinutes),
    });
    if (i < rounds - 1) {
      schedule.push({
        round: i + 1,
        type: "break",
        duration_minutes: breakMinutes,
        starts_at_minute: i * (focusMinutes + breakMinutes) + focusMinutes,
      });
    }
  }

  const totalMinutes = rounds * focusMinutes + (rounds - 1) * breakMinutes;

  return json({
    timer_id: timerId,
    session_type: sessionType,
    subject,
    focus_minutes: focusMinutes,
    break_minutes: breakMinutes,
    rounds: rounds,
    total_session_minutes: totalMinutes,
    schedule,
    status: "active",
    tips: [
      "Put your phone in another room during focus blocks.",
      "Stand up and stretch during breaks.",
      "Review your notes from the last session before starting.",
      `After ${rounds} rounds, take a longer 15-30 minute break.`,
    ],
    message: `Timer started! ${rounds} rounds of ${focusMinutes}min focus + ${breakMinutes}min break. Total: ${totalMinutes} minutes. You've got this.`,
  });
}

async function handleGetTimers(request, env) {
  await ensureV5Tables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id");
  if (!studentId) return json({ error: "Missing student_id" }, 400);

  const timers = await env.DB.prepare(
    "SELECT * FROM study_timers WHERE student_id = ? ORDER BY started_at DESC LIMIT 50"
  ).bind(studentId).all();

  // Calculate stats
  const stats = await env.DB.prepare(
    "SELECT COUNT(*) as total_sessions, SUM(total_focus_seconds) as total_focus, SUM(rounds_completed) as total_rounds, ROUND(AVG(focus_score), 1) as avg_focus_score FROM study_timers WHERE student_id = ? AND status = 'completed'"
  ).bind(studentId).first();

  const bySubject = await env.DB.prepare(
    "SELECT subject, COUNT(*) as sessions, SUM(total_focus_seconds) as total_focus FROM study_timers WHERE student_id = ? AND status = 'completed' GROUP BY subject ORDER BY total_focus DESC"
  ).bind(studentId).all();

  // Current streak (consecutive days with at least one completed session)
  const recentDays = await env.DB.prepare(
    "SELECT DISTINCT DATE(completed_at) as day FROM study_timers WHERE student_id = ? AND status = 'completed' ORDER BY day DESC LIMIT 30"
  ).bind(studentId).all();

  let streak = 0;
  const today = new Date().toISOString().slice(0, 10);
  const days = (recentDays.results || []).map(d => d.day);
  for (let i = 0; i < days.length; i++) {
    const expected = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    if (days[i] === expected || (i === 0 && days[i] === today)) {
      streak++;
    } else {
      break;
    }
  }

  return json({
    student_id: studentId,
    timers: timers.results || [],
    stats: {
      total_sessions: stats?.total_sessions || 0,
      total_focus_minutes: Math.round((stats?.total_focus || 0) / 60),
      total_focus_hours: Math.round((stats?.total_focus || 0) / 3600 * 10) / 10,
      total_rounds: stats?.total_rounds || 0,
      avg_focus_score: stats?.avg_focus_score || 0,
      current_streak_days: streak,
    },
    by_subject: bySubject.results || [],
  });
}

async function handleTimerComplete(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.timer_id) return json({ error: "Missing timer_id" }, 400);

  await ensureV5Tables(env.DB);

  const timer = await env.DB.prepare("SELECT * FROM study_timers WHERE id = ?").bind(body.timer_id).first();
  if (!timer) return json({ error: "Timer not found" }, 404);

  const roundsCompleted = body.rounds_completed || timer.rounds_planned;
  const totalFocusSeconds = body.total_focus_seconds || (roundsCompleted * timer.focus_minutes * 60);
  const totalBreakSeconds = body.total_break_seconds || ((roundsCompleted - 1) * timer.break_minutes * 60);
  const notes = body.notes || "";

  // Calculate focus score (0-100)
  // Based on: completion rate, distraction count (if provided), consistency
  const completionRate = roundsCompleted / timer.rounds_planned;
  const distractions = body.distractions || 0;
  const distractionPenalty = Math.min(distractions * 5, 30);
  const focusScore = Math.round(Math.max(0, Math.min(100, completionRate * 100 - distractionPenalty)));

  await env.DB.prepare(
    "UPDATE study_timers SET rounds_completed = ?, total_focus_seconds = ?, total_break_seconds = ?, focus_score = ?, status = 'completed', completed_at = datetime('now'), notes = ? WHERE id = ?"
  ).bind(roundsCompleted, totalFocusSeconds, totalBreakSeconds, focusScore, notes, body.timer_id).run();

  // Check for achievements
  const totalCompleted = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM study_timers WHERE student_id = ? AND status = 'completed'"
  ).bind(timer.student_id).first();

  const newBadges = [];
  if ((totalCompleted?.c || 0) >= 1) {
    const b = await grantAchievement(env.DB, timer.student_id, "first_timer", "First Timer", "Completed your first study session");
    if (b) newBadges.push(b);
  }
  if ((totalCompleted?.c || 0) >= 10) {
    const b = await grantAchievement(env.DB, timer.student_id, "study_machine", "Study Machine", "Completed 10 study timer sessions");
    if (b) newBadges.push(b);
  }
  if (focusScore >= 90) {
    const b = await grantAchievement(env.DB, timer.student_id, "laser_focus", "Laser Focus", "Scored 90%+ focus in a study session");
    if (b) newBadges.push(b);
  }

  return json({
    timer_id: body.timer_id,
    status: "completed",
    rounds_completed: roundsCompleted,
    total_focus_minutes: Math.round(totalFocusSeconds / 60),
    focus_score: focusScore,
    message: focusScore >= 80
      ? `Excellent session! ${Math.round(totalFocusSeconds / 60)} minutes of focused study. Focus score: ${focusScore}/100.`
      : focusScore >= 50
        ? `Good effort! ${Math.round(totalFocusSeconds / 60)} minutes of study. Focus score: ${focusScore}/100. Try fewer distractions next time.`
        : `${Math.round(totalFocusSeconds / 60)} minutes logged. Focus score: ${focusScore}/100. Try shorter focus blocks to build your concentration.`,
    new_badges: newBadges.filter(Boolean),
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 21. VOCABULARY BUILDER — /api/vocab
// ══════════════════════════════════════════════════════════════════════════════

async function handleVocabGenerate(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.subject) return json({ error: "Missing subject" }, 400);

  await ensureV5Tables(env.DB);

  const studentId = body.student_id || "anonymous";
  const subject = body.subject;
  const level = body.level || "intermediate";
  const count = Math.min(body.count || 10, 20);

  // If user provides their own words, add them directly
  if (body.words && Array.isArray(body.words)) {
    const added = [];
    for (const w of body.words.slice(0, 50)) {
      if (!w.word || !w.definition) continue;
      const wordId = crypto.randomUUID().slice(0, 12);
      await env.DB.prepare(
        "INSERT INTO vocab_words (id, student_id, word, definition, part_of_speech, pronunciation, example_sentence, synonyms, antonyms, subject_area) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(wordId, studentId, w.word, w.definition, w.part_of_speech || "", w.pronunciation || "", w.example_sentence || "", JSON.stringify(w.synonyms || []), JSON.stringify(w.antonyms || []), subject).run();
      added.push({ id: wordId, word: w.word, definition: w.definition });
    }
    return json({ added: added.length, words: added, subject });
  }

  // AI-generate vocabulary
  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: `You are Roadie, a vocabulary builder. Generate exactly ${count} vocabulary words for ${subject} at ${level} level.

Return ONLY a JSON array. Each word object must have:
- "word": the vocabulary word
- "definition": clear, student-friendly definition
- "part_of_speech": noun, verb, adjective, etc.
- "pronunciation": phonetic pronunciation guide
- "example_sentence": natural example sentence using the word
- "synonyms": array of 2-3 synonyms
- "antonyms": array of 1-2 antonyms (or empty array if none)

Choose words that are:
- Relevant to ${subject}
- Appropriate for ${level} level
- Useful in academic contexts
- Not too obscure but not too basic` },
      { role: "user", content: `Generate ${count} vocabulary words for ${subject}` },
    ],
    max_tokens: 1500,
    temperature: 0.5,
  });

  const raw = (result?.response || "").trim();
  let wordList;
  try {
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    wordList = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(raw);
  } catch {
    wordList = [{ word: subject, definition: raw, part_of_speech: "", pronunciation: "", example_sentence: "", synonyms: [], antonyms: [] }];
  }

  const words = [];
  for (const w of wordList.slice(0, count)) {
    if (!w.word || !w.definition) continue;
    const wordId = crypto.randomUUID().slice(0, 12);
    await env.DB.prepare(
      "INSERT INTO vocab_words (id, student_id, word, definition, part_of_speech, pronunciation, example_sentence, synonyms, antonyms, subject_area) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(wordId, studentId, w.word, w.definition, w.part_of_speech || "", w.pronunciation || "", w.example_sentence || "", JSON.stringify(w.synonyms || []), JSON.stringify(w.antonyms || []), subject).run();
    words.push({ id: wordId, ...w });
  }

  return json({
    subject,
    level,
    words_added: words.length,
    words,
  });
}

async function handleGetVocab(request, env) {
  await ensureV5Tables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id") || "anonymous";
  const subject = url.searchParams.get("subject");
  const dueOnly = url.searchParams.get("due") === "true";

  let query = "SELECT * FROM vocab_words WHERE student_id = ?";
  const params = [studentId];

  if (subject) {
    query += " AND subject_area = ?";
    params.push(subject);
  }
  if (dueOnly) {
    query += " AND next_review <= datetime('now')";
  }
  query += " ORDER BY next_review ASC LIMIT 100";

  const words = await env.DB.prepare(query).bind(...params).all();

  const stats = await env.DB.prepare(
    "SELECT COUNT(*) as total, SUM(CASE WHEN next_review <= datetime('now') THEN 1 ELSE 0 END) as due, SUM(times_correct) as total_correct, SUM(times_incorrect) as total_incorrect FROM vocab_words WHERE student_id = ?"
  ).bind(studentId).first();

  const bySubject = await env.DB.prepare(
    "SELECT subject_area, COUNT(*) as count FROM vocab_words WHERE student_id = ? GROUP BY subject_area ORDER BY count DESC"
  ).bind(studentId).all();

  return json({
    student_id: studentId,
    words: (words.results || []).map(w => ({
      ...w,
      synonyms: JSON.parse(w.synonyms || '[]'),
      antonyms: JSON.parse(w.antonyms || '[]'),
    })),
    stats: {
      total_words: stats?.total || 0,
      due_for_review: stats?.due || 0,
      total_correct: stats?.total_correct || 0,
      total_incorrect: stats?.total_incorrect || 0,
      accuracy: (stats?.total_correct || 0) + (stats?.total_incorrect || 0) > 0
        ? Math.round(((stats?.total_correct || 0) / ((stats?.total_correct || 0) + (stats?.total_incorrect || 0))) * 100) : 0,
    },
    by_subject: bySubject.results || [],
  });
}

async function handleVocabQuiz(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.student_id) return json({ error: "Missing student_id" }, 400);

  await ensureV5Tables(env.DB);

  const studentId = body.student_id;
  const count = Math.min(body.count || 5, 20);
  const subject = body.subject;

  // Get words due for review (or random if none due)
  let query = "SELECT * FROM vocab_words WHERE student_id = ?";
  const params = [studentId];
  if (subject) {
    query += " AND subject_area = ?";
    params.push(subject);
  }
  query += " ORDER BY next_review ASC LIMIT ?";
  params.push(count);

  const words = await env.DB.prepare(query).bind(...params).all();
  if (!words.results || words.results.length === 0) return json({ error: "No vocabulary words found. Add words first with POST /api/vocab." }, 404);

  // Generate quiz questions from the vocab words
  const questions = (words.results).map(w => {
    // Simple definition-matching quiz
    return {
      word_id: w.id,
      word: w.word,
      question: `What does "${w.word}" mean?`,
      correct_definition: w.definition,
      part_of_speech: w.part_of_speech,
    };
  });

  return json({
    quiz_type: "definition-match",
    question_count: questions.length,
    questions,
    instructions: "For each word, recall or identify its definition. Use POST /api/vocab/review to submit your answers and update spaced repetition.",
  });
}

async function handleVocabReview(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.word_id || body.quality === undefined) return json({ error: "Missing word_id and quality (0-5)" }, 400);

  await ensureV5Tables(env.DB);

  const word = await env.DB.prepare("SELECT * FROM vocab_words WHERE id = ?").bind(body.word_id).first();
  if (!word) return json({ error: "Word not found" }, 404);

  // SM-2 spaced repetition (same algorithm as flashcards)
  const quality = Math.max(0, Math.min(5, Number(body.quality)));
  let ef = word.ease_factor;
  let interval = word.interval_days;
  let reps = word.repetitions;
  let timesCorrect = word.times_correct;
  let timesIncorrect = word.times_incorrect;

  if (quality < 3) {
    reps = 0;
    interval = 0;
    timesIncorrect++;
  } else {
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 3;
    else interval = Math.round(interval * ef);
    reps++;
    timesCorrect++;
  }

  ef = ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (ef < 1.3) ef = 1.3;

  const nextReview = new Date(Date.now() + interval * 86400000).toISOString();

  await env.DB.prepare(
    "UPDATE vocab_words SET ease_factor = ?, interval_days = ?, repetitions = ?, next_review = ?, times_correct = ?, times_incorrect = ? WHERE id = ?"
  ).bind(ef, interval, reps, nextReview, timesCorrect, timesIncorrect, body.word_id).run();

  return json({
    word_id: body.word_id,
    word: word.word,
    quality,
    correct: quality >= 3,
    ease_factor: Math.round(ef * 100) / 100,
    interval_days: interval,
    next_review: nextReview,
    times_correct: timesCorrect,
    times_incorrect: timesIncorrect,
    mastery: reps >= 5 ? "mastered" : reps >= 3 ? "learning" : reps >= 1 ? "familiar" : "new",
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 22. TUTORING SESSIONS — /api/sessions/schedule
// ══════════════════════════════════════════════════════════════════════════════

async function handleScheduleSession(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.student_id || !body?.subject || !body?.scheduled_at) {
    return json({ error: "Missing student_id, subject, and scheduled_at (ISO datetime)" }, 400);
  }

  await ensureV5Tables(env.DB);

  const studentId = body.student_id;
  const studentName = body.student_name || "Anonymous";
  const subject = body.subject;
  const topic = body.topic || "";
  const sessionType = body.session_type || "one-on-one";
  const durationMinutes = Math.min(body.duration_minutes || 30, 120);
  const scheduledAt = body.scheduled_at;
  const notes = body.notes || "";

  // Validate date is in the future
  if (new Date(scheduledAt) < new Date()) {
    return json({ error: "Cannot schedule a session in the past" }, 400);
  }

  // Check for conflicting sessions
  const conflict = await env.DB.prepare(
    "SELECT id FROM tutoring_sessions WHERE student_id = ? AND status = 'scheduled' AND ABS(JULIANDAY(scheduled_at) - JULIANDAY(?)) < ? / 1440.0"
  ).bind(studentId, scheduledAt, durationMinutes).first();

  if (conflict) {
    return json({ error: "You already have a session scheduled at this time", conflicting_session_id: conflict.id }, 409);
  }

  const sessionId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO tutoring_sessions (id, student_id, student_name, subject, topic, session_type, scheduled_at, duration_minutes, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(sessionId, studentId, studentName, subject, topic, sessionType, scheduledAt, durationMinutes, notes).run();

  // Calculate reminder time (30 min before)
  const reminderAt = new Date(new Date(scheduledAt).getTime() - 30 * 60000).toISOString();

  return json({
    session_id: sessionId,
    student_name: studentName,
    subject,
    topic,
    session_type: sessionType,
    scheduled_at: scheduledAt,
    duration_minutes: durationMinutes,
    reminder_at: reminderAt,
    status: "scheduled",
    message: `Session scheduled for ${new Date(scheduledAt).toLocaleString()}. ${durationMinutes} minutes of ${subject}${topic ? ' - ' + topic : ''}. You'll get a reminder 30 minutes before.`,
  });
}

async function handleGetScheduledSessions(request, env) {
  await ensureV5Tables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id");
  if (!studentId) return json({ error: "Missing student_id" }, 400);

  const status = url.searchParams.get("status") || "all";
  const view = url.searchParams.get("view") || "list";

  let query = "SELECT * FROM tutoring_sessions WHERE student_id = ?";
  const params = [studentId];
  if (status !== "all") {
    query += " AND status = ?";
    params.push(status);
  }
  query += " ORDER BY scheduled_at ASC";

  const sessions = await env.DB.prepare(query).bind(...params).all();

  // Upcoming sessions (next 7 days)
  const upcoming = (sessions.results || []).filter(s =>
    s.status === 'scheduled' && new Date(s.scheduled_at) >= new Date() && new Date(s.scheduled_at) <= new Date(Date.now() + 7 * 86400000)
  );

  // Sessions needing reminders (within 30 min)
  const needsReminder = (sessions.results || []).filter(s =>
    s.status === 'scheduled' && !s.reminder_sent &&
    new Date(s.scheduled_at) <= new Date(Date.now() + 30 * 60000) &&
    new Date(s.scheduled_at) >= new Date()
  );

  if (view === "calendar") {
    // Group by date for calendar view
    const calendar = {};
    for (const s of (sessions.results || [])) {
      const date = s.scheduled_at.slice(0, 10);
      if (!calendar[date]) calendar[date] = [];
      calendar[date].push({
        id: s.id,
        subject: s.subject,
        topic: s.topic,
        time: s.scheduled_at.slice(11, 16),
        duration_minutes: s.duration_minutes,
        status: s.status,
        session_type: s.session_type,
      });
    }
    return json({ student_id: studentId, view: "calendar", calendar, upcoming_count: upcoming.length });
  }

  return json({
    student_id: studentId,
    sessions: sessions.results || [],
    upcoming,
    upcoming_count: upcoming.length,
    needs_reminder: needsReminder,
    stats: {
      total_scheduled: (sessions.results || []).filter(s => s.status === 'scheduled').length,
      total_completed: (sessions.results || []).filter(s => s.status === 'completed').length,
      total_cancelled: (sessions.results || []).filter(s => s.status === 'cancelled').length,
    },
  });
}

async function handleCancelSession(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.session_id) return json({ error: "Missing session_id" }, 400);

  await ensureV5Tables(env.DB);

  const session = await env.DB.prepare("SELECT * FROM tutoring_sessions WHERE id = ?").bind(body.session_id).first();
  if (!session) return json({ error: "Session not found" }, 404);
  if (session.status !== 'scheduled') return json({ error: "Can only cancel scheduled sessions" }, 400);

  await env.DB.prepare(
    "UPDATE tutoring_sessions SET status = 'cancelled' WHERE id = ?"
  ).bind(body.session_id).run();

  return json({
    session_id: body.session_id,
    status: "cancelled",
    message: `Session cancelled. Subject: ${session.subject}, was scheduled for ${session.scheduled_at}.`,
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 23. RESOURCE LIBRARY — /api/resources
// ══════════════════════════════════════════════════════════════════════════════

const CURATED_RESOURCES = [
  // Math
  { id: "res-khan-algebra", title: "Khan Academy: Algebra", description: "Free video lessons and practice for all algebra topics", url: "https://www.khanacademy.org/math/algebra", resource_type: "video", subject: "math", topic: "algebra", difficulty: "beginner", tags: ["free", "video", "interactive"] },
  { id: "res-khan-calculus", title: "Khan Academy: Calculus", description: "AP Calculus AB & BC full course with practice", url: "https://www.khanacademy.org/math/calculus-1", resource_type: "video", subject: "math", topic: "calculus", difficulty: "advanced", tags: ["free", "video", "AP"] },
  { id: "res-3b1b-linear", title: "3Blue1Brown: Essence of Linear Algebra", description: "Visual, intuitive explanations of linear algebra concepts", url: "https://www.3blue1brown.com/topics/linear-algebra", resource_type: "video", subject: "math", topic: "linear-algebra", difficulty: "intermediate", tags: ["free", "video", "visual"] },
  { id: "res-3b1b-calculus", title: "3Blue1Brown: Essence of Calculus", description: "Visual explanations making calculus intuitive", url: "https://www.3blue1brown.com/topics/calculus", resource_type: "video", subject: "math", topic: "calculus", difficulty: "intermediate", tags: ["free", "video", "visual"] },
  { id: "res-desmos", title: "Desmos Graphing Calculator", description: "Free online graphing calculator for visualizing functions", url: "https://www.desmos.com/calculator", resource_type: "tool", subject: "math", topic: "general", difficulty: "beginner", tags: ["free", "tool", "interactive"] },
  { id: "res-wolframalpha", title: "Wolfram Alpha", description: "Computational engine for step-by-step math solutions", url: "https://www.wolframalpha.com", resource_type: "tool", subject: "math", topic: "general", difficulty: "intermediate", tags: ["tool", "solver"] },
  { id: "res-paul-calc", title: "Paul's Online Math Notes", description: "Comprehensive calculus and differential equations notes with examples", url: "https://tutorial.math.lamar.edu", resource_type: "article", subject: "math", topic: "calculus", difficulty: "intermediate", tags: ["free", "notes", "examples"] },
  // Science
  { id: "res-khan-physics", title: "Khan Academy: Physics", description: "Free physics course covering mechanics through modern physics", url: "https://www.khanacademy.org/science/physics", resource_type: "video", subject: "science", topic: "physics", difficulty: "intermediate", tags: ["free", "video"] },
  { id: "res-khan-chemistry", title: "Khan Academy: Chemistry", description: "Complete chemistry course from atoms to organic chemistry", url: "https://www.khanacademy.org/science/chemistry", resource_type: "video", subject: "science", topic: "chemistry", difficulty: "intermediate", tags: ["free", "video"] },
  { id: "res-phet", title: "PhET Interactive Simulations", description: "Free interactive science simulations from University of Colorado", url: "https://phet.colorado.edu", resource_type: "tool", subject: "science", topic: "general", difficulty: "beginner", tags: ["free", "interactive", "simulation"] },
  { id: "res-crashcourse-bio", title: "Crash Course Biology", description: "Entertaining, fast-paced biology video series", url: "https://www.youtube.com/playlist?list=PL3EED4C1D684D3ADF", resource_type: "video", subject: "science", topic: "biology", difficulty: "beginner", tags: ["free", "video", "entertaining"] },
  { id: "res-organic-chem-tutor", title: "The Organic Chemistry Tutor", description: "Clear explanations for math, physics, chemistry, and organic chemistry", url: "https://www.youtube.com/@TheOrganicChemistryTutor", resource_type: "video", subject: "science", topic: "chemistry", difficulty: "intermediate", tags: ["free", "video", "practice"] },
  // CS
  { id: "res-freecodecamp", title: "freeCodeCamp", description: "Free coding curriculum with projects and certifications", url: "https://www.freecodecamp.org", resource_type: "practice", subject: "cs", topic: "web-development", difficulty: "beginner", tags: ["free", "interactive", "projects"] },
  { id: "res-leetcode", title: "LeetCode", description: "Coding challenges for data structures and algorithms practice", url: "https://leetcode.com", resource_type: "practice", subject: "cs", topic: "algorithms", difficulty: "intermediate", tags: ["free", "practice", "interview-prep"] },
  { id: "res-python-docs", title: "Python Official Tutorial", description: "The official Python tutorial for beginners", url: "https://docs.python.org/3/tutorial/", resource_type: "article", subject: "cs", topic: "python", difficulty: "beginner", tags: ["free", "official", "tutorial"] },
  { id: "res-mdn-web", title: "MDN Web Docs", description: "Comprehensive web development documentation and tutorials", url: "https://developer.mozilla.org/en-US/docs/Learn", resource_type: "article", subject: "cs", topic: "web-development", difficulty: "beginner", tags: ["free", "official", "reference"] },
  // Humanities
  { id: "res-purdue-owl", title: "Purdue OWL", description: "Writing guide covering research, citation, and essay structure", url: "https://owl.purdue.edu", resource_type: "article", subject: "english", topic: "essay-writing", difficulty: "intermediate", tags: ["free", "writing", "citation"] },
  { id: "res-crashcourse-history", title: "Crash Course World History", description: "Engaging world history video series by John Green", url: "https://www.youtube.com/playlist?list=PLBDA2E52FB1EF80C9", resource_type: "video", subject: "history", topic: "world-history", difficulty: "beginner", tags: ["free", "video", "entertaining"] },
  { id: "res-khan-econ", title: "Khan Academy: Economics", description: "Microeconomics and macroeconomics full courses", url: "https://www.khanacademy.org/economics-finance-domain", resource_type: "video", subject: "economics", topic: "general", difficulty: "intermediate", tags: ["free", "video"] },
  { id: "res-grammarly", title: "Grammarly", description: "AI writing assistant for grammar, clarity, and style", url: "https://www.grammarly.com", resource_type: "tool", subject: "english", topic: "grammar", difficulty: "beginner", tags: ["tool", "writing", "AI"] },
];

async function handleGetResources(request, env) {
  await ensureV5Tables(env.DB);
  const url = new URL(request.url);
  const subject = url.searchParams.get("subject");
  const topic = url.searchParams.get("topic");
  const resourceType = url.searchParams.get("type");
  const difficulty = url.searchParams.get("difficulty");
  const search = url.searchParams.get("search");

  let resources = [...CURATED_RESOURCES];

  // Also load user-added resources from DB
  let dbQuery = "SELECT * FROM learning_resources ORDER BY avg_rating DESC, created_at DESC";
  const dbResources = await env.DB.prepare(dbQuery).all();
  const dbResults = (dbResources.results || []).map(r => ({ ...r, tags: JSON.parse(r.tags || '[]') }));
  resources = [...resources, ...dbResults];

  // Filter
  if (subject) resources = resources.filter(r => r.subject === subject);
  if (topic) resources = resources.filter(r => r.topic === topic);
  if (resourceType) resources = resources.filter(r => r.resource_type === resourceType);
  if (difficulty) resources = resources.filter(r => r.difficulty === difficulty);
  if (search) {
    const s = search.toLowerCase();
    resources = resources.filter(r =>
      (r.title || "").toLowerCase().includes(s) ||
      (r.description || "").toLowerCase().includes(s) ||
      (r.topic || "").toLowerCase().includes(s) ||
      (r.tags || []).some(t => t.toLowerCase().includes(s))
    );
  }

  // Group by subject
  const bySubject = {};
  for (const r of resources) {
    if (!bySubject[r.subject]) bySubject[r.subject] = [];
    bySubject[r.subject].push(r);
  }

  return json({
    total: resources.length,
    resources,
    by_subject: bySubject,
    filters: {
      subjects: [...new Set(CURATED_RESOURCES.map(r => r.subject))],
      types: [...new Set(CURATED_RESOURCES.map(r => r.resource_type))],
      difficulties: ["beginner", "intermediate", "advanced"],
    },
  });
}

async function handleAddResource(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.title || !body?.subject) return json({ error: "Missing title and subject" }, 400);

  await ensureV5Tables(env.DB);

  const resourceId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO learning_resources (id, title, description, url, resource_type, subject, topic, difficulty, added_by, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(
    resourceId, body.title, body.description || "", body.url || "",
    body.resource_type || "article", body.subject, body.topic || "",
    body.difficulty || "intermediate", body.added_by || "user",
    JSON.stringify(body.tags || [])
  ).run();

  return json({
    id: resourceId,
    title: body.title,
    subject: body.subject,
    created: true,
    message: `Resource "${body.title}" added to the library.`,
  });
}

async function handleRateResource(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.resource_id || !body?.student_id || !body?.rating) {
    return json({ error: "Missing resource_id, student_id, and rating (1-5)" }, 400);
  }
  if (body.rating < 1 || body.rating > 5) return json({ error: "Rating must be 1-5" }, 400);

  await ensureV5Tables(env.DB);

  // Check if already rated
  const existing = await env.DB.prepare(
    "SELECT id FROM resource_ratings WHERE resource_id = ? AND student_id = ?"
  ).bind(body.resource_id, body.student_id).first();

  if (existing) {
    // Update existing rating
    await env.DB.prepare(
      "UPDATE resource_ratings SET rating = ?, review = ? WHERE id = ?"
    ).bind(body.rating, body.review || "", existing.id).run();
  } else {
    const ratingId = crypto.randomUUID().slice(0, 12);
    await env.DB.prepare(
      "INSERT INTO resource_ratings (id, resource_id, student_id, rating, review) VALUES (?, ?, ?, ?, ?)"
    ).bind(ratingId, body.resource_id, body.student_id, body.rating, body.review || "").run();
  }

  // Update resource avg rating
  const ratingStats = await env.DB.prepare(
    "SELECT COUNT(*) as count, SUM(rating) as sum, ROUND(AVG(rating), 2) as avg FROM resource_ratings WHERE resource_id = ?"
  ).bind(body.resource_id).first();

  await env.DB.prepare(
    "UPDATE learning_resources SET rating_sum = ?, rating_count = ?, avg_rating = ? WHERE id = ?"
  ).bind(ratingStats?.sum || 0, ratingStats?.count || 0, ratingStats?.avg || 0, body.resource_id).run();

  return json({
    resource_id: body.resource_id,
    your_rating: body.rating,
    avg_rating: ratingStats?.avg || 0,
    total_ratings: ratingStats?.count || 0,
    recorded: true,
  });
}


// ══════════════════════════════════════════════════════════════════════════════
// 24. PROGRESS MILESTONES — /api/milestones
// ══════════════════════════════════════════════════════════════════════════════

async function handleCreateMilestone(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.student_id || !body?.title) return json({ error: "Missing student_id and title" }, 400);

  await ensureV5Tables(env.DB);

  const studentId = body.student_id;
  const title = body.title;
  const description = body.description || "";
  const subject = body.subject || "general";
  const milestoneType = body.milestone_type || "custom";
  const targetValue = body.target_value || 1;

  const milestoneId = crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    "INSERT INTO progress_milestones (id, student_id, title, description, subject, milestone_type, target_value) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(milestoneId, studentId, title, description, subject, milestoneType, targetValue).run();

  return json({
    milestone_id: milestoneId,
    title,
    description,
    subject,
    milestone_type: milestoneType,
    target_value: targetValue,
    current_value: 0,
    progress_percent: 0,
    status: "in_progress",
    message: `Milestone created: "${title}". Track your progress with POST /api/milestones/complete.`,
  });
}

async function handleGetMilestones(request, env) {
  await ensureV5Tables(env.DB);
  const url = new URL(request.url);
  const studentId = url.searchParams.get("student_id");
  if (!studentId) return json({ error: "Missing student_id" }, 400);

  const subject = url.searchParams.get("subject");
  const showCompleted = url.searchParams.get("completed") !== "false";

  let query = "SELECT * FROM progress_milestones WHERE student_id = ?";
  const params = [studentId];
  if (subject) {
    query += " AND subject = ?";
    params.push(subject);
  }
  if (!showCompleted) {
    query += " AND completed = 0";
  }
  query += " ORDER BY completed ASC, created_at DESC";

  const milestones = await env.DB.prepare(query).bind(...params).all();

  // Auto-detect milestones from activity
  const autoMilestones = [];

  // Quiz milestones
  const quizCount = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM quiz_results WHERE student_id = ?"
  ).bind(studentId).first();
  if ((quizCount?.c || 0) >= 1) autoMilestones.push({ type: "quiz_first", title: "First Quiz", achieved: true, value: quizCount?.c || 0 });
  if ((quizCount?.c || 0) >= 10) autoMilestones.push({ type: "quiz_10", title: "10 Quizzes Taken", achieved: true, value: quizCount?.c || 0 });
  if ((quizCount?.c || 0) >= 50) autoMilestones.push({ type: "quiz_50", title: "50 Quizzes Taken", achieved: true, value: quizCount?.c || 0 });
  else autoMilestones.push({ type: "quiz_50", title: "50 Quizzes Taken", achieved: false, value: quizCount?.c || 0, target: 50 });

  // Vocab milestones
  const vocabCount = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM vocab_words WHERE student_id = ?"
  ).bind(studentId).first();
  if ((vocabCount?.c || 0) >= 50) autoMilestones.push({ type: "vocab_50", title: "50 Vocabulary Words", achieved: true, value: vocabCount?.c || 0 });
  else autoMilestones.push({ type: "vocab_50", title: "50 Vocabulary Words", achieved: false, value: vocabCount?.c || 0, target: 50 });

  // Study time milestones
  const studyTime = await env.DB.prepare(
    "SELECT SUM(total_focus_seconds) as total FROM study_timers WHERE student_id = ? AND status = 'completed'"
  ).bind(studentId).first();
  const totalHours = Math.round((studyTime?.total || 0) / 3600 * 10) / 10;
  if (totalHours >= 10) autoMilestones.push({ type: "study_10h", title: "10 Hours of Study", achieved: true, value: totalHours });
  else autoMilestones.push({ type: "study_10h", title: "10 Hours of Study", achieved: false, value: totalHours, target: 10 });

  // Stats
  const completed = (milestones.results || []).filter(m => m.completed).length;
  const total = (milestones.results || []).length;

  return json({
    student_id: studentId,
    milestones: (milestones.results || []).map(m => ({
      ...m,
      progress_percent: m.target_value > 0 ? Math.min(100, Math.round((m.current_value / m.target_value) * 100)) : 0,
    })),
    auto_milestones: autoMilestones,
    stats: {
      custom_milestones: total,
      custom_completed: completed,
      auto_achieved: autoMilestones.filter(m => m.achieved).length,
      auto_total: autoMilestones.length,
    },
  });
}

async function handleCompleteMilestone(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.milestone_id) return json({ error: "Missing milestone_id" }, 400);

  await ensureV5Tables(env.DB);

  const milestone = await env.DB.prepare("SELECT * FROM progress_milestones WHERE id = ?").bind(body.milestone_id).first();
  if (!milestone) return json({ error: "Milestone not found" }, 404);

  const newValue = body.value !== undefined ? body.value : milestone.target_value;
  const completed = newValue >= milestone.target_value;

  await env.DB.prepare(
    "UPDATE progress_milestones SET current_value = ?, completed = ?, completed_at = ?, celebration_shown = 0 WHERE id = ?"
  ).bind(newValue, completed ? 1 : 0, completed ? new Date().toISOString() : null, body.milestone_id).run();

  // Grant achievement for completing milestones
  if (completed) {
    await grantAchievement(env.DB, milestone.student_id, "milestone_achiever", "Milestone Achiever", "Completed a learning milestone");

    // Check for 5 milestone completion
    const totalCompleted = await env.DB.prepare(
      "SELECT COUNT(*) as c FROM progress_milestones WHERE student_id = ? AND completed = 1"
    ).bind(milestone.student_id).first();
    if ((totalCompleted?.c || 0) >= 5) {
      await grantAchievement(env.DB, milestone.student_id, "milestone_master", "Milestone Master", "Completed 5 learning milestones");
    }
  }

  const celebrations = [
    "You did it! Another milestone down.",
    "Progress is everything. Keep moving forward.",
    "That's what growth looks like. Well done.",
    "One step at a time. You're getting there.",
    "Hard work pays off. This proves it.",
  ];

  return json({
    milestone_id: body.milestone_id,
    title: milestone.title,
    current_value: newValue,
    target_value: milestone.target_value,
    progress_percent: Math.min(100, Math.round((newValue / milestone.target_value) * 100)),
    completed,
    celebration: completed ? celebrations[Math.floor(Math.random() * celebrations.length)] : null,
    message: completed
      ? `Milestone completed: "${milestone.title}". ${celebrations[Math.floor(Math.random() * celebrations.length)]}`
      : `Progress updated: ${Math.round((newValue / milestone.target_value) * 100)}% toward "${milestone.title}".`,
  });
}

async function handleShareMilestone(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.milestone_id) return json({ error: "Missing milestone_id" }, 400);

  await ensureV5Tables(env.DB);

  const milestone = await env.DB.prepare("SELECT * FROM progress_milestones WHERE id = ?").bind(body.milestone_id).first();
  if (!milestone) return json({ error: "Milestone not found" }, 404);
  if (!milestone.completed) return json({ error: "Can only share completed milestones" }, 400);

  const shareMessage = body.message || `I just completed "${milestone.title}" on Roadie!`;

  await env.DB.prepare(
    "UPDATE progress_milestones SET shared = 1, share_message = ? WHERE id = ?"
  ).bind(shareMessage, body.milestone_id).run();

  const shareUrl = `https://roadie.blackroad.io/milestones/${milestone.id}`;
  const shareText = encodeURIComponent(shareMessage + " " + shareUrl);

  return json({
    milestone_id: body.milestone_id,
    title: milestone.title,
    shared: true,
    share_message: shareMessage,
    share_links: {
      url: shareUrl,
      twitter: `https://twitter.com/intent/tweet?text=${shareText}`,
      copy: shareUrl,
    },
    message: `Milestone shared! Let others see what you've accomplished.`,
  });
}
