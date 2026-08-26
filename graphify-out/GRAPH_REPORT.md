# Graph Report - .  (2026-08-25)

## Corpus Check
- Corpus is ~27,964 words - fits in a single context window. You may not need a graph.

## Summary
- 372 nodes · 646 edges · 15 communities (11 shown, 4 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.8)
- Token cost: 110,179 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Design Prototype Runtime|Design Prototype Runtime]]
- [[_COMMUNITY_Cairn Design Language|Cairn Design Language]]
- [[_COMMUNITY_App Shell and Chrome|App Shell and Chrome]]
- [[_COMMUNITY_Home, Composer and Focus Modes|Home, Composer and Focus Modes]]
- [[_COMMUNITY_Answer Rendering and Search State|Answer Rendering and Search State]]
- [[_COMMUNITY_Answer Actions and Backend API|Answer Actions and Backend API]]
- [[_COMMUNITY_Backend Dependencies and Scripts|Backend Dependencies and Scripts]]
- [[_COMMUNITY_UI Dependencies and Scripts|UI Dependencies and Scripts]]
- [[_COMMUNITY_UI TypeScript Config|UI TypeScript Config]]
- [[_COMMUNITY_Backend TypeScript Config|Backend TypeScript Config]]
- [[_COMMUNITY_WebSocket Protocol Stub|WebSocket Protocol Stub]]
- [[_COMMUNITY_ESLint Flat Config|ESLint Flat Config]]
- [[_COMMUNITY_Next.js Turbopack Config|Next.js Turbopack Config]]
- [[_COMMUNITY_Next.js Ambient Types|Next.js Ambient Types]]
- [[_COMMUNITY_PostCSS Tailwind Config|PostCSS Tailwind Config]]

## God Nodes (most connected - your core abstractions)
1. `Cairn Research Desk Prototype` - 22 edges
2. `useSearch()` - 20 edges
3. `compilerOptions` - 16 edges
4. `compilerOptions` - 13 edges
5. `Answer Screen` - 11 edges
6. `walk()` - 9 edges
7. `walkXImport()` - 9 edges
8. `walkElement()` - 9 edges
9. `createRuntime()` - 9 edges
10. `useTheme()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Protocol-Compatible Backend Stub (src/app.ts)` --semantically_similar_to--> `Component (DCLogic prototype logic)`  [INFERRED] [semantically similar]
  README.md → delivery-format-and-sample-topic/project/Cairn.dc.html
- `Measured, Not Simulated Progress` --semantically_similar_to--> `No Fake Percentages`  [INFERRED] [semantically similar]
  README.md → delivery-format-and-sample-topic/project/Cairn.dc.html
- `Cairn Mark Favicon` --references--> `Cairn Research Desk Prototype`  [INFERRED]
  ui/app/icon.svg → delivery-format-and-sample-topic/project/Cairn.dc.html
- `Cairn Mark Favicon` --implements--> `Sidebar Rail`  [INFERRED]
  ui/app/icon.svg → delivery-format-and-sample-topic/project/Cairn.dc.html
- `Cairn Mark Favicon` --shares_data_with--> `Design Tokens`  [INFERRED]
  ui/app/icon.svg → delivery-format-and-sample-topic/project/Cairn.dc.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Answer Run Flow: composer to cited synthesis** — delivery_format_and_sample_topic_project_cairn_dc_composer, delivery_format_and_sample_topic_project_cairn_dc_modepicker, delivery_format_and_sample_topic_project_cairn_dc_run, delivery_format_and_sample_topic_project_cairn_dc_stagedprogress, delivery_format_and_sample_topic_project_cairn_dc_sourcespanel, delivery_format_and_sample_topic_project_cairn_dc_answerscreen, delivery_format_and_sample_topic_project_cairn_dc_citationpopover, delivery_format_and_sample_topic_project_cairn_dc_followups [INFERRED 0.85]
- **Ordered Server-to-Client Frame Sequence** — readme_wireprotocol, readme_sourcesframe, readme_messageframe, readme_messageendframe, readme_errorframe, readme_searchstatemachine, readme_backendstub [EXTRACTED 1.00]
- **Epistemic Honesty Principles of the Cairn Desk** — delivery_format_and_sample_topic_project_cairn_dc_nofakepercentages, delivery_format_and_sample_topic_project_cairn_dc_synthesisnotasource, delivery_format_and_sample_topic_project_cairn_dc_contradictionsflagged, delivery_format_and_sample_topic_project_cairn_dc_gracefulfailure, delivery_format_and_sample_topic_project_cairn_dc_evidencecomparison, readme_measuredprogress [INFERRED 0.85]

## Communities (15 total, 4 thin omitted)

### Community 0 - "Design Prototype Runtime"
Cohesion: 0.07
Nodes (53): boot(), cdnScriptFor(), collectProps(), compileAttr(), compileTemplate(), contentKey(), createComponentFactory(), createExternalModules() (+45 more)

### Community 1 - "Cairn Design Language"
Cohesion: 0.05
Nodes (65): Configurable Accent Prop, Answer Screen, Cairn Research Desk Prototype, Citation Hover Popover, Component (DCLogic prototype logic), Composer, Contradictions Flagged, Not Smoothed Over, Dark Palette as Separate Palette (+57 more)

### Community 2 - "App Shell and Chrome"
Cohesion: 0.09
Nodes (28): metadata, mono, sans, serif, AppShell(), Header(), useCrumb(), AnswerIcon() (+20 more)

### Community 3 - "Home, Composer and Focus Modes"
Cohesion: 0.12
Nodes (21): Page(), Composer(), DeepScreen(), HistoryScreen(), HomeScreen(), CURATED, TRENDING, findMode() (+13 more)

### Community 4 - "Answer Rendering and Search State"
Cohesion: 0.10
Nodes (23): CiteHandlers, Markdown(), withCitations(), SourceGroups(), SearchContext, SearchState, STAGES, Turn (+15 more)

### Community 5 - "Answer Actions and Backend API"
Cohesion: 0.12
Nodes (16): AnswerScreen(), splitLede(), CitationPopover(), CitePosition, FollowUpBar(), SettingsScreen(), BackendConfig, getConfig() (+8 more)

### Community 6 - "Backend Dependencies and Scripts"
Cohesion: 0.07
Nodes (26): author, dependencies, cors, express, ws, description, devDependencies, nodemon (+18 more)

### Community 7 - "UI Dependencies and Scripts"
Cohesion: 0.08
Nodes (25): dependencies, markdown-to-jsx, next, react-dom, react-textarea-autosize, devDependencies, eslint, eslint-config-next (+17 more)

### Community 8 - "UI TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 9 - "Backend TypeScript Config"
Cohesion: 0.12
Nodes (15): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, lib, module, moduleResolution, outDir, resolveJsonModule (+7 more)

### Community 10 - "WebSocket Protocol Stub"
Cohesion: 0.22
Nodes (8): app, FOCUS_MODES, InboundMessage, PORT, send(), server, streamStubAnswer(), wss

## Knowledge Gaps
- **110 isolated node(s):** `name`, `version`, `description`, `dev`, `build` (+105 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `UI Dependencies and Scripts` to `Design Prototype Runtime`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Why does `useSearch()` connect `Home, Composer and Focus Modes` to `App Shell and Chrome`, `Answer Rendering and Search State`, `Answer Actions and Backend API`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **What connects `name`, `version`, `description` to the rest of the system?**
  _114 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Design Prototype Runtime` be split into smaller, more focused modules?**
  _Cohesion score 0.06573426573426573 - nodes in this community are weakly interconnected._
- **Should `Cairn Design Language` be split into smaller, more focused modules?**
  _Cohesion score 0.05480769230769231 - nodes in this community are weakly interconnected._
- **Should `App Shell and Chrome` be split into smaller, more focused modules?**
  _Cohesion score 0.09388335704125178 - nodes in this community are weakly interconnected._
- **Should `Home, Composer and Focus Modes` be split into smaller, more focused modules?**
  _Cohesion score 0.12100840336134454 - nodes in this community are weakly interconnected._