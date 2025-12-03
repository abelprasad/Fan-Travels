#!/usr/bin/env python3
"""
Seed script for FanTravels fandom locations
Run from the api directory: python3 ../seed_fandom_data.py
"""

import asyncio
import sys
from pathlib import Path

# Add parent directory to path to import app modules
sys.path.insert(0, str(Path(__file__).parent / "api"))

from sqlalchemy import select
from app.db import SessionLocal, init_db
from app.models import Category, Fandom, UnescoSite, SiteFandom


# Fandom data with real-world filming locations
FANDOM_DATA = {
    "categories": [
        {"slug": "tv-shows", "name": "TV Shows"},
        {"slug": "movies", "name": "Movies"},
        {"slug": "anime", "name": "Anime & Animation"},
        {"slug": "games", "name": "Video Games"},
    ],
    "fandoms": [
        {
            "slug": "game-of-thrones",
            "name": "Game of Thrones / House of the Dragon",
            "description": "Epic fantasy series filmed across stunning medieval locations in Europe",
            "category_slug": "tv-shows",
            "locations": [
                {"name": "Dubrovnik Old Town (King's Landing)", "country": "Croatia", "lat": 42.6403, "lng": 18.1083,
                 "summary": "Walled medieval city used extensively for King's Landing exteriors, streets, harbor, and city walls"},
                {"name": "Jesuit Stairs - St. Ignatius Church", "country": "Croatia", "lat": 42.6397, "lng": 18.1089,
                 "summary": "Baroque stairs where Cersei's walk of shame begins in Season 5"},
                {"name": "Lovrijenac Fortress (Red Keep)", "country": "Croatia", "lat": 42.6400, "lng": 18.1064,
                 "summary": "Fortress on a cliff doubling as the Red Keep overlooking Blackwater Bay"},
                {"name": "The Dark Hedges (Kingsroad)", "country": "Northern Ireland", "lat": 55.1347, "lng": -6.3808,
                 "summary": "Eerie beech-tree avenue where Arya travels north on the Kingsroad"},
                {"name": "Ballintoy Harbour (Iron Islands)", "country": "Northern Ireland", "lat": 55.2417, "lng": -6.3697,
                 "summary": "Fishing harbor used as Lordsport on Pyke in Iron Islands scenes"},
                {"name": "San Juan de Gaztelugatxe (Dragonstone)", "country": "Spain", "lat": 43.4474, "lng": -2.7849,
                 "summary": "Rocky islet and causeway used as Dragonstone's exterior and dramatic approach"},
                {"name": "Alcázar of Seville (Water Gardens)", "country": "Spain", "lat": 37.3830, "lng": -5.9901,
                 "summary": "Moorish palace and gardens used for House Martell's Water Gardens in Dorne"},
            ]
        },
        {
            "slug": "lord-of-the-rings",
            "name": "The Lord of the Rings / The Hobbit",
            "description": "Epic fantasy trilogy filmed across New Zealand's breathtaking landscapes",
            "category_slug": "movies",
            "locations": [
                {"name": "Hobbiton Movie Set - Matamata", "country": "New Zealand", "lat": -37.8720, "lng": 175.6820,
                 "summary": "Permanent Shire village with 44 hobbit holes, Bag End, the Green Dragon Inn, and the Party Tree"},
                {"name": "Mount Sunday (Edoras)", "country": "New Zealand", "lat": -43.5450, "lng": 170.8590,
                 "summary": "Remote hilltop location used for the Kingdom of Rohan's capital city Edoras"},
                {"name": "Mount Ngauruhoe (Mount Doom)", "country": "New Zealand", "lat": -39.1568, "lng": 175.6320,
                 "summary": "Active volcanic peak in Tongariro National Park composited as Mount Doom"},
                {"name": "Kaitoke Regional Park (Rivendell)", "country": "New Zealand", "lat": -41.0472, "lng": 175.2139,
                 "summary": "Lush forest setting used for the Elven realm of Rivendell"},
                {"name": "Glenorchy - Paradise Valley", "country": "New Zealand", "lat": -44.8510, "lng": 168.4000,
                 "summary": "Glacial valleys where Lothlórien and Isengard exteriors were filmed"},
                {"name": "Putangirua Pinnacles (Paths of the Dead)", "country": "New Zealand", "lat": -41.4290, "lng": 175.1920,
                 "summary": "Eroded stone pillars seen when Aragorn travels the Paths of the Dead"},
            ]
        },
        {
            "slug": "harry-potter",
            "name": "Harry Potter",
            "description": "Magical wizarding world filmed at historic British castles, cathedrals, and landmarks",
            "category_slug": "movies",
            "locations": [
                {"name": "Glenfinnan Viaduct", "country": "Scotland", "lat": 56.8736, "lng": -5.4316,
                 "summary": "Iconic railway viaduct used for the Hogwarts Express crossing shots"},
                {"name": "Alnwick Castle", "country": "England", "lat": 55.4158, "lng": -1.7057,
                 "summary": "Castle courtyard used for Harry's first broomstick flying lessons"},
                {"name": "Durham Cathedral", "country": "England", "lat": 54.7730, "lng": -1.5764,
                 "summary": "Historic cathedral cloisters and quadrangles standing in for Hogwarts interiors"},
                {"name": "Christ Church College - Oxford", "country": "England", "lat": 51.7519, "lng": -1.2553,
                 "summary": "Dining hall that inspired the Hogwarts Great Hall design"},
                {"name": "Gloucester Cathedral", "country": "England", "lat": 51.8653, "lng": -2.2455,
                 "summary": "Fan-favorite corridors including 'The Chamber of Secrets has been opened' scene"},
                {"name": "Leadenhall Market (Diagon Alley)", "country": "England", "lat": 51.5123, "lng": -0.0834,
                 "summary": "Victorian covered market where the Leaky Cauldron exterior was filmed"},
            ]
        },
        {
            "slug": "star-wars",
            "name": "Star Wars",
            "description": "Iconic space opera filmed across diverse planets from deserts to glaciers",
            "category_slug": "movies",
            "locations": [
                {"name": "Skellig Michael (Ahch-To)", "country": "Ireland", "lat": 51.7710, "lng": -10.5410,
                 "summary": "Ancient monastic island where Rey finds Luke Skywalker and trains in the Force"},
                {"name": "Salar de Uyuni (Crait)", "country": "Bolivia", "lat": -20.1338, "lng": -67.4891,
                 "summary": "Massive salt flat used as the red-under-white battlefield planet in The Last Jedi"},
                {"name": "Tikal National Park (Yavin 4)", "country": "Guatemala", "lat": 17.2212, "lng": -89.6237,
                 "summary": "Ancient Mayan temples serving as the Rebel Alliance base in A New Hope"},
                {"name": "Wadi Rum (Jedha & Pasaana)", "country": "Jordan", "lat": 29.5765, "lng": 35.4194,
                 "summary": "Desert valley used for Jedha in Rogue One and Pasaana in The Rise of Skywalker"},
                {"name": "Villa del Balbianello (Naboo)", "country": "Italy", "lat": 45.9665, "lng": 9.2045,
                 "summary": "Lakeside villa used for Anakin and Padmé's romantic scenes on Naboo"},
                {"name": "Puzzlewood (Takodana Forest)", "country": "England", "lat": 51.7700, "lng": -2.6160,
                 "summary": "Ancient mossy woodland where Kylo Ren confronts Rey in The Force Awakens"},
            ]
        },
        {
            "slug": "mcu",
            "name": "Marvel Cinematic Universe",
            "description": "Superhero saga filmed across iconic locations from Scotland to South Korea",
            "category_slug": "movies",
            "locations": [
                {"name": "St Abbs (New Asgard)", "country": "Scotland", "lat": 55.9146, "lng": -2.1459,
                 "summary": "Coastal fishing village that serves as New Asgard in Avengers: Endgame"},
                {"name": "Durham Cathedral (Asgard)", "country": "England", "lat": 54.7730, "lng": -1.5764,
                 "summary": "Gothic cathedral used for Asgardian palace interiors in Thor films"},
                {"name": "Royal Mile - Edinburgh", "country": "Scotland", "lat": 55.9508, "lng": -3.1890,
                 "summary": "Historic street where Vision and Scarlet Witch battle the Black Order"},
                {"name": "Gwangan Bridge - Busan", "country": "South Korea", "lat": 35.1476, "lng": 129.1298,
                 "summary": "Illuminated bridge featured in Black Panther's intense car chase sequence"},
            ]
        },
        {
            "slug": "breaking-bad",
            "name": "Breaking Bad",
            "description": "Crime drama set and filmed throughout Albuquerque, New Mexico",
            "category_slug": "tv-shows",
            "locations": [
                {"name": "Walter White's House", "country": "USA", "lat": 35.1264, "lng": -106.5368,
                 "summary": "Suburban home where Walt's transformation from teacher to kingpin unfolds"},
                {"name": "Los Pollos Hermanos (Twisters)", "country": "USA", "lat": 34.9906, "lng": -106.6780,
                 "summary": "Fast-food restaurant used as Gus Fring's drug front Los Pollos Hermanos"},
                {"name": "A1A Car Wash", "country": "USA", "lat": 35.1293, "lng": -106.5152,
                 "summary": "Car wash that Walt purchases as a money-laundering front"},
                {"name": "Saul Goodman's Office", "country": "USA", "lat": 35.1296, "lng": -106.5289,
                 "summary": "Strip-mall office with the iconic inflatable Statue of Liberty on the roof"},
                {"name": "To'hajiilee Desert", "country": "USA", "lat": 35.0670, "lng": -107.1767,
                 "summary": "Desert location used for many cooking scenes and dramatic showdowns"},
            ]
        },
        {
            "slug": "stranger-things",
            "name": "Stranger Things",
            "description": "Sci-fi horror series set in 1980s Indiana but filmed in Georgia",
            "category_slug": "tv-shows",
            "locations": [
                {"name": "Jackson (Downtown Hawkins)", "country": "USA", "lat": 33.2944, "lng": -83.9665,
                 "summary": "Small Georgia town serving as Hawkins' main street and town square"},
                {"name": "Gwinnett Place Mall (Starcourt)", "country": "USA", "lat": 33.9608, "lng": -84.1261,
                 "summary": "Abandoned mall transformed into the 1980s Starcourt Mall for Season 3"},
                {"name": "Stone Mountain Park", "country": "USA", "lat": 33.8053, "lng": -84.1452,
                 "summary": "Wooded park used for Upside Down forest scenes and Season 5 sets"},
                {"name": "Emory Briarcliff Campus (Hawkins Lab)", "country": "USA", "lat": 33.7885, "lng": -84.3426,
                 "summary": "Former hospital campus used as the ominous Hawkins National Laboratory"},
            ]
        },
        {
            "slug": "the-witcher",
            "name": "The Witcher",
            "description": "Fantasy series filmed across medieval castles and dramatic landscapes in Europe",
            "category_slug": "tv-shows",
            "locations": [
                {"name": "Ogrodzieniec Castle (Sodden Hill)", "country": "Poland", "lat": 50.4517, "lng": 19.5731,
                 "summary": "Dramatic ruined castle used for the climactic Battle of Sodden Hill"},
                {"name": "La Gomera", "country": "Spain", "lat": 28.1136, "lng": -17.2370,
                 "summary": "Canary Island providing diverse landscapes for Cintra and other kingdoms"},
                {"name": "Nash Point Cliffs", "country": "Wales", "lat": 51.4070, "lng": -3.5590,
                 "summary": "Dramatic coastal cliffs used in Season 3 seaside battle scenes"},
                {"name": "Epping Forest (Belleteyn Festival)", "country": "England", "lat": 51.6520, "lng": 0.0480,
                 "summary": "Ancient woodland featured for the mystical Belleteyn festival scenes"},
            ]
        },
        {
            "slug": "spirited-away",
            "name": "Studio Ghibli - Spirited Away",
            "description": "Animated masterpiece inspired by traditional Japanese bathhouses and architecture",
            "category_slug": "anime",
            "locations": [
                {"name": "Dogo Onsen Honkan", "country": "Japan", "lat": 33.8520, "lng": 132.7865,
                 "summary": "Historic public bathhouse said to inspire the spirit bathhouse in Spirited Away"},
                {"name": "Jiufen Old Street", "country": "Taiwan", "lat": 25.1093, "lng": 121.8456,
                 "summary": "Lantern-lit mountain village with teahouses reminiscent of the film's town"},
                {"name": "Yakushima Island (Mononoke Forest)", "country": "Japan", "lat": 30.3587, "lng": 130.5168,
                 "summary": "Ancient mossy cedar forests that inspired Princess Mononoke's spirit forests"},
                {"name": "Ghibli Park - Mononoke Village", "country": "Japan", "lat": 35.1693, "lng": 137.0854,
                 "summary": "Theme park recreating worlds from My Neighbor Totoro, Princess Mononoke, and more"},
            ]
        },
        {
            "slug": "your-name",
            "name": "Your Name / Makoto Shinkai",
            "description": "Romantic anime featuring beautifully detailed real Tokyo locations",
            "category_slug": "anime",
            "locations": [
                {"name": "Suga Shrine Stairs", "country": "Japan", "lat": 35.6830, "lng": 139.7084,
                 "summary": "Iconic red-handrail staircase where Taki and Mitsuha finally meet"},
                {"name": "National Art Center Tokyo Café", "country": "Japan", "lat": 35.6655, "lng": 139.7264,
                 "summary": "Glass-walled café where Taki goes on a date with his coworker"},
                {"name": "Hida-Furukawa Station", "country": "Japan", "lat": 36.2372, "lng": 137.1882,
                 "summary": "Rural station in Gifu where Taki travels to find Mitsuha's hometown"},
                {"name": "Suwa Lake", "country": "Japan", "lat": 36.0467, "lng": 138.1111,
                 "summary": "Real crater lake that partly inspired the fictional town of Itomori"},
            ]
        },
        {
            "slug": "zelda-botw",
            "name": "The Legend of Zelda: Breath of the Wild",
            "description": "Open-world game inspired by real-world castles, villages, and natural landscapes",
            "category_slug": "games",
            "locations": [
                {"name": "Himeji Castle (Hyrule Castle)", "country": "Japan", "lat": 34.8394, "lng": 134.6939,
                 "summary": "Iconic white hilltop castle that inspired Breath of the Wild's Hyrule Castle"},
                {"name": "Shirakawa-go (Hateno Village)", "country": "Japan", "lat": 36.2568, "lng": 136.8986,
                 "summary": "UNESCO World Heritage village with traditional thatched-roof houses"},
                {"name": "Cliffs of Moher", "country": "Ireland", "lat": 52.9715, "lng": -9.4309,
                 "summary": "Dramatic ocean cliffs reminiscent of Hyrule's coastal regions and Sheikah Towers"},
                {"name": "Plitvice Lakes National Park", "country": "Croatia", "lat": 44.8650, "lng": 15.5820,
                 "summary": "Terraced turquoise lakes and waterfalls similar to Zora's Domain"},
            ]
        },
    ]
}


async def seed_fandom_data():
    """Seed the database with fandom locations"""
    async with SessionLocal() as session:
        print("🌍 Starting fandom data seeding...\n")

        # Create categories
        print("📁 Creating categories...")
        category_map = {}
        for cat_data in FANDOM_DATA["categories"]:
            # Check if category already exists
            result = await session.execute(
                select(Category).where(Category.slug == cat_data["slug"])
            )
            category = result.scalar_one_or_none()

            if not category:
                category = Category(**cat_data)
                session.add(category)
                await session.flush()
                print(f"  ✓ Created category: {category.name}")
            else:
                print(f"  ↻ Category exists: {category.name}")

            category_map[cat_data["slug"]] = category

        await session.commit()
        print(f"\n✅ Categories ready: {len(category_map)}\n")

        # Create fandoms and locations
        print("🎬 Creating fandoms and locations...")
        total_locations = 0

        for fandom_data in FANDOM_DATA["fandoms"]:
            # Check if fandom exists
            result = await session.execute(
                select(Fandom).where(Fandom.slug == fandom_data["slug"])
            )
            fandom = result.scalar_one_or_none()

            category = category_map[fandom_data["category_slug"]]

            if not fandom:
                fandom = Fandom(
                    slug=fandom_data["slug"],
                    name=fandom_data["name"],
                    description=fandom_data["description"],
                    category_id=category.id
                )
                session.add(fandom)
                await session.flush()
                print(f"\n📺 {fandom.name}")
            else:
                print(f"\n📺 {fandom.name} (already exists)")

            # Add locations
            for loc_data in fandom_data["locations"]:
                # Check if site exists by name and coordinates
                result = await session.execute(
                    select(UnescoSite).where(
                        UnescoSite.name == loc_data["name"],
                        UnescoSite.lat == loc_data["lat"],
                        UnescoSite.lng == loc_data["lng"]
                    )
                )
                site = result.scalar_one_or_none()

                if not site:
                    site = UnescoSite(
                        name=loc_data["name"],
                        country=loc_data["country"],
                        lat=loc_data["lat"],
                        lng=loc_data["lng"],
                        summary=loc_data["summary"]
                    )
                    session.add(site)
                    await session.flush()
                    print(f"  ✓ {loc_data['name']}, {loc_data['country']}")
                else:
                    print(f"  ↻ {loc_data['name']}")

                # Link site to fandom
                result = await session.execute(
                    select(SiteFandom).where(
                        SiteFandom.site_id == site.id,
                        SiteFandom.fandom_id == fandom.id
                    )
                )
                link = result.scalar_one_or_none()

                if not link:
                    link = SiteFandom(site_id=site.id, fandom_id=fandom.id)
                    session.add(link)

                total_locations += 1

            await session.commit()

        print(f"\n✨ Seeding complete!")
        print(f"📊 Summary:")
        print(f"  • Categories: {len(category_map)}")
        print(f"  • Fandoms: {len(FANDOM_DATA['fandoms'])}")
        print(f"  • Locations: {total_locations}")


async def main():
    """Initialize database and run seeding"""
    print("🎮 FanTravels Fandom Location Seeder\n")
    print("🔧 Initializing database tables...")
    await init_db()
    print("✅ Database initialized\n")
    await seed_fandom_data()


if __name__ == "__main__":
    asyncio.run(main())
