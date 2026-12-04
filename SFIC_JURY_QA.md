# WaterSafe Bengal — SFIC 2026 Jury Q&A

1. **Why does WaterSafe need to exist when PHED already has dashboards?**  
   Government dashboards like PHED and JJM WQMIS are designed primarily for institutional reporting and technical staff. WaterSafe Connect complements them by presenting documented records in a mobile-first Bengali/English interface with plain-language BIS IS 10500:2012 explanations and point-of-use QR traceability.
2. **What is the actual unmet information need?**  
   Residents using a local public source often cannot easily discover whether a source has a verified lab report, when it was last tested, what `BDL` or `mg/L` means, or how to reach JJM WQMIS/NABL testing. *(Note: Improving comprehension is our core hypothesis, to be tested in the proposed pilot.)*
3. **How do you know arsenic is a genuine problem in West Bengal?**  
   From official Central Ground Water Board (CGWB) records published on the National Water Data Portal (`gwq_chemical_parameter_manual_cgwb_wb_1961_2025.csv`, 2000–2021), where `354` of `7,570` West Bengal observations contain valid Arsenic measurements alongside `2,676` Iron measurements.
4. **Why did you select Nadia?**  
   Nadia has `90` documented CGWB monitoring stations in our validated dataset (`1,507` statewide) and is well-documented as an arsenic-affected region in West Bengal, making it a practical candidate for a controlled, adult-only usability pilot **once institutional permission and verified PHED source records are obtained**.
5. **What is the originality of your project?**  
   We do not claim to be the first water portal. Our practical contribution is combining strict scientific separation (`GroundwaterStation` vs `WaterSource`), unit/qualifier-preserving BIS IS 10500:2012 interpretation, QR traceability (`/s/:publicCode`), offline-safe PWA caching, and full EN/BN accessibility (`208/208` keys) in one open-source public-service tool.
6. **How is laboratory data verified?**  
   Uploaded reports and `TestRecord` entries enter a moderation queue (`pending_document_review`) and must be reviewed by an authorised `VERIFIER` or `ADMIN` (protected by Argon2id, sessions, CSRF, and RBAC) before being displayed as verified.
7. **How do you prevent outdated results from misleading residents?**  
   Every record displays its original sample collection date, retrieval/offline cache timestamp, and verification status, paired with explicit disclaimers stating that historical results do not certify current water safety.
8. **Can you build this independently?**  
   Yes — the software prototype, Python validation scripts, Express/MongoDB backend, React PWA, and automated tests (`19/19` backend, `2/2` frontend) are already built and verified in this repository.
9. **How will the application work without government APIs?**  
   It already operates on validated public NWDP/CGWB CSV and NWIC GeoJSON downloads (`7,570` rows) and supports moderated contributor/laboratory uploads (`TestRecord`/`Report`), while linking out directly to JJM WQMIS when live government APIs are unavailable.
10. **Why would residents use the platform?**  
    Because scanning a QR label at a public source (`/s/:publicCode`) in Bengali or English is faster than navigating multi-page technical portals — and our proposed `n = 12` adult pilot will measure actual task completion and clarity.
11. **What happens when a source fails testing?**  
    WaterSafe Connect displays the documented parameter value against BIS IS 10500:2012 limits, reminds users not to treat the app as medical advice, and directs residents/administrators to official PHED / JJM WQMIS retesting and mitigation pathways.
12. **How will the project scale?**  
    MongoDB schemas are indexed by district/block/`publicCode` across all `23` West Bengal districts, Python ingestion scripts are repeatable, and the JSON translation system can add new languages without rewriting UI components.
13. **What is your estimated budget?**  
    Actual development cost was `₹0` (open-source stack). A lean 3-month controlled pilot in Nadia is estimated at **`₹7,800 – ₹13,200`** (cloud hosting/DB, domain, weatherproof QR labels, print/travel, contingency), excluding any future physical lab-testing fees.
14. **What actual validation have you completed?**  
    Automated software QA (`19/19` backend tests, `2/2` frontend tests, clean Vite PWA build), MongoDB/CGWB integrity validation (`1,507` stations, `7,570` rows, `0` invalid coords), and EN/BN parity (`208/208` keys). **Zero real-world pilot sessions have been conducted yet.**
15. **What are the major limitations?**  
    (1) `0` verified public PHED `WaterSource` records imported yet; (2) CGWB CSV ends in `2021-05-30` and has `0` valid Fluoride/Nitrate rows; (3) `0` real pilot sessions conducted; (4) live Chrome DevTools viewport/Lighthouse run pending; (5) `1` high `zod` and `3` frontend build-time `npm audit` advisories to upgrade before production.
