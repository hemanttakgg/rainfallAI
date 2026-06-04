# Rainfall Project Map

This file is a working map of what each part of the app does and how the pieces connect. Use it when you want to trace a feature from the screen, through hooks and API routes, into database models or external providers.

## High-Level Flow

```text
Browser
  -> app/layout.tsx
  -> app/page.tsx or app/dashboard/page.tsx
  -> app/components/Sidebar.tsx
  -> app/components/RequirementInput.tsx
  -> app/components/hooks/useWorkflowState.ts
  -> app/api/chat/route.js
  -> AI provider
  -> streamed text
  -> app/components/MessageContent.tsx
  -> app/components/markdown/MarkdownRenderer.tsx
  -> app/components/markdown/ShikiCodeBlock.tsx
```

For documentation generation, the flow is:

```text
Dashboard Docs mode
  -> workspace/DocumentationWorkspace.tsx
  -> hooks/use-document-stream.ts
  -> app/api/docs/route.ts
  -> AI provider
  -> streamed Markdown
  -> editor/DocumentationEditor.tsx
```

For billing and access checks, the flow is:

```text
Client UI
  -> app/api/me/entitlements/route.ts
  -> app/components/lib/entitlementService.ts
  -> MongoDB models in app/models
```

## App Shell And Routes

- `app/layout.tsx`
  - Root App Router layout.
  - Loads global CSS, Poppins font, Clerk provider, Navbar, and Razorpay checkout script.
  - All pages render inside this layout.

- `app/globals.css`
  - Global Tailwind import and app-wide base styles.
  - Also contains ProseMirror editor styling used by the documentation editor.

- `app/page.tsx`
  - Public landing page.
  - Uses marketing sections, plan cards, and navigation into signup/membership flows.

- `app/dashboard/page.tsx`
  - Dashboard route.
  - Renders `app/components/Sidebar.tsx`, which owns the main workspace layout.

- `app/membership/page.tsx`
  - Membership/pricing page.
  - Connects to upgrade/payment entry points.

- `app/payment-success/page.tsx`
  - Payment success screen after checkout.

- `app/login/[[...sign-in]]/page.tsx`
  - Clerk sign-in route.

- `app/signup/[[...sign-up]]/page.tsx`
  - Clerk sign-up route.

- `proxy.ts`
  - Clerk middleware entry point.
  - Runs for app routes and API routes according to its matcher.

## Dashboard And Chat UI

- `app/components/Sidebar.tsx`
  - Main dashboard shell.
  - Owns the active workspace tab: chat, docs, templates, or settings.
  - Renders `RequirementInput` for chat and `DocumentationWorkspace` for docs mode.

- `app/components/RequirementInput.tsx`
  - Main chat interface.
  - Displays messages, input box, tool picker, empty state, and global chat styles.
  - Uses `useWorkflowState` for messages and streaming.
  - Uses `MessageContent` to render assistant responses.
  - Opens docs mode when the selected docs tool intent is confirmed.

- `app/components/MessageContent.tsx`
  - Renders one assistant message.
  - Cleans markdown, detects `FLOW_JSON`, and either renders a workflow graph or normal markdown.
  - Normal markdown is delegated to `MarkdownRenderer`.
  - Graph output is delegated to `FlowRenderer`.

- `app/components/markdown/MarkdownRenderer.tsx`
  - Central React Markdown renderer for chat responses.
  - Uses `react-markdown` and `remark-gfm`.
  - Handles safe links, responsive tables, blockquotes, inline code, and fenced code blocks.
  - Sends fenced code blocks to `ShikiCodeBlock`.

- `app/components/markdown/ShikiCodeBlock.tsx`
  - Fenced code block renderer.
  - Shows language badge, copy button, accessible labels, and keyboard focus states.
  - Renders plain code immediately, then swaps in Shiki-highlighted HTML when ready.

- `app/components/hooks/useWorkflowState.ts`
  - Client hook for chat state.
  - Stores messages, input, active tool, loading state, and abort controller.
  - Sends chat requests to `app/api/chat/route.js`.
  - Streams response chunks into the latest assistant message.

- `app/components/hooks/useWorkflowParser.ts`
  - Parses assistant content for embedded `FLOW_JSON`.
  - Returns graph data, prefix text, and whether a graph marker is present.

- `app/components/hooks/useWorkflowLayout.ts`
  - Layout helper for workflow graph rendering.
  - Works with graph nodes and edges before they reach React Flow.

## Workflow Graph UI

- `app/components/workflow/FlowRenderer.tsx`
  - Renders parsed graph data as an interactive flow.
  - Connects parsed nodes/edges to React Flow components.

- `app/components/workflow/WorkflowCanvas.tsx`
  - Canvas surface for workflow diagrams.

- `app/components/workflow/WorkflowSidebar.tsx`
  - Sidebar/details UI for workflow diagrams.

- `app/components/workflow/WorkflowToolbar.tsx`
  - Toolbar controls for workflow diagrams.

- `app/components/workflow/MentorMenu.tsx`
  - Tool picker menu opened from the chat input plus button.
  - Lets the user select map/visualize/docs-type tools.

- `app/components/workflow/nodes/WorkflowNode.tsx`
  - Custom React Flow node component.

- `app/components/workflow/edges/WorkflowEdge.tsx`
  - Custom React Flow edge component.

- `app/components/workflow/types/workflow.ts`
  - Shared workflow graph TypeScript types.

- `app/components/lib/flowParser.ts`
  - Extracts and parses `FLOW_JSON` from AI responses.
  - Used by `useWorkflowParser` and by chat scroll behavior.

- `app/components/lib/dagreLayout.ts`
  - Computes graph layout positions using Dagre.

- `app/components/lib/nodeFactory.ts`
  - Converts parsed graph data into React Flow node objects.

- `app/components/lib/nodeConfig.ts`
  - Shared node display configuration.

## Chat API And AI Providers

- `app/api/chat/route.js`
  - Main chat API route.
  - Requires Clerk auth.
  - Checks/consumes AI token quota through `entitlementService`.
  - Calls OpenAI directly when `OPENAI_API_KEY` exists, otherwise OpenRouter.
  - Streams provider output back to the browser as plain text.
  - Supports fallback model attempts for retryable provider errors.

- `app/api/intent/route.ts`
  - Classifies whether user input should be handled as documentation or normal chat.
  - Used before switching from chat to docs mode.

- `app/components/lib/documentIntent.ts`
  - Local intent classifier and confidence helper.
  - Used before calling the server-side intent classifier.

- `app/components/lib/tools.ts`
  - Defines available workspace/chat tools.
  - Contains tool prompts and helpers like visual/docs tool checks.

- `ai/streaming.ts`
  - Local utility for streaming markdown-like text token by token.

- `ai/documentation-generator.ts`
  - Local documentation template and fallback generation helpers.

## Markdown And Code Highlighting

- `lib/clean-markdown.ts`
  - Normalizes AI markdown before rendering.
  - Repairs loose markdown tables and cleans known spacing issues.
  - Used by chat rendering and documentation streaming.

- `lib/shiki-highlighter.ts`
  - Shiki setup for chat fenced code blocks.
  - Owns language aliases, supported language list, theme setup, singleton highlighter, and bounded highlight cache.
  - Used only by `ShikiCodeBlock`.

- `lib/markdown.ts`
  - Converts markdown to HTML and HTML back to markdown for the documentation editor.
  - This is separate from chat markdown rendering.

## Documentation Workspace

- `workspace/DocumentationWorkspace.tsx`
  - Main docs mode workspace.
  - Wires together document streaming, editor, toolbar, sidebars, and floating actions.

- `workspace/AIPanel.tsx`
  - AI input/upload panel for documentation generation.
  - Handles source text and file input UI.

- `workspace/WorkspaceSidebar.tsx`
  - Sidebar for docs workspace context/navigation.

- `workspace/WorkspaceToolbar.tsx`
  - Toolbar for docs workspace actions.

- `workspace/DocumentOutline.tsx`
  - Shows extracted headings/sections from the generated document.

- `workspace/FloatingActions.tsx`
  - Floating copy/export actions for generated markdown.

- `workspace/TemplatesPanel.tsx`
  - Templates view shown from the dashboard sidebar.

- `workspace/sample-inputs.ts`
  - Example source inputs/templates for docs mode.

- `types/documentation.ts`
  - Shared types for generated documentation state, sections, and generation status.

- `hooks/use-document-stream.ts`
  - Client hook for docs generation.
  - Calls `app/api/docs/route.ts`, reads streamed markdown, cleans it, and extracts sections.

- `app/api/docs/route.ts`
  - Server route for documentation generation.
  - Calls the configured AI provider and streams markdown.

## Documentation Editor

- `editor/DocumentationEditor.tsx`
  - TipTap editor surface for generated docs.
  - Converts markdown into editor HTML using `lib/markdown.ts`.

- `editor/use-doc-editor.ts`
  - Creates/configures the TipTap editor instance.

- `editor/editor-config.ts`
  - TipTap extensions and editor configuration.

- `editor/EditorToolbar.tsx`
  - Formatting toolbar for the editor.

- `editor/SlashCommandMenu.tsx`
  - Slash command menu for editor actions.

## Billing, Entitlements, And Database

- `app/components/lib/mongodb.ts`
  - MongoDB connection helper.
  - Used by server-side services and API routes.

- `app/components/lib/entitlementService.ts`
  - Central access and quota service.
  - Creates default plans, finds user plan, checks features, consumes tokens, and activates Pro after payment.
  - Uses `User`, `Plan`, `Subscription`, `Payment`, and `TokenUsage` models.

- `app/components/lib/userService.ts`
  - User-related service helper.

- `app/api/me/entitlements/route.ts`
  - Returns the current user's plan/features/token usage to the client.

- `hooks/use-entitlements.ts`
  - Client hook that fetches `/api/me/entitlements`.

- `app/api/create-order/route.ts`
  - Creates Razorpay orders or checkout objects.
  - Writes payment intent/history records.

- `app/api/verify-payment/route.ts`
  - Verifies Razorpay payment signatures.
  - Activates Pro subscription through `entitlementService`.

- `app/api/webhooks/clerk/route.ts`
  - Receives Clerk user webhooks.
  - Creates/updates user records in MongoDB.

- `app/models/User.ts`
  - Clerk identity record.
  - Stores user profile/status and billing customer references.

- `app/models/Plan.ts`
  - Product plan and entitlement definitions.
  - Stores feature limits such as token quota and upload/export access.

- `app/models/Subscription.ts`
  - User billing contract.
  - Stores active plan, period dates, provider status, and subscription change history.

- `app/models/Payment.ts`
  - Payment/order history.
  - Stores Razorpay payment IDs, statuses, invoices, and gateway responses.

- `app/models/TokenUsage.ts`
  - Current AI token usage window.
  - Used to enforce quota before AI generation.

## Shared UI And Utilities

- `app/components/Navbar.tsx`
  - Top navigation used by the root layout.

- `app/components/Hero.tsx`
  - Landing page hero component.

- `app/components/Footer.tsx`
  - Landing page footer component.

- `app/components/UpgradeButton.tsx`
  - Reusable upgrade call-to-action.

- `components/ui/button.tsx`
  - Shared button primitive.

- `components/ui/textarea.tsx`
  - Shared textarea primitive.

- `hooks/use-copy.ts`
  - Reusable copy-to-clipboard hook.

- `lib/utils.ts`
  - Shared utility helpers such as class merging.

## Config And Project Files

- `package.json`
  - Dependencies, scripts, and package metadata.

- `package-lock.json`
  - Locked dependency tree.

- `next.config.ts`
  - Next.js configuration.
  - Currently configures allowed remote image host patterns.

- `tsconfig.json`
  - TypeScript configuration and `@/*` path alias.

- `eslint.config.mjs`
  - ESLint configuration.

- `postcss.config.mjs`
  - PostCSS/Tailwind processing configuration.

- `AGENTS.md`
  - Local coding-agent instructions.
  - Important note: read local Next.js docs before editing Next.js-specific code.

- `CLAUDE.md`
  - Companion agent instruction file.

- `PROJECT_STRUCTURE.md`
  - Short structure overview.

- `PROJECT_MAP.md`
  - This detailed file-by-file map.

- `README.md`
  - Project readme.

## Public Assets

- `public/file.svg`
- `public/globe.svg`
- `public/next.svg`
- `public/vercel.svg`
- `public/window.svg`
  - Static SVG assets available from the public root.

## Common Debug Paths

### Chat message does not send

Check:

1. `app/components/RequirementInput.tsx`
2. `app/components/hooks/useWorkflowState.ts`
3. `app/api/chat/route.js`
4. `app/components/lib/entitlementService.ts`
5. AI provider environment variables

### AI response streams but markdown looks wrong

Check:

1. `lib/clean-markdown.ts`
2. `app/components/MessageContent.tsx`
3. `app/components/markdown/MarkdownRenderer.tsx`
4. `app/components/markdown/ShikiCodeBlock.tsx`
5. Chat styles inside `app/components/RequirementInput.tsx`

### Graph does not render

Check:

1. `app/api/chat/route.js` visual mode prompt
2. `app/components/lib/flowParser.ts`
3. `app/components/hooks/useWorkflowParser.ts`
4. `app/components/workflow/FlowRenderer.tsx`
5. `app/components/lib/dagreLayout.ts`

### Docs mode does not generate

Check:

1. `workspace/DocumentationWorkspace.tsx`
2. `hooks/use-document-stream.ts`
3. `app/api/docs/route.ts`
4. `lib/clean-markdown.ts`
5. `editor/DocumentationEditor.tsx`

### Payment or plan is wrong

Check:

1. `app/api/create-order/route.ts`
2. `app/api/verify-payment/route.ts`
3. `app/components/lib/entitlementService.ts`
4. `app/models/Plan.ts`
5. `app/models/Subscription.ts`
6. `app/models/Payment.ts`
7. `app/models/TokenUsage.ts`

### User/auth is wrong

Check:

1. `proxy.ts`
2. `app/layout.tsx`
3. Clerk route pages under `app/login` and `app/signup`
4. `app/api/webhooks/clerk/route.ts`
5. `app/models/User.ts`

