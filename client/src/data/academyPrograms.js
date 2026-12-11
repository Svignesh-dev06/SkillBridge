const makeLessons = (course, topics) => topics.map(([title, body, example, practice]) => ({title, body, example, practice}))

const htmlLessons = makeLessons('HTML', [
  ['How browsers read HTML', 'HTML describes the meaning and structure of a page. Use a doctype, a root html element, metadata in head, and visible content in body.', '<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>My page</title></head>\n<body><h1>Hello</h1></body>\n</html>', 'Create a valid page shell and change its title.'],
  ['Headings and text', 'Use one clear h1 for the page topic, then nest h2–h6 by meaning. p is a paragraph; strong means importance and em means emphasis. Avoid using headings only to make text large.', '<h1>Garden journal</h1>\n<h2>Spring</h2>\n<p><strong>Tip:</strong> Water <em>early</em>.</p>', 'Write a page with a logical heading outline and two paragraphs.'],
  ['Semantic page landmarks', 'header, nav, main, section, article, aside, and footer communicate page regions. Use main once for the primary content. A div has no built-in meaning; use it when no semantic element fits.', '<header><h1>Site name</h1></header>\n<nav aria-label="Main">…</nav>\n<main><article><h2>Story</h2></article></main>\n<footer>Contact</footer>', 'Structure an article page with header, navigation, main, article, and footer.'],
  ['Links and paths', 'a creates a link; href holds its destination. Use descriptive link text, relative paths for pages in your site, and mailto only when an email link is intended. target blank should be used sparingly.', '<a href="about.html">About our team</a>\n<a href="https://example.com" target="_blank" rel="noopener">External resource</a>', 'Link two local pages and one external reference with clear text.'],
  ['Images and alternative text', 'img uses src and alt. Write alt that conveys the image purpose; use empty alt for purely decorative images. Set width and height to reduce layout shift. figure and figcaption pair media with a caption.', '<figure><img src="garden.jpg" alt="Rows of seedlings in a greenhouse" width="640" height="420"><figcaption>Seedlings in April</figcaption></figure>', 'Add a meaningful image and caption; explain when alt should be empty.'],
  ['Lists and tables', 'ul and ol contain li elements. Tables are for tabular data, not page layout. Use caption, thead, tbody, th, and scope so column or row headings are understandable.', '<table><caption>Weekly hours</caption><thead><tr><th scope="col">Day</th><th scope="col">Hours</th></tr></thead><tbody><tr><td>Mon</td><td>2</td></tr></tbody></table>', 'Make a three-row schedule table with a caption and scoped headers.'],
  ['Forms and labels', 'form groups controls for submission. Every input needs a programmatic label. Use the right input type, name, required, and autocomplete. A placeholder is a hint, not a label. button type submit submits; type button does not.', '<label for="email">Email</label>\n<input id="email" name="email" type="email" autocomplete="email" required>\n<button type="submit">Join</button>', 'Build a name, email, and password form with labels and suitable input types.'],
  ['Useful native elements', 'Use button for actions and a for navigation. details and summary provide a disclosure, dialog is for modal content, and audio/video can provide media with controls. Native elements improve keyboard behavior.', '<details><summary>Show the answer</summary><p>HTML gives content meaning.</p></details>', 'Add an FAQ disclosure and make its keyboard operation clear.'],
  ['Accessibility and validation', 'Set the document language. Keep headings ordered, label controls, provide image alternatives, and ensure links make sense out of context. Validate nesting and inspect keyboard navigation; ARIA should supplement, not replace, native semantics.', '<html lang="en">\n<main><h1>Feedback</h1><label for="message">Message</label><textarea id="message" name="message"></textarea></main>', 'Audit your earlier page for language, labels, heading order, and keyboard use.'],
  ['HTML mini project', 'Combine semantic structure, responsive-friendly content, useful links, accessible images, and a validated form. HTML controls meaning; presentation belongs in CSS and interaction belongs in JavaScript.', '<main><article><h1>My first portfolio</h1><p>About this project.</p><a href="#contact">Contact me</a></article><section id="contact"><h2>Contact</h2></section></main>', 'Build a one-page student profile and review it with the checklist above.'],
])

const cssLessons = makeLessons('CSS', [
  ['Connect CSS to HTML', 'CSS controls presentation. Prefer an external stylesheet linked from head. Rules contain a selector and declarations. Keep content in HTML and visual decisions in CSS.', '<link rel="stylesheet" href="styles.css">\n.card { color: #18324a; }', 'Create a stylesheet and style a heading and card.'],
  ['Selectors and cascade', 'Type, class, attribute, and pseudo-class selectors target elements. The cascade considers origin, importance, specificity, and source order. Prefer simple class selectors over brittle deep selectors.', '.card { padding: 1rem; }\n.card a:hover { text-decoration: underline; }', 'Style a card using a class and add hover and focus-visible states.'],
  ['Box model and sizing', 'Content, padding, border, and margin make up the box model. box-sizing border-box makes declared width include padding and border. Use max-width for readable content and avoid fixed heights for text.', '* { box-sizing: border-box; }\n.card { width: 100%; max-width: 42rem; padding: 1.25rem; }', 'Create a fluid card with comfortable spacing and no overflow.'],
  ['Color and typography', 'Use readable contrast, a small type scale, and line-height around 1.5 for body text. rem follows the root size, em follows context, and clamp can create fluid sizing.', 'body { font: 1rem/1.6 system-ui, sans-serif; color: #182432; }\nh1 { font-size: clamp(2rem, 5vw, 3.5rem); }', 'Set readable body text and a responsive heading scale.'],
  ['Display and positioning', 'Block and inline describe flow. Flex and grid are layout tools. Position static is normal flow; relative creates an offset context, absolute positions against a containing block, and fixed sticks to the viewport.', '.stack { display: flex; flex-direction: column; gap: 1rem; }\n.badge { position: absolute; inset: 1rem 1rem auto auto; }', 'Choose normal flow for a content card and explain when absolute positioning is suitable.'],
  ['Flexbox layouts', 'Flexbox arranges items along one main axis. Use justify-content for the main axis and align-items for the cross axis. gap provides consistent spacing without margin hacks.', '.toolbar { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }', 'Build a toolbar that wraps on narrow screens.'],
  ['CSS Grid', 'Grid handles rows and columns together. Use minmax and auto-fit for responsive cards. Name areas when they clarify a larger layout.', '.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: 1.25rem; }', 'Make a three-card layout that naturally becomes one column on mobile.'],
  ['Responsive design', 'Start with flexible content, then add breakpoints where the layout needs them. Use relative units, max-width, responsive images, and viewport metadata. Test narrow widths and zoom.', '@media (max-width: 42rem) { .sidebar { display: none; } .layout { grid-template-columns: 1fr; } }', 'Add a breakpoint to your page only when its current layout stops working.'],
  ['States, focus, and motion', 'Provide visible focus for keyboard users. Use hover and focus-visible thoughtfully. Respect reduced-motion preferences and do not communicate state using color alone.', ':focus-visible { outline: 3px solid #1769aa; outline-offset: 3px; }\n@media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; } }', 'Add a visible focus ring and reduced-motion rule.'],
  ['CSS mini project', 'Combine design tokens, spacing, typography, grid or flex, responsive rules, and accessible interaction states. Inspect computed styles when a rule does not apply and check contrast and overflow.', ':root { --space: 1rem; --ink: #182432; --surface: #fff; }\n.panel { color: var(--ink); background: var(--surface); padding: var(--space); border-radius: 1rem; }', 'Style your HTML portfolio and review it at mobile and desktop widths.'],
])

const basicTopics = {
 javascript: ['Values and variables', 'Conditions and loops', 'Functions and scope', 'Arrays and objects', 'DOM and events', 'Forms and validation', 'Modules and errors', 'Promises and async', 'Fetch and HTTP', 'JavaScript project'],
 react: ['Components and JSX', 'Props and composition', 'State and events', 'Lists and keys', 'Forms and controlled inputs', 'Effects and lifecycle', 'Data fetching', 'Routing concepts', 'Accessibility and testing', 'React project'],
 backend: ['HTTP and server basics', 'Node runtime and modules', 'Express routes', 'Request validation', 'REST and status codes', 'Database fundamentals', 'Authentication concepts', 'Errors and logging', 'Testing and security', 'API project'],
 devops: ['Linux files and shell', 'Processes and permissions', 'Networking and DNS', 'Git workflow', 'Containers and images', 'Docker Compose', 'CI pipeline stages', 'Cloud concepts', 'Monitoring and logs', 'Deployment project'],
 data: ['Questions and datasets', 'Spreadsheet formulas', 'SQL SELECT and WHERE', 'Grouping and joins', 'Python data basics', 'Cleaning data', 'Summary statistics', 'Charts and interpretation', 'Privacy and bias', 'Analysis project'],
 marketing: ['Audience and goals', 'Customer journeys', 'Search intent and SEO', 'Content planning', 'Social channel strategy', 'Paid campaign basics', 'Analytics and events', 'Funnels and conversion', 'Experiment design', 'Campaign project'],
}
const courseTopics = {
 devops: {
  linux:['Terminal and paths','Files and directories','Inspect files','Users and permissions','Processes and signals','Environment variables','Shell pipes and redirects','Package managers','Network troubleshooting','Linux operations project'],
  'git-containers':['Git commits and history','Branches and merges','Remote repositories','Conflict resolution','Image and container basics','Write a Dockerfile','Ports and environment','Volumes and persistence','Compose services','Container project'],
  delivery:['CI workflow triggers','Install and dependency caching','Automated checks','Build artifacts','Secrets in CI','Deployment environments','Cloud regions and services','Infrastructure configuration','Safe deployment strategies','Delivery pipeline project'],
  operations:['Service health checks','Structured application logs','Metrics and dashboards','Alert signals','Availability and latency','Incident roles and notes','Rollback and recovery','Backups and restore drills','Capacity basics','Operations runbook project'],
 },
 data: {
  foundations:['Ask an analysis question','Inspect a spreadsheet','Cell references and formulas','Sort and filter','Handle missing values','Data types and tidy tables','Descriptive summaries','Pivot tables','Data quality checks','Spreadsheet analysis project'],
  sql:['Tables and SELECT','Filter and sort rows','Aggregate functions','GROUP BY and HAVING','INNER and LEFT joins','NULL handling','CASE expressions','Subqueries and CTEs','Window function basics','SQL reporting project'],
  'python-data':['Python collections','Load tabular data','Inspect a DataFrame','Select and filter rows','Handle missing data','Transform columns','Group and aggregate','Join datasets','Reproducible notebooks','Python analysis project'],
  visualization:['Mean, median, and spread','Distributions and outliers','Compare groups carefully','Correlation and limits','Choose a chart type','Labels and scales','Avoid misleading charts','Uncertainty and sampling','Tell a data story','Visualization project'],
 },
 marketing: {
  audience:['Business and user goals','Audience research questions','Personas grounded in evidence','Customer journey stages','Value proposition','Channel fit','Ethical segmentation','Campaign brief','Budget and constraints','Audience strategy project'],
  'seo-content':['Search intent types','Keyword research basics','Page titles and descriptions','Headings and useful copy','Technical crawlability','Internal linking','Content briefs','Accessible media','Content quality review','SEO content project'],
  campaigns:['Campaign objectives','Channel selection','Creative and message','Landing page basics','Paid search structure','Social campaign setup','Budget pacing','Conversion events','Policy and consent','Campaign plan project'],
  analytics:['Measurement plan','Events and naming','UTM campaign tags','Funnel stages','Conversion rates','Attribution caveats','A/B test hypothesis','Sample size caution','Privacy-aware reporting','Analytics project'],
 },
}
const explanations = {
 javascript: 'JavaScript adds behavior to pages. Practice with small examples, inspect values, and handle errors explicitly.', react: 'React builds interfaces from reusable components. Keep data flow clear and give interactive controls accessible names.', backend: 'A backend receives requests, validates input, applies rules, and returns predictable responses. Protect data and secrets.', devops: 'DevOps makes software delivery repeatable and observable. Prefer reviewed configuration and safe rollback plans.', data: 'Analysis starts with a clear question and trustworthy data. Explain assumptions and avoid claiming more than the data supports.', marketing: 'Marketing connects audience needs, useful messaging, channels, and measurement. Use consent-aware data and test one clear hypothesis.',
}

const lessonDetails = {
 javascript: [
  ['Use const for bindings you will not reassign and let for changing values. Strings, numbers, booleans, null, and undefined are primitive values.', 'const student = { name: "Mina" };\nlet score = 0;\nscore += 1;', 'Store a learner name and update a lesson count.'],
  ['Use strict equality (===), clear boolean conditions, and loops for repeated work. Array methods such as map and filter often express collection work clearly.', 'const passed = score >= 8;\nif (passed) console.log("Passed");', 'Check a score threshold and loop over three course names.'],
  ['Functions accept inputs (parameters) and can return outputs. Prefer small functions with clear names. Block scope keeps let and const inside their braces.', 'function addTax(price, rate) { return price * (1 + rate); }', 'Write and call a function that converts minutes to seconds.'],
  ['Arrays are ordered lists; objects group named properties. Use map to transform, filter to select, and find to locate an item.', 'const courses = [{name:"HTML", done:true}];\nconst done = courses.filter(course => course.done);', 'Filter an array of tasks to show only completed items.'],
  ['The DOM represents the page as objects. Select elements, listen for events, and update text or classes. Avoid inserting untrusted strings as HTML.', 'const button = document.querySelector("button");\nbutton.addEventListener("click", () => { document.querySelector("p").textContent = "Saved"; });', 'Make a button update a status message.'],
  ['Read form values from controls and use built-in constraints such as required and type=email. Prevent default only when JavaScript handles a valid submission.', 'form.addEventListener("submit", event => { event.preventDefault(); console.log(new FormData(form).get("email")); });', 'Validate a short form and show a helpful confirmation.'],
  ['ES modules use export and import to split code into files. Throw errors for exceptional cases and use try/catch where you can recover or explain failure.', 'export function formatName(name) { return name.trim(); }\n// import { formatName } from "./format.js";', 'Move a reusable formatter into its own module.'],
  ['Promises represent work that finishes later. async functions return promises; await makes asynchronous steps easier to read. Handle rejection paths.', 'async function load() { try { return await getData(); } catch (error) { return null; } }', 'Write an async function that handles a failed request.'],
  ['Fetch performs HTTP requests. Check response.ok before parsing data, represent loading and error states, and never assume a request succeeded.', 'const response = await fetch("/api/courses");\nif (!response.ok) throw new Error("Request failed");\nconst courses = await response.json();', 'Plan the loading, success, empty, and error states for a course list.'],
  ['A small project combines state, events, modules, and safe DOM updates. Test edge cases and make empty or failed states understandable.', 'const lessons = ["Structure", "Styles"];\nconst completed = new Set();', 'Build a lesson checklist that tracks completed lessons and explains its state.'],
 ],
 react: [
  ['A component is a JavaScript function that returns JSX. JSX uses className, one parent, and expressions inside braces.', 'function Greeting() { return <h1>Welcome to the course</h1>; }', 'Create a reusable page heading component.'],
  ['Props pass read-only data from a parent. Compose small components instead of building one large component with many branches.', 'function CourseCard({ title, level }) { return <article><h2>{title}</h2><p>{level}</p></article>; }', 'Pass a course title and level into a card.'],
  ['State stores values that change over time. useState returns a value and a setter; never mutate arrays or objects in place.', 'const [count, setCount] = useState(0);\n<button onClick={() => setCount(value => value + 1)}>Add</button>', 'Build a counter and explain why the setter is used.'],
  ['Render repeated items with map and provide a stable key based on identity. Keys help React track items when the list changes.', 'items.map(item => <li key={item.id}>{item.name}</li>)', 'Render a list of lessons with stable IDs.'],
  ['Controlled inputs get their value from React state and update through onChange. Label every field and show validation feedback.', '<input value={email} onChange={event => setEmail(event.target.value)} />', 'Build a controlled email field with a visible label.'],
  ['Effects synchronize with external systems such as a subscription or document title. Include dependencies and cleanup; do not use effects for simple derived values.', 'useEffect(() => { document.title = title; }, [title]);', 'Update the document title when a selected lesson changes.'],
  ['Data fetching has loading, success, and failure states. Abort or ignore outdated work on cleanup and validate the response.', 'useEffect(() => { const controller = new AbortController(); fetch(url,{signal:controller.signal}); return () => controller.abort(); }, [url]);', 'Sketch accessible loading and error messages for a request.'],
  ['A router maps URLs to page components. Use links for navigation and preserve meaningful headings and focus behavior after transitions.', '<Link to="/courses/html">Study HTML</Link>', 'Plan routes for a course list, lesson, and exam.'],
  ['Use semantic elements and labels, test keyboard use, and check component states. Keep rendering deterministic and avoid using index as a key for reorderable lists.', '<button type="button" aria-pressed={saved} onClick={toggleSaved}>Save lesson</button>', 'Make a save control that communicates its pressed state.'],
  ['A React project combines components, state, routes, forms, and async data. Break the interface into parts and test the key user journey.', 'function App() { return <main><CourseList /></main>; }', 'Create a course tracker with a list, lesson detail, and saved progress.'],
 ],
 backend: [
  ['HTTP requests include a method, URL, headers, and sometimes a body. Servers return a status, headers, and response body.', 'GET /api/courses\n200 OK', 'Describe the request and response for opening a course detail.'],
  ['Node.js runs JavaScript outside the browser. Modules isolate responsibilities; package scripts document repeatable commands.', 'import { createServer } from "node:http";', 'Separate routing, validation, and persistence responsibilities.'],
  ['Express routes match methods and paths. Middleware runs in order, so authentication and validation should be placed deliberately.', 'app.get("/api/courses", (req, res) => res.json({items:[]}));', 'Design list and detail endpoints for courses.'],
  ['Treat all request input as untrusted. Validate types, lengths, allowed values, and ownership before applying changes.', 'const title = String(req.body.title || "").trim();\nif (!title || title.length > 120) return res.status(400).json({error:"Invalid title"});', 'List validation rules for a course enrollment endpoint.'],
  ['REST endpoints model resources. Use appropriate methods and status codes; return consistent error shapes and avoid leaking internal details.', 'POST /api/enrollments\n201 Created', 'Choose methods and status codes for create, read, update, and delete.'],
  ['Relational databases store related records in tables with keys and constraints. Transactions keep related changes consistent.', 'SELECT title FROM courses WHERE published = TRUE ORDER BY title;', 'Sketch tables for learners, courses, and enrollments.'],
  ['Authentication establishes identity; authorization checks permission. Store password hashes, protect sessions, and enforce access on the server.', 'if (!req.user) return res.status(401).json({error:"Sign in required"});', 'Explain why hiding an admin button is not authorization.'],
  ['Log useful context without secrets or personal data. Central error handlers return safe messages while retaining diagnostic detail privately.', 'app.use((err, req, res, next) => { logger.error(err); res.status(500).json({error:"Unexpected error"}); });', 'Decide what to log for a failed request without recording credentials.'],
  ['Test valid and invalid requests. Use parameterized queries, rate limits where appropriate, secure headers, and least-privilege credentials.', 'await request(app).get("/api/courses").expect(200);', 'Write a test matrix for unauthorized and malformed requests.'],
  ['A small API project includes routes, validation, persistent data, authorization, tests, and setup documentation.', 'GET /health -> {"status":"ok"}', 'Build and document a course API with one protected operation.'],
 ],
}

function generatedLessons(track, courseId) {
  return (courseTopics[track]?.[courseId] || basicTopics[track]).map((title, i) => { const detail=lessonDetails[track]?.[i]; return {title, body:detail ? detail[0] : `${explanations[track]} Lesson ${i + 1} introduces ${title.toLowerCase()}, explains when it is useful, and guides you through a practical example. Take notes, make the example your own, and check your result before moving on.`, example:detail ? detail[1] : `// ${title}\n// Write a small example, run it, and explain what each line does.`, practice:detail ? detail[2] : `Create a small exercise that demonstrates ${title.toLowerCase()}, then describe one common mistake and how you fixed it.`} })
}

const specialistQuizzes = {
 html: [
  ['What belongs in the document head?', 'Metadata such as the title and viewport settings.', 'The main visible article content.', 'Only images that appear on screen.'],
  ['Why use the lang attribute on html?', 'It identifies the document language for assistive technology and browsers.', 'It selects the page color scheme.', 'It automatically translates every paragraph.'],
  ['Which heading structure is most useful?', 'A logical hierarchy that reflects the page outline.', 'Use h1 only because other headings are obsolete.', 'Choose headings only by their visual size.'],
  ['What should a link use for its destination?', 'An href attribute and descriptive link text.', 'A src attribute and an empty label.', 'A placeholder attribute.'],
  ['When should an image have empty alt text?', 'When it is decorative and adds no information.', 'Whenever the image is a photograph.', 'When the image file is large.'],
  ['What is the purpose of a label associated with an input?', 'It gives the control an accessible name and a larger click target.', 'It submits the form automatically.', 'It replaces the input name sent with the form.'],
  ['Which element is intended for a page’s primary content?', 'main', 'span', 'aside'],
  ['When should you use a table?', 'To present data with meaningful rows and columns.', 'To position every element on a page.', 'To create a navigation menu.'],
  ['Which element should trigger an action?', 'button', 'a with no href', 'div with a click handler in every case'],
  ['What does required on a form control provide?', 'A native constraint that the field must be filled before a valid submission.', 'Server-side validation and storage by itself.', 'An accessible label automatically.'],
 ],
 css: [
  ['What is the usual role of an external CSS file?', 'Keep presentation rules separate from page content.', 'Store the page’s database records.', 'Replace semantic HTML elements.'],
  ['What makes a class selector useful?', 'It lets styles target a reusable group of elements.', 'It always overrides every other CSS rule.', 'It changes the HTML document language.'],
  ['What does box-sizing: border-box do?', 'Includes padding and border inside the declared width and height.', 'Removes all margins from the page.', 'Makes every element a flex container.'],
  ['Which Flexbox property aligns items along the cross axis?', 'align-items', 'font-weight', 'border-style'],
  ['Which layout tool is designed for rows and columns together?', 'CSS Grid', 'text-decoration', 'float for every layout'],
  ['What is a good responsive layout approach?', 'Use flexible sizing and add breakpoints where the content needs them.', 'Set a fixed width for every phone model.', 'Hide all content below desktop size.'],
  ['What is CSS specificity used for?', 'Helping determine which matching declaration wins in the cascade.', 'Choosing the document language.', 'Validating HTML form values.'],
  ['Why add a visible :focus-visible style?', 'Keyboard users can locate the currently focused control.', 'Mouse users see a larger cursor.', 'It automatically labels buttons.'],
  ['What does rem usually reference?', 'The font size of the root element.', 'The current viewport width.', 'The nearest image width.'],
  ['How should reduced-motion preferences be handled?', 'Reduce or remove nonessential motion when the user requests it.', 'Force animations to run faster.', 'Disable keyboard navigation.'],
 ],
}
const trackQuizPrinciples = {
 javascript: {correct:'Use the language feature for its intended purpose, then check the value and handle errors.', wrong:['Mutate shared values until the output looks right.','Assume asynchronous work has finished immediately.','Insert untrusted input as HTML without checking it.']},
 react: {correct:'Keep data flow explicit, update state through its setter, and preserve accessible interaction.', wrong:['Mutate state objects directly and expect a render.','Use effects for every calculated value.','Use clickable divs in place of labeled controls.']},
 backend: {correct:'Validate untrusted input, check authorization on the server, and return a safe response.', wrong:['Trust the client to enforce permissions.','Return internal stack traces to every caller.','Store credentials directly in source code.']},
 devops: {correct:'Make changes repeatable, reviewed, observable, and recoverable.', wrong:['Deploy unreviewed changes directly to production.','Put secrets in a public repository.','Ignore service health after a release.']},
 data: {correct:'Check data quality, use a method suited to the question, and explain limitations.', wrong:['Treat missing values as zero without investigation.','Choose a chart only because it looks dramatic.','Claim that correlation proves causation.']},
 marketing: {correct:'Start with audience needs and a measurable goal, then measure with privacy in mind.', wrong:['Collect personal data without consent.','Optimize clicks even when the content misleads.','Report a conversion without defining its event.']},
}
function makeQuiz(course, track) {
  if (specialistQuizzes[track]) return specialistQuizzes[track].map(([prompt, correct, wrongOne, wrongTwo], i) => {
    const answer=i%4; const options=[wrongOne,wrongTwo,'It automatically performs an unrelated task.']; options.splice(answer,0,correct)
    return {prompt,options,answer,explanation:`${correct} Review the related lesson and verify the concept in your practice.`}
  })
  const bank=trackQuizPrinciples[track]
  return Array.from({length: 10}, (_, i) => {
    const answer=i%4; const options=[...bank.wrong]; options.splice(answer,0,bank.correct)
    return {prompt:`${course.lessons[i].title}: what is the best practice?`, options, answer, explanation:bank.correct}
  })
}
function course(id, title, track, lessons) { const value = {id, title, track, lessons:lessons||generatedLessons(track,id)}; value.quiz = makeQuiz(value, track); return value }

export const academyPrograms = [
 {id:'frontend', title:'Frontend Developer', description:'Start with HTML and CSS, then build interactive interfaces with JavaScript and React.', courses:[course('html','HTML Foundations','html',htmlLessons),course('css','CSS & Responsive Design','css',cssLessons),course('javascript','JavaScript Essentials','javascript'),course('react','React Applications','react')]},
 {id:'full-stack', title:'Full-Stack Developer', description:'Learn the browser, frontend applications, server APIs, and data foundations step by step.', courses:[course('html','HTML Foundations','html',htmlLessons),course('css','CSS & Responsive Design','css',cssLessons),course('javascript','JavaScript Essentials','javascript'),course('react','React Applications','react'),course('backend','Backend APIs with Node.js','backend')]},
 {id:'devops', title:'DevOps & Cloud', description:'Build a foundation in Linux, networking, containers, delivery, and operations.', courses:[course('linux','Linux & Networking','devops'),course('git-containers','Git & Containers','devops'),course('delivery','CI/CD & Cloud','devops'),course('operations','Monitoring & Operations','devops')]},
 {id:'data-analytics', title:'Data Analytics', description:'Go from useful questions and clean data to SQL, charts, and clear explanations.', courses:[course('foundations','Data & Spreadsheet Foundations','data'),course('sql','SQL for Analysis','data'),course('python-data','Python Data Analysis','data'),course('visualization','Statistics & Visualization','data')]},
 {id:'digital-marketing', title:'Digital Marketing', description:'Learn audience research, search, content, campaigns, and responsible measurement.', courses:[course('audience','Audience & Strategy','marketing'),course('seo-content','SEO & Content','marketing'),course('campaigns','Campaign Planning','marketing'),course('analytics','Analytics & Experiments','marketing')]},
]

export function getProgram(id) { return academyPrograms.find((program) => program.id === id) }
