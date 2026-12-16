# Content: sources and open items

The site publishes only facts from public records, from Rotadyne's own website, listings and
documents, or given by Rotadyne for this project. Where something is still missing, the page shows
a yellow **Draft** note instead of invented content. Checked October 2026.

## Sources

- **Company presentation** `RPEPL_Presentation_SEP_2026.pdf` (81 pages, September 2026), supplied by
  Rotadyne. Most of the wording, figures and photographs on the site come from it.
- **Given by Rotadyne in this project** (October 2026): the name to use on the site, the
  specialisation statement, where parts are supplied, and photographs of the works.
- **Corrections given by Rotadyne** (November 2026): the number of people as a range of 100 to 150
  rather than 150; 18 CNC turning centres (the presentation says 28); a Careers page that says there
  are no job listings at the moment; a simpler sentence about who the parts are for on the home page.
- **Company registry data**, via [Zauba Corp](https://www.zaubacorp.com/ROTADYNE-PRECISION-ENGINEERING-PRIVATE-LIMITED-U28932MH1968PTC013963)
  and [Tofler](https://www.tofler.in/rotadyne-precision-engineering-private-limited/company/U28932MH1968PTC013963).
- **[DQS customer database](https://www.dqsglobal.com/en/customer-database/rotadyne-precision-engineering-private-limited)**, for the certificates.
- **[rotadynetools.com](https://rotadynetools.com/)** and Rotadyne's [IndiaMART profile](https://www.indiamart.com/rotadyne-tools/aboutus.html).

## Facts used, and where they come from

| Fact on the site | Source |
| --- | --- |
| Name on the site: Rotadyne Precision Engineering | Given by Rotadyne |
| Registered name Rotadyne Precision Engineering Private Limited; CIN U28932MH1968PTC013963; incorporated 18 March 1968 | Registry |
| "We specialise in manufacturing precision machined components and subassemblies, and have been dedicated to excellence in precision manufacturing since 1967"; "Driven by innovation and technology" | Given by Rotadyne, lightly edited |
| Established 1967. Years of experience (59 in 2026) count from 1967; the 1968 incorporation is shown beside it in the footer and on About | Given by Rotadyne; registry |
| Founded in Miraj by Govind Marathe; part of the Marathe Group of Companies | Public listings; presentation. **Confirm** how the founder's name should be written |
| Vision, mission and five values | Presentation, reworded for the site (see below) |
| Directors: Sourabh Marathe, CEO and Managing Director; Chandrashekhar Marathe, Director; their education and experience | Presentation, "Director's Introduction". The registry lists Arvind Govind Marathe and Sourabh Sanjay Marathe as directors: **confirm** the names and titles to publish |
| Between 100 and 150 people, including 12 quality inspectors, two development engineers and five shift supervisors | Range given by Rotadyne (November 2026); the breakdown is from the presentation |
| Works: 30,000 sq ft shop floor and a 4,000 sq ft office building, on 170,000 sq ft of company land with five more buildings of 10,000 sq ft each | Presentation |
| Machines and counts, for example 18 CNC turning centres (up to Ø343 × 508 mm), 9 VMCs (5 with a 4th axis), 3 CNC cylindrical grinders with in-process gauging | Presentation, with the CNC turning centres corrected from 28 to 18 by Rotadyne (November 2026). Gear hobbing has no count, so none is shown, and the total (54 counted, plus hobbing) is given as "more than 50" |
| Figures: grinding to ±0.0025 mm, turning to ±0.005 mm, roundness and straightness under 1.5 µm, 0.4 µm Ra, GD&T within 10 µm, parts from 4 g to 98 kg | Presentation |
| Inspection and testing equipment (CMM Coord3 Ares with Renishaw MH20i, Mitutoyo Contracer CV-2400, vision measuring machines, roughness testers, crack detection, cleanliness testing, laser marking) | Presentation |
| Component families, the parts in the gallery and their features | Presentation; rotadynetools.com |
| Applications and materials | Presentation; rotadynetools.com; IndiaMART |
| Social responsibility | Presentation |
| Business development office in Warje, Pune, and its two phone numbers | Presentation |
| Works address; phones +91 233 221 1550 and 1551; info@rotadynetools.com | [rotadynetools.com/address](http://rotadynetools.com/address) |
| IATF 16949:2016, reference 50256195, certified by DQS, scope "Manufacture of precision machined components and subassembly"; also ISO 9001:2015 | DQS |
| Supplies manufacturers in Pune and Aurangabad; exports to the USA and Germany | Given by Rotadyne |
| Nearest airports and road distances from Miraj | Public airport and route information; distances are approximate. **Check** before launch |

The short notes on "The route of a shaft" (Capabilities page) explain how these operations work in
general and make no claim about tolerances or capacity. **Confirm** they match Rotadyne's practice,
or remove the section.

## Wording changed from the presentation

- **Vision and mission.** On the slide, "preferred supplier" sits under Mission and "quality,
  on-time delivery, best market price" under Vision. The site swaps them, so the vision says where
  the company is heading and the mission says what it does for each customer. **Confirm** this.
  - Vision: "To be the preferred precision machining partner for customers in India and around the
    world."
  - Mission: "To give every customer precision machined components of unmatched quality, delivered
    on time, at the best market price." Followed by three points: quality, delivery and price.
  - On the site both read as sentences: "Our vision is to be…" and "Our mission is to give…".
- **Values.** The five values on the slide, in the same order, with shorter descriptions and a
  drawn symbol for each.

## CostMetrix

The Request a Quote page carries a small card: "Quoting with CostMetrix. Our RFQs and quotes are
moving to CostMetrix." with a link to costmetrix.ai. Given by Rotadyne (October 2026): CostMetrix is
Rotadyne's own RFQ and quoting product, still in development, to be shown without revealing much.
The card names it, says what it is for and links to it; it does not say who makes it or how it
works. costmetrix.ai could not be opened from the workspace the site was built in, so nothing on the
card was taken from it. **Check** the link and the wording before launch, and change "are moving to"
once quotes are made with it.

## Draft notes on the site

| Page | What is needed |
| --- | --- |
| Request a Quote | Office hours and the name of the person who answers enquiries |
| Careers | Whether CVs are welcome while nothing is listed, and where to send them |
| Privacy notice | Review with a legal adviser; set a retention period; name a contact for privacy questions |

## Photographs and film

The photographs are Rotadyne's own: from the presentation and from the photographs of the works
supplied in October 2026. They are kept in `src/assets/photos/` and were retouched for the site:

- **All photographs:** upscaled four times with a super-resolution model (Real-ESRGAN), which also
  removes the blur and JPEG blocks of the small presentation images; then colour-balanced, given
  gentle contrast and cropped. A hand at the edge of the machinists photograph and an arm beside
  the grinder were cropped out.
- **Products:** cut out of their backgrounds (red cloth, bubble wrap, a wooden table) with a
  segmentation model (BiRefNet) and set on one light studio backdrop with a soft shadow. The red
  cloth's reflection in bare aluminium was turned to a neutral grey. The parts themselves are as
  photographed; nothing was added to them.
- **Moving photographs:** a depth map of each of the five was estimated with Depth Anything V2, so
  the website can move a virtual camera through the scene. README.md explains how this works.

Still wanted:

| Where | What |
| --- | --- |
| Home | A film of angular CNC grinding at the works: 10 to 20 seconds, landscape, MP4, no sound needed. An animated drawing stands in for it until then. README.md explains how to add it |
| Every page | Full-size originals of the presentation photographs. Those taken from the PDF are small (most are under 1,000 pixels wide) and look soft on large screens |
| Capabilities | A photograph of the tool room. The tool room section shows work benches for now |

## Found but not published

- **Customers.** The presentation names Cummins, Everllence (MAN), John Deere and Arnott, and gives
  a 70% domestic and 30% export split. Left out until Rotadyne confirms that customers may be named
  publicly.
- **The CEO's mobile number** in the presentation: the site lists the works and Pune office numbers
  instead.
- **Industries** beyond automotive, industrial and marine (for example aerospace, defence, medical,
  oil and gas): no source; not mentioned.
- **ISO 9001:2008**: older directory listings mention it; it has been superseded, so only the
  current DQS certificates are shown.
- **Similarly named companies** (for example "Rotodyne" businesses elsewhere in India, and
  Rotadyne, a US roller maker) are unrelated; nothing from them is used.

## Other assets

- **Logo**: redrawn as a vector from the image supplied in this project; replace with the original
  artwork when available.
- **Font**: Archivo, SIL Open Font License (`assets/fonts/OFL.txt`).
- **Map data**: Natural Earth via `world-atlas`, public domain.
