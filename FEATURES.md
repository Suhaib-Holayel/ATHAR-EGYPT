# ATHAR: what was added in this round

120 additions, counted one by one. Each line is something a visitor or the owner can use or see.
Items marked (not exercised) were built and compile, but were not run end to end in the test browser.

## Shared database (Convex)

1. Think tank ideas are stored in the shared database, so every visitor sees them.
2. Moderation: a new idea stays hidden until the owner approves it; its author sees it marked "awaiting review".
3. Stars on ideas, with a shared count.
4. Editor's pick mark on ideas.
5. A visitor can withdraw their own idea (only from the browser that wrote it).
6. The Vision Wall is stored in the shared database and moderated the same way.
7. A visitor can withdraw their own vision card.
8. Likes on projects, with a shared count.
9. Read counts on plaques ("Read by N visitors").
10. A visitor counter.
11. Sector poll with live percentages; a vote can be changed.
12. Five pledges with live counts.
13. Live strip: connection light, visitors, likes, published ideas and dreams.
14. Correction and suggestion form, visible to the owner only.
15. Moderator page: publish, decline or hide ideas and dreams. (not exercised with a real passphrase)
16. Moderator page: mark editor's picks. (not exercised)
17. Moderator page: mark corrections as handled. (not exercised)
18. Moderator page: download every submission as CSV. (not exercised)
19. The moderator page stays closed to everyone until the owner sets a passphrase.
20. Server-side checks: length limits, https-only links, known sectors only.
21. Rate limits per browser and for the whole site.
22. No accounts and no personal data: a random id per browser.
23. Device-only fallback: without the database the site still works, saving to the browser.
24. Owner commands from the terminal: approve, reject, and erase one browser's counts.
25. Likes, stars and votes respond instantly, before the server confirms.

## Tool pages

26. Quiz built from verified figures, three kinds of question, new every round.
27. Quiz topic by pillar.
28. Each answer shows the official source and a link to the plaque.
29. Keyboard answers (1 to 4, Enter).
30. Best score saved, with a review of every answer.
31. Copy the quiz result with a link.
32. Compare two projects in one table.
33. A comparison has its own shareable address.
34. Swap sides and random pair from one sector.
35. Numbers page: four headline figures.
36. Chart: projects per sector.
37. Chart: projects per pillar.
38. Chart: megawatt ladder; each line opens its plaque.
39. Chart: places with the most projects.
40. Chart: most liked projects, live.
41. Passport: a stamp for every plaque read.
42. Passport progress per pillar.
43. Eleven badges.
44. Certificate in the visitor's name, drawn on their device. (download not exercised)
45. Reset the passport.
46. Photo wall: every real photograph with author and licence.
47. Source register: every official source, grouped by sector and searchable.
48. Source register: copy the list, download CSV, print. (downloads and print not exercised)

## The plaque

49. Previous and next buttons with position (6 / 70).
50. Arrow keys move between plaques.
51. Figures count up when the plaque opens.
52. Reading time.
53. Listen: the plaque read aloud in Arabic or English. (depends on the device's voices; not heard in testing)
54. Infographic for every project, downloadable as a PNG and shareable.
55. Copy a citation with the official source and today's date.
56. Print the plaque as a single sheet. (print output not checked)
57. Share menu: copy link, WhatsApp, X, other apps.
58. Three related projects from the same sector.
59. Approximate place on OpenStreetMap.
60. "Found something inaccurate?" opens the correction form for that project.
61. Projects without a photo show their headline figure on the drawing.
62. Guided-tour strip with pause and end.

## Index and map

63. Sort: gallery order, A to Z, most liked, unread first.
64. List or grid layout, remembered.
65. "With photos" filter.
66. Favourites filter.
67. Recently read row.
68. Surprise me, preferring plaques not yet read.
69. Searches have shareable addresses (search, pillar, sector and place in the link).
70. Clear all filters, and copy a link to the current search.
71. Read ticks and like counts on rows.
72. Counts on the pillar tabs.
73. The "/" key jumps to the search box.
74. Map pins sized by number of projects.
75. Map hover card listing the projects at that place.
76. Map legend sorted by count, expandable to all places.

## Navigation and reading

77. Quick search (Ctrl K): projects, tools, sections and actions.
78. Keyboard shortcuts, with a help list ("?").
79. Tools menu in the navigation bar.
80. The navigation bar shows the current section and hall.
81. Reading progress line.
82. Back to top button.
83. Text size setting, three steps.
84. Calm motion setting.
85. Clear the data saved on this device.
86. Skip to content link.
87. Short confirmations (toasts) announced to screen readers.
88. Guided tour through the 23 exhibits.
89. Project of the day.
90. Language in the link (?lang=en) and the L shortcut.
91. Tool pages open over the gallery and have their own addresses (#/quiz, #/numbers ...).
92. Escape closes only the top layer; the page behind an open layer is out of reach for Tab.
93. Footer site map and "Share the site".
94. Link to the 3D drive page.

## Images and motion

95. Photos load at the size the screen needs (four widths).
96. Loading sheen, fade in, and a fallback drawing if a photo fails.
97. Photo viewer: next and previous photo across the whole gallery.
98. Opening picture: Egypt draws itself, the Nile runs north, the project sites light up.
99. Drawings trace their own lines the first time they are seen.
100. Section headings rise into place once.
101. Poll bars and chart bars grow to their values.
102. Small feedback motion: like, live light.
103. All motion stops under "reduce motion" and under Calm motion.

## Think tank and Vision Wall extras

104. The idea form is saved as a draft while typing.
105. Search the ideas.
106. Sort ideas by newest or most starred.
107. Download a proposal as a text file. (download not exercised)
108. Share a proposal on WhatsApp.
109. Download a vision card as a picture. (download not exercised)

## Platform and accessibility

110. Installable as an app (manifest and install button). (not exercised: needs the deployed site)
111. Offline reading of what was opened before. (not exercised: production build only)
112. Offline notice.
113. Structured data for search engines, and robots.txt.
114. Print styles for the tool pages.
115. Increased-contrast support.
116. Larger touch targets on touch screens (44 px chips and icon buttons).
117. Text sizes follow the reader's text-size setting; nothing below 11 px.

## Content

118. 31 new verified projects (70 in total), each checked against its State Information Service page.
119. 9 new real photographs (27 in total), licence and author read from Wikimedia Commons.
120. 5 new places on the map (27 in total).
