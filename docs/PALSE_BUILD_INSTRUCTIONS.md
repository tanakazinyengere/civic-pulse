Palse Build Instructions .md


PALSE — BUILD INSTRUCTIONS & AGENT EXECUTION GUIDE
Document: PALSE_BUILD_INSTRUCTIONS.md Product: Palse Companion document: PALSE_EXPANSION.md Purpose: Direct the coding agent through the implementation of Palse’s platform expansion.
 
⸻ 
1. YOUR MISSION
You are working on an existing application called Palse.
Your task is to extend the existing application according to the product requirements defined in PALSE_EXPANSION.md.
You must not approach this as a new application development project.
The existing citizen-facing application has already been built. Your responsibility is to understand it, preserve it and progressively introduce the new organizational, institutional, intelligence and operational capabilities.
The desired outcome is a unified civic intelligence platform where citizens, organizations, government institutions and Palse administrators interact through appropriately authorized workspaces.
Read PALSE_EXPANSION.md completely before beginning implementation.
2. FIRST: UNDERSTAND THE EXISTING APPLICATION
Do not immediately start creating screens or modifying database structures.
Conduct an initial codebase inspection.
Identify:
	•	Application framework.
	•	Existing project structure.
	•	Routing architecture.
	•	Authentication implementation.
	•	User account model.
	•	Database provider and schema.
	•	Existing migrations.
	•	Database relationships.
	•	Existing access-control mechanisms.
	•	Existing reporting functionality.
	•	Report categories.
	•	Existing report statuses.
	•	Image and file storage.
	•	Geolocation implementation.
	•	Map provider and mapping components.
	•	Community feed.
	•	Comments and voting.
	•	Notifications.
	•	Existing design system.
	•	Existing reusable components.
	•	Existing backend services and API endpoints.
Understand how the application currently operates.
Inspection deliverable
Create a concise internal implementation assessment identifying:
	1.	Existing functionality that can be reused.
	2.	Existing functionality requiring extension.
	3.	New functionality requiring implementation.
	4.	Existing architectural constraints.
	5.	Potential compatibility or security risks.
Do not create another permanent documentation file unless genuinely necessary.
Use the findings to guide implementation.
3. PRESERVE THE EXISTING APPLICATION
This requirement takes priority throughout development.
The existing citizen experience must continue working.
Do not:
	•	Replace the authentication system.
	•	Rebuild the citizen dashboard.
	•	Rewrite the reporting system unnecessarily.
	•	Replace working map components without justification.
	•	Duplicate existing backend services.
	•	Introduce a separate application for organizations.
	•	Introduce a separate application for officers.
	•	Create a parallel database containing duplicate report information.
	•	Replace real functionality with static mock data.
	•	Remove existing capabilities to simplify development.
When modifying an existing feature, preserve its current behavior unless a specific expansion requirement necessitates a change.
Before making significant changes, understand what depends on the existing functionality.
4. IMPLEMENTATION STRATEGY
Work incrementally.
Do not attempt to build every feature in one enormous implementation pass.
Follow the sequence below.
Stage 1 — Workspace and access foundation
Implement:
	•	Workspace switching.
	•	Organization membership.
	•	Organization registration.
	•	Organization roles and permissions.
	•	Organization verification workflow.
	•	Officer applications.
	•	Institutional membership.
	•	Officer authorization.
	•	Backend permission enforcement.
The goal is to establish the correct identity and access architecture before building dashboards.
Completion conditions
	•	Existing citizens continue using the application normally.
	•	Approved organization members can access their organization workspace.
	•	Authorized officers can access their officer workspace.
	•	One account can have multiple authorized memberships.
	•	Unauthorized users cannot access restricted resources.
	•	Workspace switching does not create duplicate accounts.
Stage 2 — Organization experience
Implement:
	•	Organization public pages.
	•	Organization profile management.
	•	Organization feeds and updates.
	•	Followers.
	•	Organization membership management.
	•	Verification badges.
	•	Organization dashboard.
	•	Basic organization analytics.
The organization experience should be functional, not just a collection of placeholder screens.
Completion conditions
An organization owner can create and manage a page, invite members, publish updates and view authorized reporting information.
Citizens can discover and follow organizations.
Stage 3 — Campaigns and events
Implement:
	•	Campaign creation.
	•	Initiative management.
	•	Event creation.
	•	Public discovery.
	•	Event registration.
	•	Volunteer registration.
	•	Campaign updates.
	•	Participant management.
	•	Attendance tracking.
Connect these features to the existing community feed and notification system where appropriate.
Completion conditions
An organization can publish an initiative or event, and citizens can discover, register and participate.
Stage 4 — Officer and institutional operations
Implement:
	•	Officer dashboard.
	•	Incoming reports.
	•	Department management.
	•	Report assignment.
	•	Operational status updates.
	•	Officer notes.
	•	Field evidence.
	•	Supervisor review.
	•	Institutional reporting.
	•	Resolution history.
Do not duplicate the reporting system.
Officers must work with the same underlying reports created by citizens.
Completion conditions
An authorized officer can receive an existing report, review it, assign it, record work and submit evidence of completion.
The citizen can see appropriate public progress updates.
Stage 5 — Intelligence and geospatial analytics
Implement:
	•	Organization intelligence centre.
	•	Geographic filters.
	•	Heatmaps.
	•	Issue clustering.
	•	Hotspot analysis.
	•	Reporting trends.
	•	Geographic boundaries.
	•	Saved intelligence views.
	•	Intervention monitoring.
	•	Basic analytics exports.
Prioritize meaningful map interactions over decorative charts.
Completion conditions
An organization can select an area, filter actual reports, identify hotspots and use the resulting information to plan an intervention.
Stage 6 — Advanced operational capabilities
Implement:
	•	Route planning.
	•	Multiple field teams.
	•	Team assignments.
	•	Field progress.
	•	Intervention tracking.
	•	Before-and-after evidence.
	•	Advanced reporting.
	•	Impact measurement.
Completion conditions
An organization can plan a campaign around actual reported locations, assign teams and record what happened.
Stage 7 — Intelligent systems
Implement progressively:
	•	AI-assisted report classification.
	•	Duplicate detection.
	•	Anomaly detection.
	•	Hotspot intelligence.
	•	Priority recommendations.
	•	Relevant campaign recommendations.
	•	Intervention analysis.
These capabilities should be introduced only when sufficient reliable data exists.
Do not manufacture predictive insights from inadequate datasets.
5. DATABASE AND BACKEND IMPLEMENTATION
The existing backend is the source of truth.
Inspect its existing structure before introducing new entities.
Database rules
	1.	Reuse existing user records.
	2.	Reuse existing report records.
	3.	Reuse existing location information.
	4.	Reuse existing categories where possible.
	5.	Extend existing relationships rather than creating duplicates.
	6.	Maintain referential integrity.
	7.	Preserve historical report information.
	8.	Introduce migrations for schema changes.
	9.	Make migrations safe and repeatable where possible.
	10.	Avoid destructive migrations.
Potential new domain concepts include:
	•	Organizations.
	•	Organization memberships.
	•	Organization verification applications.
	•	Institutional memberships.
	•	Officer assignments.
	•	Departments.
	•	Campaigns.
	•	Events.
	•	Event registrations.
	•	Volunteer participation.
	•	Campaign routes.
	•	Field teams.
	•	Interventions.
	•	Evidence records.
	•	Saved intelligence views.
	•	Audit records.
These are conceptual entities, not instructions to create every table independently.
Determine whether equivalent structures already exist.
Backend integration
All new functionality must use real backend services.
Implement:
	•	Proper data retrieval.
	•	Data creation and updates.
	•	Validation.
	•	Error handling.
	•	Authorization.
	•	Pagination where necessary.
	•	Appropriate database indexes.
	•	Efficient geographic queries.
	•	Background processing for expensive analytics.
Avoid placing complex business logic exclusively inside frontend components.
Security
Enforce authorization at the backend.
An organization member must only access resources permitted by their membership.
An officer must only access reports within their authorized institutional and geographic scope.
Organization documents and private information must not become publicly accessible through predictable file URLs.
All privileged operations must be validated server-side.
6. WORKSPACE EXPERIENCE AND NAVIGATION
Keep one coherent application.
Do not create three separate products.
Community
Retain the existing citizen experience.
Organization
Provide navigation appropriate to organizational work:
	•	Overview.
	•	Intelligence.
	•	Map.
	•	Reports.
	•	Campaigns.
	•	Events.
	•	Volunteers.
	•	Organization feed.
	•	Members.
	•	Settings.
Only show modules the organization is authorized to use.
Officer
Provide operational navigation:
	•	Overview.
	•	Incoming reports.
	•	Assigned work.
	•	Geographic operations.
	•	Departments.
	•	Field teams.
	•	Performance.
	•	Settings.
Administration
Provide:
	•	Users.
	•	Organizations.
	•	Verification.
	•	Officer applications.
	•	Institutions.
	•	Moderation.
	•	Platform intelligence.
	•	Audit history.
	•	Configuration.
Avoid excessive navigation complexity.
The interface should adapt to the current workspace and role.
7. MAP AND GEOLOCATION IMPLEMENTATION
Palse is fundamentally map-oriented.
Treat the existing map implementation as an important application asset.
Before introducing another mapping provider or library, inspect what is already being used.
Reuse existing mapping functionality where possible.
Required capabilities
	•	Existing report markers.
	•	Marker clustering.
	•	Heatmap visualization.
	•	Geographic filtering.
	•	Category layers.
	•	Status layers.
	•	Date filtering.
	•	Geographic boundaries.
	•	Custom area selection.
	•	Route drawing.
	•	Multiple destinations.
	•	Saved map configurations.
Performance
Do not load every report into the browser simultaneously.
Use appropriate:
	•	Geographic bounding queries.
	•	Pagination.
	•	Clustering.
	•	Viewport-based loading.
	•	Caching.
	•	Server-side aggregation.
Heatmaps must use actual report locations and appropriately filtered data.
If the user changes filters, the map and its associated metrics must update consistently.
Do not use fabricated sample locations in production.
8. DATA INTELLIGENCE IMPLEMENTATION
The intelligence system must be grounded in actual Palse activity.
Build reusable analytical services rather than calculating everything independently in individual dashboard components.
Derived indicators
Where supported by the existing data, calculate:
	•	Reports per geographic area.
	•	Reports per category.
	•	Report recurrence.
	•	Time to institutional response.
	•	Time to operational resolution.
	•	Verification coverage.
	•	Issue concentration.
	•	Intervention frequency.
	•	Campaign participation.
	•	Volunteer participation.
	•	Follow-up activity.
Analytical reliability
Every insight should have an appropriate reporting period and underlying data source.
When data is insufficient, communicate that clearly.
Do not display false precision.
Do not treat low reporting volume as proof that an area has no problems.
Where relevant, indicate the difference between:
	•	Raw report counts.
	•	Verified reports.
	•	Estimated issue concentration.
	•	Confirmed intervention outcomes.
AI integration
Keep AI services modular.
The application should remain usable when an AI provider is unavailable.
Use asynchronous processing for operations that do not need to block normal reporting.
AI-generated classifications and recommendations must remain reviewable.
Never allow an AI-generated report classification to automatically establish that an allegation is true.
9. FEEDS, DISCOVERY AND RECOMMENDATIONS
Extend the existing community feed rather than introducing an unrelated second social platform.
The feed should support different content sources:
	•	Citizen reports.
	•	Organization announcements.
	•	Campaigns.
	•	Events.
	•	Initiative updates.
	•	Intervention progress.
	•	Relevant community information.
Content should have appropriate labels identifying its source and verification status.
Discovery
Allow users to discover:
	•	Organizations.
	•	Campaigns.
	•	Events.
	•	Community initiatives.
	•	Nearby relevant reports.
	•	Relevant geographic activity.
Recommendation logic
Progressively introduce relevance ranking based on:
	•	Geographic proximity.
	•	Followed organizations.
	•	Followed categories.
	•	Event interests.
	•	Previous meaningful participation.
	•	Campaign relevance.
	•	User-selected preferences.
Do not optimize exclusively for endless scrolling or raw screen time.
Prioritize useful civic participation and meaningful outcomes.
10. NOTIFICATIONS
Extend existing notification infrastructure.
Do not create multiple competing notification systems.
Support notifications across:
	•	Report activity.
	•	Organization activity.
	•	Campaigns.
	•	Events.
	•	Volunteer assignments.
	•	Officer tasks.
	•	Verification applications.
	•	Moderation.
Notifications should link directly to the relevant resource.
Respect user preferences.
Implement deduplication and sensible frequency controls.
Where push notifications are already configured, reuse the existing implementation.
11. VISUAL QUALITY REQUIREMENTS
The new workspaces must match the quality of a polished modern product.
Do not build generic administrative templates.
Design principles
	•	Premium visual presentation.
	•	Clear hierarchy.
	•	Consistent spacing.
	•	Strong typography.
	•	Responsive design.
	•	Mobile-friendly controls.
	•	High-quality maps.
	•	Useful data visualizations.
	•	Clear status indicators.
	•	Subtle motion.
	•	Accessible interactions.
	•	Thoughtful empty states.
	•	Skeleton loading states.
Use the existing design system before creating new components.
Build reusable components for repeated patterns.
Functional UI requirements
Every interactive element must work.
Do not leave:
	•	Dead buttons.
	•	Fake filters.
	•	Placeholder navigation.
	•	Nonfunctional export actions.
	•	Fake charts.
	•	Unconnected registration forms.
	•	Decorative controls pretending to be operational features.
If a capability has not yet been implemented, clearly identify it as unavailable rather than presenting it as completed.
12. TESTING AND VALIDATION
Testing is mandatory.
Do not consider a feature complete because it renders successfully.
Authentication and permissions
Test:
	•	Ordinary citizen access.
	•	Organization owner access.
	•	Organization member access.
	•	Organization administrator access.
	•	Officer access.
	•	Supervisor access.
	•	Platform administrator access.
	•	Multiple memberships.
	•	Workspace switching.
	•	Unauthorized access attempts.
Reporting
Confirm:
	•	Existing reporting still works.
	•	Existing reports remain accessible.
	•	Report statuses remain consistent.
	•	Officer updates are recorded.
	•	Public updates are displayed correctly.
	•	Resolution history is preserved.
Organizations
Confirm:
	•	Registration works.
	•	Verification works.
	•	Membership invitations work.
	•	Permissions work.
	•	Public pages work.
	•	Posts publish correctly.
Campaigns and events
Confirm:
	•	Campaign creation works.
	•	Events publish.
	•	Registrations work.
	•	Attendance can be recorded.
	•	Volunteer management works.
	•	Notifications are delivered.
Intelligence
Confirm:
	•	Metrics use actual backend data.
	•	Geographic filters work.
	•	Heatmaps update correctly.
	•	Charts reflect the selected period.
	•	Saved views can be retrieved.
	•	Exports respect permissions.
Security
Test attempts to access:
	•	Other organizations’ private information.
	•	Restricted officer records.
	•	Internal administrative notes.
	•	Private documents.
	•	Unauthorized geographic datasets.
Fix identified vulnerabilities before considering the relevant feature complete.
13. DEVELOPMENT EXECUTION RULES
Work in small, understandable implementation units.
After each major feature:
	1.	Inspect the implementation.
	2.	Run relevant tests.
	3.	Check existing application functionality.
	4.	Check responsive behavior.
	5.	Check permissions.
	6.	Check backend integration.
	7.	Fix discovered problems.
	8.	Proceed to the next feature.
Do not make unrelated changes simply because you encountered an opportunity to refactor.
Avoid unnecessary dependencies and architectural abstractions.
Prefer existing open-source tools and libraries already present in the project.
If a new dependency is genuinely necessary, explain why it is needed and avoid adding multiple libraries that solve the same problem.
Maintain readable, maintainable code.
14. PROGRESS MANAGEMENT
Maintain a clear implementation checklist within your working process.
Track:
	•	Completed.
	•	In progress.
	•	Blocked.
	•	Not started.
	•	Needs review.
Do not mark functionality as complete until it has been connected to the backend and tested.
At the end of each implementation stage, provide a concise summary containing:
	1.	What was implemented.
	2.	Which existing components were reused.
	3.	Which existing components were modified.
	4.	Any database changes.
	5.	Any security or permission changes.
	6.	Tests performed.
	7.	Outstanding issues.
	8.	The next implementation stage.
If a stage encounters an architectural blocker, investigate the existing implementation before introducing a workaround.
Do not silently skip requirements.
15. FINAL EXECUTION DIRECTIVE
Your objective is to transform the existing Palse application into a unified civic intelligence and collective action platform.
The existing citizen experience is the foundation.
Organizations introduce structured community intervention, research, campaigns and intelligence.
Institutions introduce formal issue-response workflows.
Geospatial and algorithmic intelligence connect all these activities.
The platform must remain useful even when government institutions are not participating.
Do not rebuild what already works.
Do not invent functionality to make the application appear more complete.
Do not compromise security for convenience.
Do not sacrifice usability for excessive feature density.
Implement in phases, verify functionality and preserve architectural consistency.
Build Palse as one connected ecosystem where community reports can become verified intelligence, intelligence can become organized action, and action can produce measurable outcomes.
