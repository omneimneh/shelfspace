---
name: add-dependency
description: Check need, license, security, and cost before adding third-party material. Use when adding, upgrading, or replacing a package, Docker image, GitHub Action, hosted service, font, icon set, image, or dataset.
---

# Add a dependency

## 1. Check the need

- Prefer the platform, the standard library, or an existing dependency.
- Compare the added bundle or image size with the code it saves.
- If the choice shapes the stack, follow `.agents/skills/make-decision/SKILL.md` first.

## 2. Check the license

Read the license file for the exact version. Do not trust a badge or your memory.

| License | Action |
| --- | --- |
| MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, 0BSD, Zlib, CC0-1.0, OFL-1.1 (fonts) | Allowed. Keep required notices. |
| CC-BY | Allowed for media and data. Credit is required. |
| MPL, LGPL, EPL, CC-BY-SA, dual or custom licenses | Explain the obligations and ask the user. |
| GPL, AGPL, SSPL, BUSL, Elastic License | Do not add without explicit user approval. |
| Non-commercial, no license, or unknown | Do not use. |

- Check transitive dependencies too.
- Check API terms as well as data licenses. Free access does not mean free commercial use.
- Book covers, movie posters, and descriptions are usually copyrighted. Confirm the rights before seeding, storing, or showing them.

## 3. Check trust and security

- Confirm the exact package name and publisher to avoid look-alike packages.
- Check recent maintenance, open advisories, and install scripts.
- Scan with a trusted source: the package manager's audit command, OSV-Scanner, Mend, or GitHub Dependabot.
- Scan Docker images with a container scanner, such as Trivy or Docker Scout.
- Ask before you send private code or data to a scanning service.
- Do not add a version with a known vulnerability. If no fixed version exists, show the finding to the user.

## 4. Install and credit

- Use the project's package manager and commit the lockfile.
- Put build-only packages in development dependencies.
- Pin Docker images to a specific version. Never use `latest`.
- Record required notices in `THIRD_PARTY_NOTICES.md`. Create it when first needed.
- If a license or API requires visible credit, place it where the material appears in the UI.

## 5. Verify

Run the scan again after installation, then run the quality checks. Report the license, scan result, and size impact.

## Regular scans

When CI is set up, scan on every pull request and at least weekly. Findings must be visible and must not be silently ignored.
