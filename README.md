# Factory Chinese Pro · 工厂汉语

## Start today

បើក dist/index.html ក្នុង Chrome។ ចុច Continue learning ដើម្បីរៀនសន្ទនាអំពីគោលដៅផលិតកម្ម។ ចុច Play B ហើយហាត់ឆ្លើយជាភាសាចិន។ ចុច Toggle model lines ដើម្បីផ្ទៀងផ្ទាត់។ បើចង់ចាប់ពីដំបូង ចូល Learning path រួចជ្រើស Level 1។

Open dist/index.html in a desktop browser. This is the built website. The root index.html is for the Vite development server. Chrome's local file storage may differ by file path. Keep the same filename and location. Install a Mandarin voice in your operating system if audio fails. Some voices need internet access.

Start with Lesson 11, Production targets. Listen to A, choose Play B, record your answer, then reveal the example. Try repeating the exchange in Khmer under Interpreter. Under Learning path, take the placement quiz for a different starting point. It estimates vocabulary recognition only.

The opening profile is personalized for Pheaktra. Edit the profile and interview examples before distributing publicly. The dashboard starts at zero. Daily checkboxes are manual. Active practice time pauses after two minutes without a click or keypress. For spaced review choose Vocabulary → Review. Learned schedules another check after 1, 3, 7, 14 or 30 days. Review again makes a card due immediately. Three successful marks count as mastery.

## Web development and installation

Use Node 24 with npm. From the extracted project directory run these commands.

    npm ci
    npm test
    npm run dev

For a release build run the following.

    npx tsc
    npm run build
    npx vite preview

Publish all of dist together at an HTTPS origin. On Android select Install app from Chrome's menu. On iOS open the page in Safari and use Share → Add to Home Screen. Open the hosted app once online to cache lessons. Microphone and installation features need a supported secure context. Only the web version provides the full dashboard. For development the Vite server proxies /api to localhost port 5080.

## Local optional API

Install .NET 10 SDK. For a disposable SQLite demo, open a second PowerShell window at the project root.

    $env:ASPNETCORE_ENVIRONMENT="Development"
    $env:LocalDemo="1"
    dotnet run --project api --urls http://localhost:5080

Use npm run dev in the first window. In Settings register and sign in. Upload backup writes the whole browser profile including text chat. Restore overwrites local data. No automatic merging. Signing out clears the in-memory session only. Use separate browser profiles on shared computers. Audio recordings are temporary. Browser dictation may send audio to a browser provider.

Swagger UI is at http://localhost:5080/swagger in Development. Run node api-test.mjs against a disposable demo instance. It creates a random test account and verifies unauthorized access, registration, login, Unicode round-trip and admin denial.

| Endpoint | Use |
|---|---|
| POST /api/auth/register | JSON email and password |
| POST /api/auth/login | Same fields. Returns accessToken. Send as Authorization Bearer token for protected routes. |
| GET or POST /api/progress | Read or overwrite the signed-in user's profile JSON. Includes days and cards. |
| GET /api/admin/users | Admin role only. Lists accounts and last backup timestamps. |
| POST /api/chat | Tutor role only. Send actor, mode and messages containing role and content. Returns assistant role and content. |

## SQL Server and deployment

The standard provider uses SQL Server and applies the EF migration on startup. Set ConnectionStrings__School in the server environment and leave LocalDemo unset. For a native deployment copy the contents of dist into api/wwwroot before running dotnet publish api -c Release. Use a TLS reverse proxy. For local Docker Compose copy .env.example to .env and set SQL_PASSWORD to a unique long complex password without semicolons or dollar signs. Review SQL Server licensing before using the included local developer setup.

    docker compose up --build

Visit http://localhost:5080. The local Compose configuration uses the SQL administrator for setup. Before public deployment use a restricted runtime account, separate migration credentials, encrypted transport, persistent data protection keys, backups, verified email delivery, registration controls, limits on request volume and a secret manager. Never commit .env. These are development defaults.

AI is optional. Set OPENAI_API_KEY and optionally OPENAI_MODEL only on the server. After verifying the registered account, edit and run api/grant.sql in the application database for Tutor access. Repeat with Admin only for a trusted administrator. AI requests may incur charges. 503 means AI is disabled, 403 means no matching role. This version uses browser dictation and synthesized replies. It does not assess pronunciation.

## Android and iOS source

From mobile, run npm ci and npx expo start. Use a compatible Expo SDK 54 development client or simulator. To generate JavaScript bundles run npx expo export --platform android --platform ios. Native builds require platform tooling and signing. The included code contains offline word cards, Mandarin speech, dialogues, grammar and interview practice. Learned cards are saved on the device. For the full web interface and the same server endpoints, set EXPO_PUBLIC_SCHOOL_URL to the hosted HTTPS site before starting Expo. Native learned flags and the embedded browser's progress are independent. No secret belongs in Expo public variables.

## Content and scope

Edit words.txt, talk.txt, grammar.txt, jobs.txt and examples.mjs. Run node seed.mjs to regenerate course.json and copy it into mobile before a new mobile build. The course is bundled JSON. Identity and per-user backup documents are in the database. This release does not implement a normalized course database or a full multi-user editorial admin system. The Admin page provides a personal vocabulary importer and a restricted account activity list.

336 entries include 300 factory terms and 36 foundation words. The vocabulary quiz bank uses 336 automatically constructed translation questions. Thirty short dialogue scenarios double as interpreter prompts in both directions. There are 20 grammar lessons and 20 interview prompts. Some examples use reusable sentence patterns or ask the meaning of a term. Pinyin is generated with pinyin-pro. Have a bilingual instructor review translations and contextual readings before formal training. Six level targets are future curriculum goals. Navigation and key dashboard labels switch languages. Some controls remain English.

Further work includes the extended 5,000-word curriculum, 100 interview prompts, full localization, account recovery delivery, advanced analytics, reminders, certificates, automatic interpretation assessment, the complete editorial console and native feature parity. No certification or HSK equivalence is implied.

## Verification

Course checks, TypeScript, Vite production build, Chromium desktop and 375px mobile viewport, navigation, cards, quiz, checklist, browser login, backup and offline reload passed. The .NET project built and generated a SQL Server migration. The API smoke test used SQLite. Expo exported both mobile platforms. Physical devices, live SQL Server, Docker Compose, paid AI, speech services and microphone quality still require testing.
