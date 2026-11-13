Palse Expansion .md

PALSE — PLATFORM EXPANSION & IMPLEMENTATION SPECIFICATION
Document: PALSE_EXPANSION.md Product: Palse Purpose: Expand the existing Palse application into a multi-workspace civic intelligence, advocacy and collective action platform.
 
⸻ 
1. CORE OBJECTIVE
Palse is an existing community reporting application that allows citizens to report problems occurring within their communities using photographs, descriptions, categories and geographic locations.
The existing citizen-facing application has already been developed.
This project is an expansion of that existing application, introducing additional capabilities for:
	1.	Organizations and institutional partners.
	2.	Government departments and authorized officers.
	3.	Community campaigns and initiatives.
	4.	Events and volunteer coordination.
	5.	Geospatial intelligence and analytics.
	6.	Advanced reporting and issue management.
	7.	AI-assisted intelligence and algorithmic systems.
CRITICAL: This is an expansion, not a rebuild.
The existing citizen application, its working features, authentication, reporting functionality, maps, database structures and visual identity must be preserved.
The coding agent must first inspect the existing application and understand its implementation before making changes.
Do not assume that existing functionality is missing simply because it is not described in this document.
2. PRODUCT VISION
Palse is a civic intelligence, community advocacy and collective action platform.
Its purpose is to connect community observations with organizations, institutions, research, interventions and measurable outcomes.
The platform must not depend on government participation to remain useful.
Citizens must be able to report issues, discuss them, share evidence and participate in community action regardless of whether their local government has partnered with Palse.
Organizations must be able to use aggregated community intelligence to identify problems, plan interventions, coordinate campaigns and measure impact.
Government institutions should have the ability to join the platform, receive reports, coordinate departments, communicate with citizens and record resolutions.
Palse should progressively become a platform where:
	•	Communities identify problems.
	•	Citizens contribute evidence.
	•	Organizations discover community needs.
	•	Researchers understand geographic and temporal patterns.
	•	Institutions coordinate responses.
	•	Communities participate in interventions.
	•	Outcomes are measured and documented.
3. NON-NEGOTIABLE IMPLEMENTATION RULES
Before implementing anything:
	1.	Inspect the existing repository.
	2.	Identify the existing application framework and architecture.
	3.	Inspect authentication and user account management.
	4.	Inspect existing database tables, relationships and migrations.
	5.	Inspect reporting categories and report lifecycle.
	6.	Inspect existing map and geolocation implementation.
	7.	Inspect existing feeds, comments, voting and notifications.
	8.	Inspect the existing design system and component library.
	9.	Identify reusable components and services.
	10.	Identify existing security policies and access controls.
Produce an internal implementation assessment before modifying the application.
Preservation requirements
	•	Do not rebuild the citizen application.
	•	Do not replace working authentication.
	•	Do not introduce a second authentication system.
	•	Do not duplicate existing reporting functionality.
	•	Do not create duplicate tables where existing structures can be extended.
	•	Do not remove working features.
	•	Do not replace real backend functionality with mock data.
	•	Do not introduce unnecessary dependencies.
	•	Do not create disconnected dashboards that use different data sources.
	•	Do not hardcode organizational or officer permissions into frontend components.
	•	Do not expose sensitive citizen information to organizations or other users.
	•	Do not perform destructive database migrations without a clear requirement and migration strategy.
Extend the existing implementation using its current architectural conventions.
If a proposed feature requires changes to existing database structures, inspect the current schema and implement the smallest safe extension.
All new functionality must be connected to the actual backend.
4. PLATFORM ARCHITECTURE
Palse must operate as one application with multiple workspaces.
A single user account may have multiple authorized roles.
The platform should support the following workspaces:
4.1 Community workspace
For ordinary citizens.
Users can:
	•	Report community issues.
	•	Upload photographs and evidence.
	•	View reports on the map.
	•	Support reports.
	•	Confirm reported observations.
	•	Comment and participate in discussions.
	•	Follow issues and locations.
	•	Report misleading information.
	•	Discover organizations.
	•	Follow organizations.
	•	Discover campaigns and events.
	•	Register for initiatives.
	•	Participate in community activities.
	•	Receive relevant notifications.
Preserve the existing citizen experience wherever possible.
4.2 Organization workspace
For approved organizations and their authorized members.
Organizations can:
	•	Manage their public organization page.
	•	Publish updates.
	•	Create campaigns and initiatives.
	•	Host events.
	•	Coordinate volunteers.
	•	Access authorized intelligence dashboards.
	•	Explore geographic hotspots.
	•	Analyse issue trends.
	•	Create intervention plans.
	•	Plan routes.
	•	Monitor intervention outcomes.
	•	Generate reports.
	•	Manage organizational members.
	•	Manage permissions.
4.3 Officer workspace
For authorized government and institutional representatives.
Officers can:
	•	Receive relevant reports.
	•	Review and investigate reports.
	•	Verify reported issues.
	•	Assign reports to departments.
	•	Manage operational statuses.
	•	Communicate with citizens.
	•	Record work undertaken.
	•	Upload evidence of completed work.
	•	Coordinate field teams.
	•	Monitor department performance.
	•	View authorized geographic intelligence.
4.4 Platform administration
For Palse’s internal administrators.
Administrators manage:
	•	Users.
	•	Organization applications.
	•	Organization verification.
	•	Institutional partnerships.
	•	Officer authorization.
	•	Report moderation.
	•	Report verification disputes.
	•	Categories.
	•	Platform-wide configuration.
	•	Subscription entitlements.
	•	Platform analytics.
	•	Audit records.
	•	Abuse and fraud investigations.
Platform administration must remain distinct from organization and government administration.
5. IDENTITY, MEMBERSHIP AND ACCESS CONTROL
Implement role-based and resource-based authorization.
A user must not automatically receive elevated permissions because they created an organization page.
Account structure
A person has one personal account.
That account may be associated with:
	•	Personal community participation.
	•	One or more organizations.
	•	One or more institutional memberships.
	•	Specific officer assignments.
An organization must have its own identity and workspace, separate from the personal identity of its founder.
Suggested role hierarchy
Personal account
	•	Citizen.
Organization
	•	Owner.
	•	Organization administrator.
	•	Manager.
	•	Analyst.
	•	Campaign coordinator.
	•	Event coordinator.
	•	Contributor.
Institution
	•	Institutional administrator.
	•	Department supervisor.
	•	Officer.
	•	Field officer.
	•	Read-only institutional analyst.
Palse administration
	•	Platform administrator.
	•	Verification reviewer.
	•	Moderation administrator.
	•	Support administrator.
Permissions must be granular.
For example, an analyst may access authorized reports and analytics without being able to publish official organizational announcements.
An event coordinator may manage events without being able to change organizational verification details.
A department officer must not automatically have access to every department’s reports.
Workspace switching
Introduce an intuitive workspace switcher.
If a user has only a personal account, the existing community interface remains the default.
If a user has additional approved memberships, they can switch between their available workspaces.
The interface should clearly communicate which workspace is currently active.
Never allow an unapproved application to unlock restricted workspace capabilities.
6. ORGANIZATION REGISTRATION AND PUBLIC PAGES
Introduce an organization registration system.
Users must first have a normal Palse account.
They can then create an organization page.
Organization registration fields
Support:
	•	Organization name.
	•	Organization username/handle.
	•	Logo.
	•	Cover image.
	•	Organization description.
	•	Organization category.
	•	Country.
	•	Province or region.
	•	City.
	•	Operational locations.
	•	Website.
	•	Public email.
	•	Public contact information.
	•	Areas of operation.
	•	Primary representative.
	•	Organization mission.
	•	Organization type.
	•	Supporting documentation.
Organization categories
Provide configurable categories, initially including:
	•	Environmental organizations.
	•	Conservation organizations.
	•	Community development.
	•	Humanitarian organizations.
	•	Public-interest organizations.
	•	Advocacy organizations.
	•	Health organizations.
	•	Educational organizations.
	•	Research institutions.
	•	Community associations.
	•	Private-sector social impact organizations.
	•	Other.
Categories must be manageable by Palse administrators rather than permanently hardcoded.
Organization page
Each organization should have a public-facing page.
Include:
	1.	Organization identity and description.
	2.	Verification badge.
	3.	Organization category.
	4.	Location and operational coverage.
	5.	Followers.
	6.	Published posts.
	7.	Campaigns.
	8.	Events.
	9.	Completed initiatives.
	10.	Public impact information.
	11.	Contact and website links.
	12.	Follow and share actions.
The organization page should behave like a functional community presence, not a static directory listing.
Organization membership
Organization owners must be able to invite members.
Support:
	•	Email invitations.
	•	Membership requests.
	•	Invitation acceptance.
	•	Member removal.
	•	Role assignment.
	•	Permission management.
	•	Membership history.
An individual can belong to multiple organizations without creating multiple personal accounts.
7. ORGANIZATION VERIFICATION AND PARTNERSHIP
Implement a formal verification workflow.
Creating an organization page does not automatically make it a verified Palse partner.
Verification process
	1.	Organization creates its page.
	2.	Organization completes its profile.
	3.	Organization submits a verification application.
	4.	Supporting documentation is uploaded.
	5.	Palse reviewers examine the application.
	6.	Additional evidence may be requested.
	7.	Application is approved, rejected or placed on hold.
	8.	The organization receives its corresponding verification status.
Verification categories
Use the following visual distinction:
Grey — Registered profile
An organization has established its profile but has not completed full partner verification.
Green — Verified organization
The organization has passed Palse’s identity and organizational verification process.
Orange — Institutional partner
The organization is an authorized government institution, public authority or recognized institutional partner.
Do not use verification colours as arbitrary subscription or popularity indicators.
Important distinction
Keep these independent:
	•	Verification status.
	•	Partnership status.
	•	Subscription status.
	•	Organizational reputation.
A verified organization does not automatically become a paying customer.
An organization without a formal legal registration must have an alternative community-group review pathway. Palse must clearly distinguish the evidence and recognition level involved.
Administrative review interface
Administrators need:
	•	Application queue.
	•	Applicant information.
	•	Supporting documents.
	•	Verification history.
	•	Reviewer notes.
	•	Requests for additional evidence.
	•	Approve/reject/hold actions.
	•	Reason for rejection.
	•	Appeal or resubmission workflow.
Maintain a complete audit history.
8. ORGANIZATION INTELLIGENCE CENTRE
This is one of the most important new features.
The organization workspace must contain an intelligence centre that transforms community reporting data into useful operational information.
Do not build a dashboard consisting only of likes, followers and post views.
Organizations need meaningful information that helps them understand their operating environments and make decisions.
8.1 Intelligence overview
Provide an overview containing:
	•	Total relevant reports.
	•	New reports during the selected period.
	•	Verified reports.
	•	Unresolved reports.
	•	Recurring issues.
	•	Geographic hotspots.
	•	Issue category distribution.
	•	Community participation.
	•	Active initiatives.
	•	Intervention outcomes.
Every metric must be calculated from actual authorized backend data.
8.2 Geographic intelligence
The map must be central to the organization intelligence experience.
Provide:
	•	Issue heatmaps.
	•	Clustered report markers.
	•	Individual report markers.
	•	Category filtering.
	•	Severity filtering.
	•	Status filtering.
	•	Date-range filtering.
	•	Geographic boundary filtering.
	•	Custom area selection.
	•	Map layer selection.
Allow organizations to inspect individual reports when their permissions permit.
8.3 Hotspot intelligence
Identify locations where reported issues are concentrated.
Examples:
	•	Illegal dumping hotspots.
	•	Sewage accumulation hotspots.
	•	Pothole concentration.
	•	Drainage problems.
	•	Pollution reports.
	•	Public-space deterioration.
Provide hotspot information such as:
	•	Geographic location.
	•	Dominant issue category.
	•	Number of related reports.
	•	Reporting period.
	•	Recurrence.
	•	Severity distribution.
	•	Verification coverage.
	•	Recent activity.
Distinguish a geographic concentration of reports from a confirmed real-world hazard.
8.4 Issue trends
Support comparisons across time.
Examples:
	•	Reports this month versus last month.
	•	Waste reports over six months.
	•	Sewage complaints by neighborhood.
	•	Recurring pothole locations.
	•	Areas with increasing report frequency.
	•	Areas with decreasing report frequency.
Charts must support meaningful filters and drill-down into their underlying information.
8.5 Environmental intelligence
Support specialized environmental insights.
Initially include:
	•	Illegal dumping.
	•	Waste accumulation.
	•	Sewage and sanitation.
	•	Drainage and blocked waterways.
	•	Water-related reports.
	•	Air pollution reports.
	•	Burning and smoke reports.
	•	River and waterway pollution allegations.
	•	Public-space degradation.
	•	Environmental hazards.
Keep categories configurable.
Where appropriate, allow organizations to overlay additional geographic information such as rivers, schools, public spaces and protected environmental areas.
External environmental datasets must have their own source, update date and reliability information.
8.6 Community participation intelligence
Show:
	•	Geographic distribution of contributors.
	•	Participation trends.
	•	Volunteer participation.
	•	Campaign registrations.
	•	Event attendance.
	•	Community engagement by initiative.
Do not expose private user identities or individual reporting histories unnecessarily.
8.7 Intervention intelligence
Allow organizations to measure their activities.
Examples:
	•	Locations targeted.
	•	Reports associated with interventions.
	•	Initiatives completed.
	•	Volunteers involved.
	•	Follow-up reports.
	•	Evidence submitted.
	•	Recurrence after intervention.
Distinguish between activities completed and measurable environmental improvements.
8.8 Saved intelligence views
Allow organizations to save filtered analytical configurations.
Examples:
	•	Bulawayo waste hotspots.
	•	Recurring sewage issues.
	•	River pollution reports.
	•	Unresolved public-space problems.
	•	Areas requiring follow-up.
A saved view should preserve its filters and geographic configuration.
9. CAMPAIGNS AND COMMUNITY INITIATIVES
Organizations should be able to turn intelligence into organized action.
Introduce a campaign and initiative management system.
Initiative types
Initially support:
	•	Cleanup campaigns.
	•	Environmental awareness campaigns.
	•	Community inspections.
	•	Advocacy campaigns.
	•	Research initiatives.
	•	Restoration projects.
	•	Community development initiatives.
	•	Fundraising initiatives.
	•	Public education initiatives.
Campaign creation
Fields should include:
	•	Campaign title.
	•	Description.
	•	Cover image.
	•	Organization.
	•	Campaign category.
	•	Geographic coverage.
	•	Start date.
	•	End date.
	•	Objectives.
	•	Target locations.
	•	Required resources.
	•	Volunteer requirements.
	•	Registration settings.
	•	Public visibility.
	•	Campaign status.
Campaign lifecycle
Support:
	•	Draft.
	•	Published.
	•	Registration open.
	•	Active.
	•	Paused.
	•	Completed.
	•	Cancelled.
Campaign management
Organizations should be able to:
	•	Publish campaign updates.
	•	Add activities.
	•	Assign coordinators.
	•	Register volunteers.
	•	Communicate with participants.
	•	Track participation.
	•	Record completed work.
	•	Upload photographs.
	•	Record outcomes.
	•	Publish impact summaries.
Campaigns should connect to the existing Palse community feed and discovery experience.
10. EVENTS MANAGEMENT
Events must be separate from long-running initiatives.
An initiative can contain several events.
For example, a river restoration project might include an awareness meeting, a research visit and multiple cleanup events.
Event functionality
Support:
	•	Event title.
	•	Description.
	•	Cover image.
	•	Host organization.
	•	Event category.
	•	Date and time.
	•	Venue.
	•	Geographic coordinates.
	•	Online event information where applicable.
	•	Capacity.
	•	Registration deadline.
	•	Volunteer registration.
	•	Attendance tracking.
	•	Event updates.
	•	Cancellation notices.
Public event discovery
Citizens should be able to:
	•	Browse events.
	•	Search events.
	•	Filter by category.
	•	Filter by location.
	•	Filter by date.
	•	View event details.
	•	RSVP.
	•	Register.
	•	Cancel attendance.
	•	Share events.
	•	Follow the hosting organization.
Event attendance
Organization coordinators should be able to:
	•	View registrations.
	•	Manage participant capacity.
	•	Record attendance.
	•	Communicate with registered participants.
	•	Export permitted attendance information.
	•	Publish event outcomes.
Avoid exposing participant contact information publicly.
11. GEOGRAPHIC ROUTE PLANNING
Introduce a route-planning capability inside organization campaigns and initiatives.
The application is already map-centric. Reuse its existing mapping implementation wherever possible.
Route builder
Organizations should be able to:
	•	Select existing community reports as destinations.
	•	Select hotspots.
	•	Add custom destinations.
	•	Set a starting point.
	•	Set an ending point.
	•	Add multiple stops.
	•	Draw routes manually.
	•	Rearrange stops.
	•	Save routes.
	•	Assign routes to teams.
	•	Share route instructions.
Team-based route management
Allow organizations to create multiple field teams.
Each team can receive:
	•	Team name.
	•	Team coordinator.
	•	Assigned volunteers.
	•	Route.
	•	Assigned locations.
	•	Tasks.
	•	Completion status.
Field progress
Allow authorized participants to:
	•	View assigned stops.
	•	Mark a stop as visited.
	•	Upload photographs.
	•	Record observations.
	•	Record completed activities.
	•	Report inaccessible locations.
	•	Submit progress.
Do not automatically mark an underlying community issue as resolved simply because an intervention team visited its location.
Future capabilities
Keep the architecture extensible for:
	•	Route optimization.
	•	Distance calculations.
	•	Travel-time estimates.
	•	Team workload balancing.
	•	Offline field reporting.
	•	GPS-assisted progress tracking.
12. OFFICER AND INSTITUTIONAL WORKSPACE
Introduce a dedicated workspace for authorized officers.
This workspace must function independently of the citizen experience.
Officer onboarding
A person first creates a normal account.
They then apply for institutional access.
The application must collect:
	•	Institution.
	•	Department.
	•	Position.
	•	Geographic jurisdiction.
	•	Institutional email where available.
	•	Supporting authorization.
	•	Contact information.
Palse administrators review the application.
Where an institutional partnership exists, an authorized institutional administrator may also be required to approve membership.
An individual must never be able to claim official government representation without appropriate authorization.
Institutional structure
Support:
	•	Institution.
	•	Departments.
	•	Geographic jurisdictions.
	•	Supervisors.
	•	Officers.
	•	Field teams.
Examples of departments:
	•	Roads and infrastructure.
	•	Water and sanitation.
	•	Waste management.
	•	Environmental management.
	•	Public lighting.
	•	Public works.
These must be configurable.
Officer dashboard
Include:
	•	Assigned reports.
	•	New reports awaiting review.
	•	Verified reports.
	•	Reports awaiting assignment.
	•	Work in progress.
	•	Reports awaiting inspection.
	•	Completed work.
	•	Overdue assignments.
	•	Geographic issue map.
Report management
Authorized officers should be able to:
	•	Open reports.
	•	Review photographs.
	•	Inspect locations.
	•	Review public discussion.
	•	Add internal notes.
	•	Verify information.
	•	Reject invalid reports with reasons.
	•	Link duplicates.
	•	Assign reports to departments.
	•	Assign officers.
	•	Schedule work.
	•	Update operational status.
	•	Communicate with citizens.
	•	Upload evidence.
	•	Submit completion records.
Department management
Department supervisors should be able to:
	•	View departmental reports.
	•	Assign tasks.
	•	Reassign tasks.
	•	Monitor officer workloads.
	•	Review completion evidence.
	•	Track outstanding work.
	•	Monitor geographic distribution.
	•	Generate departmental performance reports.
Institutional permissions
An officer must only access reports and functions within their authorized scope.
Department supervisors must not automatically become platform administrators.
Maintain separate institutional and Palse administrative privileges.
13. REPORT LIFECYCLE AND RESOLUTION
Extend the existing report status system carefully.
The current public statuses are:
	•	Open.
	•	In progress.
	•	Resolved.
Preserve this familiar three-state public experience where possible.
However, the internal lifecycle should support more detail.
Suggested internal workflow
	1.	Submitted.
	2.	Awaiting review.
	3.	Verified.
	4.	Assigned.
	5.	Work scheduled.
	6.	Work in progress.
	7.	Awaiting inspection.
	8.	Resolved, awaiting confirmation.
	9.	Confirmed resolved.
Additional exceptional statuses:
	•	Rejected.
	•	Duplicate.
	•	Disputed.
	•	Archived.
Public and internal status separation
Internal operational states must map to appropriate public states.
For example:
Internal state	Public state
Submitted	Open
Awaiting review	Open
Verified	Open
Assigned	Open
Work scheduled	In progress
Work in progress	In progress
Awaiting inspection	In progress
Resolved awaiting confirmation	In progress
Confirmed resolved	Resolved
A department assigning work does not mean the underlying issue has been repaired.
Resolution verification
Maintain two separate concepts:
Operational resolution
The institution or responsible organization records that work has been completed.
Independent or community confirmation
An authorized independent reviewer or community member provides evidence confirming the visible outcome.
Record:
	•	Who changed the status.
	•	When it changed.
	•	Previous status.
	•	New status.
	•	Supporting evidence.
	•	Review information.
	•	Any disputes.
Never silently overwrite report history.
Community interventions
A community organization may undertake an intervention without being the responsible authority.
Record this separately.
For example, an NGO can organize a temporary cleanup around a dumping site while the underlying municipal waste-management problem remains unresolved.
The platform must represent both activities honestly.
14. TRUST, VERIFICATION AND MODERATION
Palse needs a reliable reporting environment.
Introduce appropriate safeguards against:
	•	False reports.
	•	Duplicate reports.
	•	Misleading photographs.
	•	Coordinated voting.
	•	Harassment.
	•	Impersonation.
	•	False resolution claims.
	•	Spam.
	•	Manipulated organizational statistics.
Community feedback options
Rather than relying exclusively on upvotes and downvotes, provide meaningful actions:
	•	Support this report.
	•	I can confirm this.
	•	I have additional evidence.
	•	This information is outdated.
	•	This appears to be resolved.
	•	Report this content.
Preserve existing voting functionality if it already works, but introduce these richer verification signals as additional capabilities.
Credibility indicators
An internal credibility assessment can consider:
	•	Location plausibility.
	•	Evidence relevance.
	•	Independent corroboration.
	•	Duplicate likelihood.
	•	Verification history.
	•	Conflicting evidence.
	•	Report age.
Do not present an algorithmic credibility score as proof that an allegation is true.
Moderation tools
Administrators need:
	•	Report flagging.
	•	Moderation queues.
	•	Temporary content restrictions.
	•	Evidence requests.
	•	Dispute handling.
	•	Duplicate merging.
	•	Account restrictions.
	•	Appeal processes.
	•	Moderation history.
Sensitive allegations involving individuals must receive appropriate handling.
Privacy
Protect:
	•	Citizen identity.
	•	Personal contact information.
	•	Precise sensitive locations.
	•	Uploaded photographs containing identifiable people.
	•	Internal officer notes.
	•	Private organizational documents.
Introduce appropriate image privacy processing and geographic precision controls.
15. AI AND ALGORITHMIC INTELLIGENCE
Build an intelligence layer that improves as the platform accumulates information.
Do not implement AI features merely for appearance.
Every intelligent feature must solve a measurable problem.
15.1 Report classification
Analyze uploaded photographs and descriptions to suggest relevant report categories.
The user or authorized reviewer must be able to correct incorrect suggestions.
15.2 Duplicate detection
Identify potentially duplicated reports using:
	•	Geographic proximity.
	•	Category.
	•	Description similarity.
	•	Photograph similarity where technically appropriate.
	•	Reporting time.
Suggest potential duplicates for review rather than automatically deleting reports.
15.3 Hotspot detection
Identify concentrations of related issues.
Use appropriate geospatial methods and configurable geographic boundaries.
15.4 Anomaly detection
Detect unusual increases in report activity.
For example, an unusual increase in sewage reports within a particular geographic area.
15.5 Priority intelligence
Help authorized organizations and officers prioritize work using factors such as:
	•	Severity.
	•	Recurrence.
	•	Geographic exposure.
	•	Verification confidence.
	•	Time outstanding.
	•	Potential environmental impact.
Keep the prioritization logic transparent and reviewable.
15.6 Recommendations
Suggest relevant:
	•	Community campaigns.
	•	Organizations.
	•	Events.
	•	Volunteer opportunities.
	•	Nearby initiatives.
	•	Issues requiring additional attention.
Recommendations should be based on relevance, not simply maximizing time spent in the application.
15.7 Intervention measurement
Compare report patterns and available evidence before and after an intervention.
Distinguish genuine measured changes from assumptions.
15.8 First-party intelligence data model
Progressively establish useful derived metrics such as:
	•	Report recurrence.
	•	Geographic issue density.
	•	Resolution duration.
	•	Verification coverage.
	•	Participation trends.
	•	Intervention frequency.
	•	Repeat hotspot occurrence.
	•	Campaign completion.
	•	Community engagement.
Use background processing, caching and appropriate indexing where needed.
Where useful, investigate lightweight on-device ML, embeddings and open-source models rather than assuming every AI feature requires an expensive external API.
16. PUBLIC IMPACT AND ORGANIZATION REPUTATION
Introduce an impact profile for organizations.
Organizations should be able to demonstrate actual contributions.
Possible indicators:
	•	Initiatives conducted.
	•	Campaigns completed.
	•	Volunteers mobilized.
	•	Locations targeted.
	•	Interventions recorded.
	•	Reports associated with interventions.
	•	Follow-up assessments.
	•	Verified improvements.
Do not allow organizations to manually inflate official impact figures.
Figures must be derived from recorded platform activity or clearly identified as organization-submitted information.
Consider a public Palse impact dashboard showing aggregated community progress.
Avoid simplistic municipality rankings that could be statistically misleading.
17. NOTIFICATIONS AND ENGAGEMENT
Extend the existing notification system.
Support notifications for:
Citizens
	•	Report updates.
	•	Comments.
	•	Community confirmations.
	•	Nearby campaigns.
	•	Event reminders.
	•	Organization announcements.
	•	Relevant community activity.
Organizations
	•	New relevant reports.
	•	Hotspot alerts.
	•	New followers.
	•	Campaign registrations.
	•	Event registrations.
	•	Volunteer updates.
	•	Verification decisions.
	•	Intervention follow-ups.
Officers
	•	New assignments.
	•	Reports awaiting review.
	•	Department updates.
	•	Escalations.
	•	Overdue tasks.
	•	Citizen responses.
Administrators
	•	Organization applications.
	•	Officer applications.
	•	Moderation alerts.
	•	Verification disputes.
	•	Security alerts.
Notifications should respect user preferences and avoid unnecessary repetition.
Introduce intelligent notification timing and relevance scoring where appropriate.
18. MONETIZATION AND ORGANIZATION ENTITLEMENTS
Keep the citizen reporting experience accessible.
Do not charge ordinary citizens to report, comment, support reports or participate in public initiatives.
Build a configurable organization entitlement system.
Potential monetization areas include:
	•	Advanced analytics.
	•	Custom intelligence reports.
	•	Advanced route planning.
	•	Research tools.
	•	Organization management features.
	•	Data integrations.
	•	Custom reporting services.
	•	Institutional implementation agreements.
	•	Sponsored community initiatives.
Do not hardcode pricing or subscription tiers into the application.
The entitlement architecture should allow Palse administrators to configure plans, access limits, feature availability and partnership benefits.
Verification and payment must remain independent.
19. VISUAL DESIGN AND USER EXPERIENCE
Preserve the existing Palse visual identity and design conventions.
The new workspaces must feel like natural extensions of the existing application.
General principles
	•	Premium, polished interface.
	•	Clean modern typography.
	•	Map-first experiences where geographically relevant.
	•	High-quality data visualization.
	•	Thoughtful information hierarchy.
	•	Smooth but restrained animations.
	•	Responsive layouts.
	•	Mobile-first usability.
	•	Accessible controls.
	•	Clear empty states.
	•	Skeleton loading states rather than unnecessary rotating spinners.
	•	Consistent cards, spacing and interaction patterns.
Organization workspace
Prioritize:
	•	Intelligence overview.
	•	Map exploration.
	•	Campaign management.
	•	Events.
	•	Organization feed.
	•	Membership management.
Officer workspace
Prioritize:
	•	Incoming reports.
	•	Assigned tasks.
	•	Map-based operations.
	•	Department coordination.
	•	Status updates.
	•	Evidence review.
Administration
Prioritize:
	•	Review queues.
	•	Verification workflows.
	•	User and membership management.
	•	Moderation.
	•	Audit history.
Avoid creating excessive navigation levels or nesting tabs unnecessarily.
Do not make the organization and officer workspaces feel like unrelated third-party dashboards.
20. DATA GOVERNANCE AND SECURITY
Every new capability must respect existing backend security conventions.
Enforce permissions at the backend, not just through frontend visibility.
Implement or extend:
	•	Resource-level authorization.
	•	Organization membership checks.
	•	Department-level access restrictions.
	•	Geographic jurisdiction restrictions.
	•	Document access controls.
	•	Secure file handling.
	•	Audit trails.
	•	Rate limiting where appropriate.
	•	Input validation.
	•	Abuse prevention.
	•	Appropriate data retention.
	•	Export permissions.
Organization intelligence must only use data that the organization is authorized to access.
Public analytics should use appropriate aggregation and privacy safeguards.
Sensitive personal information must never be included in general organization exports.
Any external data integration must preserve source attribution and licensing requirements.
21. IMPLEMENTATION PRIORITIES
Implement in the following sequence.
Phase 1 — Platform expansion foundation
	1.	Existing application inspection.
	2.	Workspace and membership architecture.
	3.	Organization registration.
	4.	Organization public pages.
	5.	Verification workflows.
	6.	Organization workspace.
	7.	Officer application and authorization.
	8.	Officer workspace.
	9.	Report assignment and operational lifecycle.
	10.	Basic organization intelligence.
	11.	Campaign creation.
	12.	Event creation.
Phase 2 — Geospatial and operational intelligence
	1.	Advanced map filters.
	2.	Heatmaps.
	3.	Hotspot detection.
	4.	Issue trend analytics.
	5.	Saved intelligence views.
	6.	Geographic area selection.
	7.	Campaign route planning.
	8.	Team assignments.
	9.	Volunteer coordination.
	10.	Intervention tracking.
	11.	Evidence-based impact reporting.
Phase 3 — Advanced intelligence
	1.	AI-assisted report classification.
	2.	Duplicate detection.
	3.	Anomaly detection.
	4.	Advanced prioritization.
	5.	Predictive hotspot analysis.
	6.	Smart recommendations.
	7.	Advanced organization analytics.
	8.	Research capabilities.
	9.	Institutional integrations.
	10.	Public impact intelligence.
Do not attempt to implement all phases simultaneously.
Complete and test each functional area before moving to the next.
22. ACCEPTANCE CRITERIA
The expansion is not complete simply because additional screens exist.
The following must work end-to-end.
Identity and workspace
	•	A citizen can retain their existing account.
	•	A citizen can create an organization page.
	•	An organization can submit verification documents.
	•	Administrators can review applications.
	•	Approved members can access organization workspaces.
	•	Users can switch between authorized workspaces.
	•	Unauthorized users cannot access restricted functionality.
Organizations
	•	Organizations can publish public updates.
	•	Organizations can manage members.
	•	Organizations can create campaigns.
	•	Organizations can create events.
	•	Citizens can follow organizations.
	•	Citizens can register for campaigns and events.
	•	Organization analytics use actual data.
Intelligence
	•	Maps display real authorized reporting data.
	•	Filters work correctly.
	•	Heatmaps reflect actual report distributions.
	•	Time-based comparisons use real reporting timestamps.
	•	Saved views retain their configurations.
	•	Exported datasets respect permissions.
Officers
	•	Applicants cannot become officers without authorization.
	•	Authorized officers can access their assigned reports.
	•	Officers can assign work.
	•	Officers can update operational statuses.
	•	Officers can upload evidence.
	•	Supervisors can monitor departmental assignments.
	•	Citizens can see appropriate public status changes.
	•	Resolution history is preserved.
Campaigns and interventions
	•	Organizations can select reported locations.
	•	Routes can be created and saved.
	•	Volunteers can register.
	•	Teams can receive assignments.
	•	Field progress can be recorded.
	•	Interventions remain distinguishable from official issue resolution.
Security
	•	Backend authorization is enforced.
	•	Private documents are protected.
	•	Organization data is isolated appropriately.
	•	Officer access is restricted.
	•	Audit histories are maintained.
	•	Sensitive citizen data is not unnecessarily exposed.
23. FINAL INSTRUCTION TO THE CODING AGENT
You are extending an existing production-oriented application called Palse.
You are not building a new application from scratch.
Your first responsibility is to understand the existing implementation and preserve all working functionality.
Implement this specification incrementally, reusing existing services, database structures, authentication, components and conventions wherever appropriate.
Do not introduce unnecessary architectural complexity.
Do not fabricate backend data.
Do not build decorative dashboards that are disconnected from actual functionality.
Do not implement permissions exclusively in the frontend.
Do not sacrifice the existing citizen experience to accommodate the new workspaces.
The organization, institutional and officer experiences must operate through the same underlying Palse platform while maintaining strict access boundaries.
Prioritize functional completeness, maintainability, security, reliable geospatial information and a polished user experience.
The ultimate objective is to transform Palse from a community reporting application into a complete civic intelligence and collective action ecosystem.
