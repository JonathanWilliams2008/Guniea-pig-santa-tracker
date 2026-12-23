# Guinea Pig Santa Tracker --- Project Specification

**Document type:** Product and technical implementation brief\
**Status:** Initial specification for AI-assisted development\
**Primary audience:** AI coding agent / software developer\
**Project name:** Guinea Pig Santa Tracker

------------------------------------------------------------------------

## 1. Project summary

Build a family-friendly, publicly accessible website inspired by the
experience and information architecture of the NORAD Tracks Santa
website. The subject, characters, copy, artwork and visual details must
be entirely guinea-pig themed.

The central feature is a full-screen interactive world map showing Santa
Guinea Pig travelling around the world on Christmas Eve. The journey is
simulated, follows a predefined route containing hundreds of real-world
cities, and runs from **24 December at 11:00 UK time for 24 hours**,
ending on **25 December at 11:00 UK time**.

Outside the live tracking period, the website should show a countdown to
the next journey and basic information about Santa. The application is
intended for family use, not as a commercial service. Keep the
implementation practical and avoid unnecessary infrastructure or
complexity.

The aim is to build a reusable tracker architecture whose route, timing,
characters, artwork, copy, events, statistics and visual styling can be
customised without rewriting the core tracking engine.

## 2. Product goals

1.  Deliver a convincing NORAD-style tracking experience using
    real-world geography.
2.  Make Santa's movement smooth and continuous between destinations.
3.  Support a long, predefined route of hundreds of real-world cities.
4.  Provide a shared journey: every visitor sees the same current
    position and journey progress.
5.  Provide a year-round landing experience with a countdown and Santa
    information.
6.  Make the entire experience distinctly guinea-pig themed, including
    characters, language, news, statistics and event concepts.
7.  Make all artwork replaceable through clearly organised asset files
    and configuration, without changing application logic.
8.  Keep the architecture extensible so more characters, activities or
    features can be added later.
9.  Keep the codebase understandable, documented and straightforward for
    a family project.

## 3. Explicit scope

### 3.1 Included in the initial version

-   Full-screen interactive world map.
-   Mapbox map integration.
-   Smoothly animated Santa sleigh marker.
-   Predefined route of hundreds of real-world cities.
-   Route line / travelled trail and upcoming destination information.
-   Location interaction that displays a guinea-pig-themed news update.
-   Countdown outside the tracking period.
-   Basic Santa information outside the tracking period.
-   Character profiles for Santa Guinea Pig and the reindeer.
-   Automatically generated news updates based on route progress and
    events.
-   Statistics dashboard.
-   Christmas music and sound effects, with mute and volume controls.
-   A simple public dashboard suitable for family use.
-   Replaceable artwork and configurable visual styling.
-   A shared journey for all visitors.

### 3.2 Not included initially

Do not build these unless explicitly requested in a later phase:

-   Games or mini-games.
-   Video section.
-   User accounts or visitor registration.
-   Personalised user experiences.
-   A complex interactive or 3D North Pole environment.
-   Additional North Pole staff characters beyond Santa and the
    reindeer.
-   AI-generated news content requiring an external AI service.
-   Real GPS tracking or physical tracking hardware.
-   A complex enterprise admin system.

The architecture may leave room for future additions, but do not
implement out-of-scope features pre-emptively.

## 4. Audience and access

-   The website is publicly accessible and intended primarily for family
    and friends.
-   No visitor login or account system is required.
-   There is no requirement for a private administrator account.
-   Any dashboard/control interface included in the initial build should
    be simple and suitable for the family project; do not introduce
    authentication unless later requested.
-   Do not expose secret credentials, private tokens or privileged
    service keys in browser code.

**Important interpretation:** The user initially requested an admin
dashboard, but later clarified that everyone in the family can use the
dashboard, that this is a small family application, and that they do not
expect to change the journey after publishing. Prioritise a simple
public-facing tracker/dashboard and pre-launch configuration over a
sophisticated protected admin panel. If an operational control panel is
proposed, keep it optional and do not let unauthenticated visitors alter
the canonical journey or shared state.

## 5. User experience and visual direction

### 5.1 Overall design

The website should be close in spirit and information architecture to
NORAD Tracks Santa, but with an original guinea-pig identity. Do not
copy NORAD branding, logos, proprietary artwork, text or exact visual
assets.

Visual direction: - A full-screen, map-first experience. - Realistic
world geography. - A map style that can be customised, with
Christmas-themed visual treatments layered over it. - A polished
Christmas atmosphere, such as night-time colours, festive route effects
and subtle decorative details. - Guinea-pig humour throughout the
interface. - The map should remain legible and useful; decorative
effects must not obscure geography or tracking information.

Use placeholder assets initially. Every illustration, character image,
marker, logo, background, sound and other media asset should be
straightforward to replace.

### 5.2 Main states

The site should have at least two principal states:

**Off-season / countdown state** - Show a clear countdown to the next
scheduled journey. - Show basic information about Santa Guinea Pig. -
Show character information for Santa and the reindeer. - Do not build an
elaborate year-round North Pole simulation.

**Live tracking state** - Show the interactive map as the primary
focus. - Show Santa's current location and next destination. - Show
journey progress and statistics. - Show recent guinea-pig-themed news
updates. - Show the travelled route and current / upcoming route
segment. - Provide sound controls.

The transition into and out of the live tracking period should happen
automatically based on the configured schedule and UK time.

## 6. Map and tracking experience

### 6.1 Map provider

Use **Mapbox** for the interactive map.

Implementation requirements: - Use the official, currently supported
Mapbox web mapping SDK appropriate to the chosen frontend. - Keep the
Mapbox access token in environment/configuration appropriate for a
public browser token. Never commit secret tokens. - Document how to
create and configure the Mapbox token. - Keep map style identifiers and
presentation settings configurable. - Make the map responsive across
desktop, tablet and mobile. - Handle map loading errors and missing
configuration gracefully.

Mapbox usage has account, token and usage considerations. Document any
required account setup and check current Mapbox terms/pricing during
implementation rather than assuming unlimited free usage.

### 6.2 Route data

The route must be a data structure, not hardcoded into map components or
tracking UI.

Each route stop should support fields such as: - Stable unique ID. -
Sequence/order. - City name. - Country name and ISO country code where
available. - Latitude and longitude. - Planned arrival time or journey
offset. - Planned departure time or stop duration, if stops are used. -
Short location description. - Optional event identifiers. - Optional
news template/context data.

The initial route should contain hundreds of real-world cities
distributed around the world. The route should be curated and stored in
a maintainable data file or database seed. Do not generate a different
route independently for each visitor.

Route data must be validated: - Coordinates must be valid. - Sequence
values must be unambiguous. - Stops must be ordered. - Timing must fit
the full 24-hour journey. - Duplicate or malformed stops should be
detected. - Route data should be easy to edit before deployment.

The user has selected a predefined route, not a dynamically generated
route. Do not make dynamic route generation a requirement.

### 6.3 Movement and interpolation

Santa should travel continuously and smoothly between consecutive route
stops.

The tracking engine should: 1. Determine the current journey time from a
single canonical schedule. 2. Identify the current route segment. 3.
Calculate progress through that segment. 4. Interpolate the current
geographic position between the segment's coordinates. 5. Provide the
current position, previous stop, next stop and progress to the frontend.
6. Update the marker smoothly without visible jumping between cities.

Use an appropriate geographic interpolation approach. For long
distances, consider interpolation along a great-circle path rather than
naïve linear interpolation of latitude and longitude. Ensure the marker
behaves sensibly around the International Date Line and at high
latitudes.

The frontend may animate between server-provided or deterministically
calculated positions for smooth rendering, but it must not create a
separate, divergent journey for each visitor.

### 6.4 Route presentation

The map should support: - Santa's current position marker. - A custom
sleigh marker placeholder. - A travelled route line/trail. - An upcoming
route segment. - Destination markers where appropriate. - City and
country labels where appropriate. - Zoom and pan controls. - A way to
return to / focus on Santa. - Responsive layout.

The route and markers should be visually configurable. Use placeholder
artwork for Santa's sleigh and any other custom map graphics.

### 6.5 Selecting a destination

When a visitor selects a destination or relevant map location, display a
panel or popup containing a humorous guinea-pig-themed news update.

Examples of tone only: - "Santa Guinea Pig has been spotted approaching
London. Local hay reserves are on high alert." - "Breaking: A suspicious
quantity of carrots has been unloaded near Paris." - "Reindeer Flight
Control confirms that all hooves remain inside the sleigh."

These examples are illustrative; create original variations.

## 7. Schedule and shared journey

### 7.1 Canonical schedule

Default schedule: - Start: **24 December, 11:00 Europe/London**. -
Duration: **24 hours**. - End: **25 December, 11:00 Europe/London**.

Use the IANA timezone `Europe/London`, not a hardcoded UTC offset. This
ensures the schedule remains correct if the UK daylight-saving rules
change in future years.

The journey should be associated with a specific year. Calculate the
next upcoming Christmas Eve schedule using the current date and the
configured timezone.

### 7.2 Fixed schedule

The journey follows a predetermined schedule. It should not dynamically
speed up or slow down to catch up.

The route timing should be authored so that all planned stops and
segments fit into the 24-hour window. If the app is opened after the
scheduled start, it should calculate Santa's correct position from the
current time rather than starting the animation from the beginning.

### 7.3 Shared state

All visitors must see the same canonical journey: - Same start and end
time. - Same route. - Same current position for a given instant. - Same
route progress and calculated statistics. - Same event state.

Prefer deterministic calculation from the canonical schedule and route
data. Do not rely on an individual visitor's browser session as the
source of truth.

### 7.4 Off-season countdown

Outside the live period, show a countdown to the next 24 December, 11:00
UK time start.

The countdown must: - Use the `Europe/London` timezone. - Update
accurately. - Handle year transitions. - Avoid assuming that Christmas
is always a fixed number of seconds away. - Transition automatically
into the live tracking state at the scheduled start.

After the journey ends, show an appropriate completed state and
countdown to the next journey.

## 8. Characters and profiles

### 8.1 Initial characters

Initial character roster: - Santa Guinea Pig. - Guinea pig reindeer
(support multiple individual reindeer).

Do not invent a large cast for the initial version. Design the character
model so more characters and roles can be added later.

### 8.2 Character profiles

Each character profile should support: - Name. - Role/title. - Image or
illustration. - Short biography. - Fun facts. - Optional personality /
humorous description. - Optional display order. - Active/visible
setting.

Use placeholder artwork and keep character content separate from UI
code.

### 8.3 Asset replacement

All character art must be replaceable by swapping files and/or changing
a central asset reference. Do not embed character artwork as base64 or
scatter hardcoded image paths throughout components.

Provide an asset manifest or similarly clear mechanism that maps logical
asset names to files. Include sensible placeholders and document the
recommended image formats, dimensions and filenames.

## 9. News and event system

### 9.1 Automatic news

News updates should be generated automatically from route progress and
events. The user prefers a ridiculous, satirical style full of
guinea-pig jokes.

Do not require manual writing of every update. Do not call an external
AI service to generate routine updates.

Use a template-driven system with reusable templates and data variables,
for example: - Current city. - Country. - Previous destination. - Next
destination. - Journey milestone. - Event type. - Presents delivered. -
Reindeer-related statistic.

The system should produce varied, grammatically sensible updates and
avoid repeating the exact same line too frequently.

### 9.2 Events

Create a data-driven event model. Events can be associated with route
stops or journey offsets.

Example event categories: - Departure from the North Pole. - Arrival in
a city. - Country milestone. - Present-delivery milestone. - Reindeer
snack break. - Sleigh / weather-related comic incident. - Journey
halfway point. - Final delivery. - Return / journey completion.

The initial implementation can use a modest selection of event types.
The architecture should make it straightforward to add more without
rewriting the tracking engine.

An event should support: - Stable ID. - Trigger condition (route stop,
journey offset, milestone or other defined trigger). - Event type. -
Display title. - Description or news template reference. - Optional
character reference. - Optional statistic changes. - Optional sound
effect reference.

Events must be deterministic and shared: all visitors should see the
same events for the same journey time. Avoid firing duplicate events on
every frontend render.

## 10. Statistics dashboard

Include all of the following statistics: 1. Presents delivered. 2.
Distance travelled. 3. Countries visited. 4. Cities visited. 5. Reindeer
snack consumption. 6. Hay consumed.

Where possible, derive statistics from route progress and event data
rather than maintaining unrelated manual counters.

Requirements: - Clearly distinguish current totals from final projected
totals if both are shown. - Use consistent units. - Avoid implausible
negative values or accidental double-counting. - Make the calculation
logic testable. - Keep labels and display formatting configurable. -
Statistics must be consistent for all visitors.

For fictional statistics such as hay consumed and reindeer snacks,
define deterministic rules or event-driven values so all visitors see
the same numbers.

## 11. Audio

Include: - Optional background Christmas music. - Optional sound
effects, such as sleigh bells and event sounds. - A visible mute/unmute
control. - Volume controls where practical. - Sensible default behaviour
that respects browser autoplay restrictions. - No audio should play
unexpectedly before the visitor interacts with the page if the browser
blocks autoplay.

All audio files must be replaceable through the asset
manifest/configuration. Use placeholder audio or clearly documented
temporary assets during development; do not use unlicensed commercial
music.

## 12. Technical architecture

### 12.1 General approach

Use a modular architecture with a clear separation between: -
Presentation / UI. - Map rendering. - Tracking calculations. - Route and
schedule data. - Events and news generation. - Character and asset
data. - Statistics calculations. - Audio controls and playback.

The tracking engine must not contain guinea-pig-specific presentation
assumptions. It should track a generic moving entity along a scheduled
route. The guinea-pig theme belongs in configuration, content, assets
and UI presentation.

### 12.2 Suggested frontend

Use **React** for the website, with a modern JavaScript or TypeScript
setup. Prefer TypeScript if it does not add unreasonable complexity;
type the route, schedule, character, event and statistics models.

Use: - React for UI and component structure. - Mapbox GL JS (or the
current recommended Mapbox React integration) for mapping. - CSS
modules, a coherent styling system or another maintainable styling
approach. - A lightweight state solution appropriate to the app's actual
needs; do not add a large state-management library without
justification.

Build reusable components, for example: - `TrackerMap` - `SantaMarker` -
`RouteLayer` - `Countdown` - `CurrentLocationPanel` -
`DestinationNews` - `StatisticsDashboard` - `CharacterProfile` -
`AudioControls` - `TrackerHeader` / navigation as needed.

### 12.3 Hosting and backend constraints

The user wants to host the site on **GitHub Pages** and does not want a
custom domain.

GitHub Pages is static hosting. It does not run a server-side
application, provide a database, or securely store private secrets.

Therefore, the initial architecture should be compatible with a static
frontend: - Deploy the built frontend to GitHub Pages. - Store route,
character, event, news-template and display configuration in
version-controlled static data files (JSON/TypeScript or equivalent). -
Calculate the scheduled journey deterministically in the browser from
the same published schedule and route data, so every visitor sees the
same result. - Do not introduce Laravel, a database, Redis or a hosted
backend unless a concrete requirement emerges that cannot be met by
static hosting. - Do not put secret credentials in frontend code. A
Mapbox public access token is expected to be used client-side, but
configure it as a public build-time setting and restrict it
appropriately in Mapbox. - Explain that changes to published static
route/configuration data require a new GitHub Pages deployment.

The user has said they do not expect to change the journey after
publishing. This makes a static, data-driven approach particularly
suitable.

### 12.4 Admin / configuration interface interpretation

The user initially expressed interest in an admin dashboard, then
clarified that everyone in the family can use the dashboard, no login is
required, and they do not expect to change the journey after
publication.

For the initial version: - Prioritise a public tracker dashboard rather
than a privileged admin system. - Provide clear, centralised
configuration files for pre-launch editing. - If a simple route/content
editor is proposed, it must not allow arbitrary public visitors to
overwrite the published canonical journey. - Do not create a public
write API or expose repository credentials. - A future editing interface
could create a downloadable configuration file or a proposed change for
the site owner to commit and redeploy.

Do not spend significant development time on a full admin CRUD system in
the initial release.

## 13. Data model suggestions

Use appropriate typed models or schemas. These are conceptual examples,
not a requirement to copy the exact structure.

### Route stop

-   `id`
-   `order`
-   `city`
-   `country`
-   `countryCode`
-   `latitude`
-   `longitude`
-   `arrivalOffsetSeconds` or equivalent journey-relative timing
-   `departureOffsetSeconds` or stop duration, if applicable
-   `description`
-   `eventIds`

### Character

-   `id`
-   `name`
-   `role`
-   `biography`
-   `funFacts`
-   `imageAssetKey`
-   `displayOrder`
-   `isActive`

### Event

-   `id`
-   `trigger`
-   `triggerValue`
-   `type`
-   `title`
-   `descriptionTemplate`
-   `characterId`
-   `soundAssetKey`
-   `statisticEffects`

### News template

-   `id`
-   `triggerType`
-   `template`
-   `variables`
-   `weight` or selection priority
-   Optional cooldown / repeat prevention metadata

### Tracker configuration

-   `startMonth`
-   `startDay`
-   `startTime`
-   `timeZone`
-   `durationHours`
-   `mapStyle`
-   `assetManifest`
-   `audioSettings`
-   `statisticsSettings`
-   `themeSettings`

Validate all static data at build time or application startup where
practical.

## 14. Suggested project structure

Use a structure along these lines, adapting it to the selected tooling:

``` text
guinea-pig-santa-tracker/
├── public/
│   ├── assets/
│   │   ├── characters/
│   │   ├── markers/
│   │   ├── backgrounds/
│   │   ├── audio/
│   │   └── placeholders/
│   └── favicon/
├── src/
│   ├── app/
│   ├── components/
│   │   ├── map/
│   │   ├── tracker/
│   │   ├── dashboard/
│   │   ├── characters/
│   │   ├── news/
│   │   └── audio/
│   ├── config/
│   ├── data/
│   │   ├── route/
│   │   ├── characters/
│   │   ├── events/
│   │   └── news/
│   ├── hooks/
│   ├── services/
│   │   ├── tracking/
│   │   ├── statistics/
│   │   ├── events/
│   │   └── news/
│   ├── styles/
│   ├── types/
│   └── utils/
├── documentation/
├── .env.example
├── README.md
└── package.json
```

## 15. Accessibility, responsiveness and reliability

-   Support desktop, tablet and mobile screen sizes.
-   Ensure the map and important tracker information remain usable on
    smaller screens.
-   Provide text alternatives for meaningful images.
-   Use accessible labels for map controls, audio controls and
    interactive elements.
-   Do not rely on colour alone to convey route or status.
-   Respect reduced-motion preferences where practical.
-   Provide a way to mute all sound.
-   Handle unavailable map tiles, failed asset loads and missing
    optional audio gracefully.
-   Show a useful fallback message if Mapbox configuration is missing.
-   Keep the countdown and tracking calculations correct even if the
    visitor's browser tab has been inactive and later becomes active
    again.
-   Do not assume animation frame timing is an accurate clock.
    Recalculate position from the canonical timestamp.

## 16. Testing requirements

At minimum, add tests for:

### Schedule and countdown

-   Correct start and end instants in `Europe/London`.
-   Correct next-Christmas calculation.
-   Countdown before the journey.
-   Live state at the start instant.
-   Completed state at the end instant.
-   Year rollover and timezone handling.

### Tracking engine

-   Position at the beginning of the route.
-   Position at the end of a segment.
-   Position halfway through a segment.
-   Transition between stops.
-   Correct previous and next destination.
-   International Date Line and high-latitude behaviour.
-   Deterministic result for the same timestamp and route.

### Statistics

-   Presents delivered calculation.
-   Distance travelled calculation.
-   Unique country count.
-   City count.
-   Deterministic fictional consumption statistics.
-   No double-counting at stop boundaries.

### News and events

-   Correct trigger behaviour.
-   Deterministic event availability.
-   No duplicate event generation.
-   Valid template variable substitution.
-   Reasonable variation without nonsensical output.

### UI

-   Countdown state.
-   Live tracking state.
-   Completed state.
-   Map loading fallback.
-   Audio mute controls.
-   Responsive layouts.

## 17. Development phases

Build incrementally. Do not attempt to implement every feature in one
enormous step.

### Phase 1 --- Project foundation

-   Set up the React project.
-   Configure GitHub Pages deployment.
-   Add environment/configuration documentation.
-   Establish the folder structure and types.
-   Create the placeholder asset manifest.
-   Build the basic responsive page shell.

**Acceptance criteria:** The site builds successfully and deploys to
GitHub Pages. Placeholder assets load correctly.

### Phase 2 --- Schedule and tracking engine

-   Implement the `Europe/London` schedule.
-   Implement countdown and live/completed states.
-   Implement route data structures and validation.
-   Implement deterministic position calculation and geographic
    interpolation.
-   Add unit tests.

**Acceptance criteria:** Given the same timestamp and route, the engine
always returns the same current position, route segment and progress.

### Phase 3 --- Map

-   Integrate Mapbox.
-   Render the world map.
-   Add the sleigh placeholder marker.
-   Add route and travelled trail.
-   Add smooth marker updates.
-   Add destination selection and responsive map controls.

**Acceptance criteria:** Santa moves smoothly along the configured route
and the map remains synchronised with the canonical schedule.

### Phase 4 --- Dashboard and statistics

-   Add current location and next destination.
-   Add route progress.
-   Add all six requested statistics.
-   Add destination information panel.

**Acceptance criteria:** All displayed data is derived consistently from
the route, schedule and event data.

### Phase 5 --- Characters, events and news

-   Add Santa and reindeer profiles.
-   Implement event definitions and triggers.
-   Implement the template-based news system.
-   Connect destination selection to relevant news.

**Acceptance criteria:** Route progress produces appropriate, humorous,
deterministic updates without requiring manual authoring of every
update.

### Phase 6 --- Audio and visual polish

-   Add music and sound effects.
-   Add mute and volume controls.
-   Apply the NORAD-inspired but original guinea-pig visual identity.
-   Replace generic placeholders where assets are available.
-   Test responsive and reduced-motion behaviour.

**Acceptance criteria:** The experience is coherent, usable and fully
guinea-pig themed; all artwork can be replaced through the documented
asset system.

### Phase 7 --- Final validation and documentation

-   Test the full 24-hour schedule using simulated timestamps.
-   Test all route segments and event triggers.
-   Test deployment from a clean checkout.
-   Document Mapbox setup, asset replacement, route editing and
    deployment.

**Acceptance criteria:** A developer can configure the route and replace
artwork by following the documentation, without modifying the tracking
engine.

## 18. Instructions to the AI coding agent

1.  Read this specification before writing code.
2.  Start by inspecting the repository and identifying any existing code
    or conventions. Do not overwrite existing work blindly.
3.  Before implementation, provide a concise proposed plan and identify
    any genuinely blocking ambiguities. Do not ask questions already
    answered in this specification.
4.  Use the simplest architecture that satisfies the requirements. In
    particular, do not introduce a backend or database when a static,
    deterministic GitHub Pages application is sufficient.
5.  Implement in phases. Keep the project runnable after each phase.
6.  Do not build games, videos, accounts or an elaborate North Pole
    environment in the initial version.
7.  Do not hardcode route data, character content, event text or asset
    paths inside presentation components.
8.  Keep the tracking engine generic and separate from
    guinea-pig-specific content.
9.  Use replaceable placeholder assets. Do not block implementation
    waiting for final artwork.
10. Do not invent or embed copyrighted NORAD assets. Create an original
    visual identity inspired by the general tracker concept.
11. Do not expose secrets or privileged credentials in the client.
12. Add meaningful automated tests, particularly for timezones, schedule
    boundaries, route interpolation and deterministic shared state.
13. Document all setup steps and required environment variables.
14. Do not claim a feature is complete unless it has been implemented
    and tested.
15. At the end of each phase, summarise what changed, how to run it,
    what was tested and any remaining issues.

## 19. Outstanding implementation choices

The following details are intentionally left to the developer to choose
sensibly and document: - Exact React build tool (for example, Vite). -
TypeScript versus JavaScript (TypeScript is preferred if practical). -
Exact Mapbox SDK integration. - Exact visual layout of dashboard
panels. - Exact route of hundreds of cities and the timing distribution
across those stops. - Exact fictional values and rules for hay and
reindeer snack consumption. - Exact number and names of the initial
reindeer. - Specific placeholder artwork and audio assets. - Whether a
simple public configuration preview is useful.

Choose practical defaults, keep choices easy to change, and avoid
delaying the first working prototype over minor details.

------------------------------------------------------------------------

## Definition of success

The project is successful when a family member can open the GitHub Pages
website, see a polished guinea-pig-themed NORAD-style tracker, view the
countdown outside Christmas Eve, and follow the same smoothly animated
Santa Guinea Pig journey on the map throughout the scheduled 24-hour
Christmas Eve experience. The route, characters, artwork, news
templates, events and presentation should be straightforward to
customise without rewriting the core tracking engine.
