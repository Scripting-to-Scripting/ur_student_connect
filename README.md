# UR Student Connect

**Platform Initiative by NDABIKUNZE Alli**  
A dedicated student-focused web application prototype designed for University of Rwanda students.

---

## Project Purpose
UR Student Connect is a local digital community platform where University of Rwanda students can:
- **Exchange** academic and student resources (textbooks, notes, calculators, produce, equipment).
- **Find Accommodation** (verified single rooms, hostels, and shared flats near UR campuses without broker fees).
- **Marketplace** (buy, sell, or swap student essentials, laptops, devices, and furniture).
- **Student Services** (peer tutoring, laptop formatting, typing, printing, and design services).

---

## Design System & Theme
- **Color Palette**: Warm Gold (`#D4A72C` / `#B88814`), Soft Gold Badges (`#FEF3C7`), Crisp White (`#FFFFFF`), Very Light Neutral Gray Background (`#F8F9FA`), and Dark Charcoal Typography (`#111827` / `#1F2937`).
- **Visual Style**: Clean, modern e-commerce/marketplace layout inspired by contemporary commercial platforms (e.g. Kikuu Rwanda), adapted specifically for campus student life.
- **Strictly Non-Agricultural**: Exclusively focused on campus resources, student accommodations, textbooks, technology, and university services.

---

## Project Folder Structure

```
Idea/
├── index.html              # Homepage with 2-column hero, search, features, 4-card listings grid, & footer
├── exchange.html            # Dedicated Student Resource Exchange directory
├── accommodation.html       # Campus Housing & Room listings directory
├── marketplace.html         # Student Marketplace buy/sell/swap directory
├── services.html            # Peer Student Services directory
├── login.html               # Clean student authentication card
├── register.html            # Student registration with UR campus selector
├── css/
│   └── style.css            # Unified responsive design system stylesheet
├── js/
│   └── script.js            # Modular ES6 JavaScript (Navigation, dynamic listings, search filtering)
├── assets/
│   ├── ATTRIBUTIONS.md      # Vector asset licenses & attributions
│   └── images/
│       ├── branding/
│       │   ├── logo.svg     # UR Student Connect gold & charcoal emblem
│       │   └── hero.svg     # Composed student marketplace vector illustration
│       └── icons/           # Custom local line icons
│           ├── exchange.svg
│           ├── house.svg
│           ├── shopping-bag.svg
│           ├── services.svg
│           ├── search.svg
│           ├── user.svg
│           ├── location.svg
│           ├── book.svg
│           └── laptop.svg
└── README.md
```

---

## How to Run Locally

1. Place the `Idea/` directory into your local web server document root (e.g., `htdocs/Idea` in XAMPP or Apache).
2. Start Apache via the XAMPP Control Panel.
3. Open `http://localhost/Idea/index.html` in your web browser, or directly open `index.html`.
4. All assets and icons are locally hosted vector SVGs; no internet connection is required.

---

## Future PHP & MySQL Roadmap
The frontend structure is designed to interface directly with future PHP endpoints:
- `api/listings.php` -> Fetch dynamic listings for the marketplace, accommodation, exchange, and services.
- `api/search.php` -> Full-text database search across categories and campuses.
- `api/auth.php` -> User authentication, sessions, and registration validation.
- `api/matching.php` -> Resource exchange matching engine (matching "Has X / Needs Y").
# ur_student_connect
