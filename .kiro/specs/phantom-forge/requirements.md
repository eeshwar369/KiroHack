# Requirements Document

## Introduction

PhantomForge is a spooky hybrid application that resurrects retro web/BBS experiences and fuses them with modern AI agents to create interactive haunted micro-sites that author themselves. Users can spin up a haunted page, have an AI-ghost generate retro assets and copy, and a background agent continuously patches, styles, and maintains the site using spec-driven pipelines. The system combines vintage aesthetics (Geocities, BBS ANSI art, 90s neon) with modern deployment infrastructure to create delightful themed microsites for campaigns, portfolios, and creative projects.

## Glossary

- **PhantomForge**: The complete system for generating and managing haunted retro-themed microsites
- **Microsite**: A single-page or small multi-page website with a focused theme and retro aesthetic
- **Theme**: A predefined visual style (Geocities, BBS ANSI art, or 90s neon blog)
- **AI Ghostwriter**: The AI agent component that generates HTML, CSS, JavaScript, and content
- **Generator Service**: The backend service that orchestrates site creation and asset generation
- **Site Bundle**: A complete package of HTML, CSS, JavaScript, and assets for a microsite
- **ANSI Art**: Text-based art using ANSI escape codes, common in BBS systems
- **Haunt Mode**: The operational mode where steering documents control code generation aesthetics
- **Agent Hook**: An automated workflow triggered by file system or deployment events
- **MCP Connector**: Model Context Protocol integration for external tool access
- **Retro Asset**: Vintage-styled images, fonts, animations, or audio files

## Requirements

### Requirement 1

**User Story:** As a user, I want to summon a new haunted microsite with one click, so that I can quickly create themed content without manual coding.

#### Acceptance Criteria

1. WHEN a user selects a theme and provides a prompt THEN the Generator Service SHALL create a complete site bundle within 30 seconds
2. WHEN a user submits a generation request THEN the PhantomForge SHALL validate the theme selection against available options (Geocities, BBS, 90s neon)
3. WHEN the generation completes THEN the PhantomForge SHALL return a preview URL and downloadable site bundle
4. WHEN a user provides an empty prompt THEN the Generator Service SHALL reject the request and return a descriptive error message
5. WHERE a user specifies custom colors or fonts THEN the Generator Service SHALL incorporate those preferences into the generated site

### Requirement 2

**User Story:** As a content creator, I want the AI Ghostwriter to generate authentic retro HTML, CSS, and spooky copy, so that my microsite feels genuinely vintage.

#### Acceptance Criteria

1. WHEN the AI Ghostwriter generates HTML THEN the PhantomForge SHALL produce valid HTML5 markup with semantic elements
2. WHEN generating CSS for a Geocities theme THEN the AI Ghostwriter SHALL include animated GIFs, marquee effects, and table-based layouts
3. WHEN generating CSS for a BBS theme THEN the AI Ghostwriter SHALL use monospace fonts, ANSI color codes, and ASCII art borders
4. WHEN generating CSS for a 90s neon theme THEN the AI Ghostwriter SHALL include neon glow effects, gradient backgrounds, and retro typography
5. WHEN generating content copy THEN the AI Ghostwriter SHALL match the spooky tone specified in steering documents
6. WHEN the AI Ghostwriter creates JavaScript animations THEN the PhantomForge SHALL limit file size to 50KB per script

### Requirement 3

**User Story:** As a developer, I want agent hooks to automatically process assets when I update content, so that my workflow is streamlined and consistent.

#### Acceptance Criteria

1. WHEN a user saves an image file in the assets directory THEN the Agent Hook SHALL generate thumbnail versions at 150px, 300px, and 600px widths
2. WHEN a user pushes a commit with new assets THEN the Agent Hook SHALL convert eligible images to ANSI art representations
3. WHEN the thumbnail generation completes THEN the Agent Hook SHALL update the asset manifest file with new entries
4. WHEN an Agent Hook fails THEN the PhantomForge SHALL log the error and notify the user without blocking the commit
5. WHEN multiple assets are saved simultaneously THEN the Agent Hook SHALL process them in parallel with a maximum of 5 concurrent operations

### Requirement 4

**User Story:** As a project maintainer, I want spec-driven CI to enforce quality standards, so that all generated sites meet accessibility and SEO requirements.

#### Acceptance Criteria

1. WHEN a site is generated THEN the PhantomForge SHALL validate that every page contains exactly one h1 element
2. WHEN a site is generated THEN the PhantomForge SHALL verify that all pages include meta description tags with 50-160 characters
3. WHEN validating accessibility THEN the PhantomForge SHALL ensure color contrast ratios meet WCAG AA standards (4.5:1 for normal text)
4. WHEN validating accessibility THEN the PhantomForge SHALL confirm all interactive elements have aria-labels or aria-describedby attributes
5. WHEN validation fails THEN the PhantomForge SHALL generate a detailed report listing all violations with line numbers
6. WHEN all validations pass THEN the PhantomForge SHALL mark the site bundle as deployment-ready

### Requirement 5

**User Story:** As a designer, I want MCP connectors to integrate external tools for asset generation, so that I can leverage specialized services for fonts, images, and audio.

#### Acceptance Criteria

1. WHEN the Generator Service needs ANSI art THEN the MCP Connector SHALL call the ANSI converter service with image data and receive ASCII output
2. WHEN the Generator Service needs narration THEN the MCP Connector SHALL call the TTS service with text and receive audio file URLs
3. WHEN the Generator Service needs vintage fonts THEN the MCP Connector SHALL query the font generator service and receive web font files
4. WHEN an MCP Connector call fails THEN the PhantomForge SHALL retry up to 3 times with exponential backoff
5. WHEN an MCP Connector call exceeds 10 seconds THEN the PhantomForge SHALL timeout and use fallback assets
6. WHEN MCP Connector responses are received THEN the PhantomForge SHALL cache results for 24 hours to reduce external calls

### Requirement 6

**User Story:** As a brand manager, I want to deploy generated microsites to production hosting, so that I can share them with my audience immediately.

#### Acceptance Criteria

1. WHEN a user requests deployment THEN the PhantomForge SHALL upload the site bundle to the configured hosting provider (Vercel or Netlify)
2. WHEN deployment starts THEN the PhantomForge SHALL display real-time progress updates to the user
3. WHEN deployment completes successfully THEN the PhantomForge SHALL return the live URL and SSL certificate status
4. WHEN deployment fails THEN the PhantomForge SHALL rollback to the previous version and notify the user
5. WHERE a user has multiple hosting accounts configured THEN the PhantomForge SHALL allow selection of the target environment

### Requirement 7

**User Story:** As a user, I want to manage my generated microsites through a dashboard, so that I can view, edit, and delete my creations.

#### Acceptance Criteria

1. WHEN a user accesses the dashboard THEN the PhantomForge SHALL display all microsites created by that user with thumbnails and metadata
2. WHEN a user clicks on a microsite card THEN the PhantomForge SHALL navigate to the detail view showing full configuration and preview
3. WHEN a user deletes a microsite THEN the PhantomForge SHALL remove all associated files and database records within 5 seconds
4. WHEN a user edits a microsite prompt THEN the PhantomForge SHALL regenerate only the affected content sections
5. WHEN displaying the dashboard THEN the PhantomForge SHALL paginate results with 12 microsites per page
6. WHEN a user searches microsites THEN the PhantomForge SHALL filter by theme, creation date, or prompt keywords

### Requirement 8

**User Story:** As a system administrator, I want to persist microsite data in MySQL, so that user creations are durable and queryable.

#### Acceptance Criteria

1. WHEN a microsite is created THEN the PhantomForge SHALL store metadata in the MySQL database including user_id, theme, prompt, created_at, and status
2. WHEN storing site bundles THEN the PhantomForge SHALL save file paths and checksums in the database for integrity verification
3. WHEN querying microsites THEN the PhantomForge SHALL use indexed columns (user_id, created_at, theme) for performance
4. WHEN a database write fails THEN the PhantomForge SHALL retry the transaction up to 3 times before returning an error
5. WHEN the database connection is lost THEN the PhantomForge SHALL attempt reconnection every 5 seconds for up to 1 minute

### Requirement 9

**User Story:** As a developer, I want steering documents to enforce consistent code style and voice, so that all generated content matches the spooky aesthetic.

#### Acceptance Criteria

1. WHEN the AI Ghostwriter generates code THEN the PhantomForge SHALL apply rules from steering/voice.md for tone and language
2. WHEN the AI Ghostwriter generates code THEN the PhantomForge SHALL apply rules from steering/structure.md for file organization and naming
3. WHEN steering rules conflict with user preferences THEN the PhantomForge SHALL prioritize user preferences and log the override
4. WHEN steering documents are updated THEN the PhantomForge SHALL reload rules without requiring service restart
5. WHEN generating CSS THEN the PhantomForge SHALL enforce the utility-first approach specified in steering documents

### Requirement 10

**User Story:** As a user, I want to preview my microsite before deployment, so that I can verify the output meets my expectations.

#### Acceptance Criteria

1. WHEN a site generation completes THEN the PhantomForge SHALL provide an interactive preview in an iframe
2. WHEN viewing the preview THEN the PhantomForge SHALL allow toggling between desktop, tablet, and mobile viewport sizes
3. WHEN the user modifies the prompt THEN the PhantomForge SHALL update the preview in real-time without full regeneration
4. WHEN the preview loads THEN the PhantomForge SHALL inject analytics tracking to measure preview interactions
5. WHEN the user closes the preview THEN the PhantomForge SHALL save the preview state for later resumption

### Requirement 11

**User Story:** As a quality assurance engineer, I want automated tests to validate generated sites, so that regressions are caught before deployment.

#### Acceptance Criteria

1. WHEN a site is generated THEN the PhantomForge SHALL execute unit tests verifying HTML structure and required elements
2. WHEN a site is generated THEN the PhantomForge SHALL execute accessibility tests using axe-core or similar tooling
3. WHEN tests fail THEN the PhantomForge SHALL prevent deployment and display failing test details to the user
4. WHEN all tests pass THEN the PhantomForge SHALL mark the site as validated and enable the deployment button
5. WHEN the user requests test re-run THEN the PhantomForge SHALL execute tests without regenerating the site

### Requirement 12

**User Story:** As a content creator, I want to export my microsite as a standalone package, so that I can host it on my own infrastructure.

#### Acceptance Criteria

1. WHEN a user requests export THEN the PhantomForge SHALL generate a ZIP file containing all HTML, CSS, JavaScript, and assets
2. WHEN creating the export package THEN the PhantomForge SHALL include a README with setup instructions and dependencies
3. WHEN the export completes THEN the PhantomForge SHALL provide a download link valid for 7 days
4. WHEN the exported site is opened locally THEN the PhantomForge SHALL ensure all relative paths resolve correctly
5. WHERE the site uses external MCP-generated assets THEN the PhantomForge SHALL embed or download those assets into the export package
